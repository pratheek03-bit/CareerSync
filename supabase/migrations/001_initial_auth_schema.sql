
-- ============================================================
-- CAREERSYNC: INITIAL AUTHENTICATION AND PROFILE SCHEMA
-- Migration: 001_initial_auth_schema.sql
-- ============================================================

-- 1. PROFILES
-- One profile per Supabase Auth user.
-- Public signup can create candidate or employer roles only.

create table public.profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    email text not null unique,
    full_name text,
    role text not null default 'candidate'
        check (role in ('candidate', 'employer', 'admin')),
    account_status text not null default 'active'
        check (account_status in ('active', 'suspended')),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);


-- 2. CANDIDATE PROFILES

create table public.candidate_profiles (
    id uuid primary key default gen_random_uuid(),
    profile_id uuid not null unique
        references public.profiles(id) on delete cascade,
    college text,
    branch text,
    graduation_year text,
    linkedin_url text,
    github_url text,
    skills text[] default '{}',
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);


-- 3. EMPLOYER PROFILES

create table public.employer_profiles (
    id uuid primary key default gen_random_uuid(),
    profile_id uuid not null unique
        references public.profiles(id) on delete cascade,
    company_name text not null,
    website text,
    industry text,
    company_size text,
    description text,
    verification_status text not null default 'pending'
        check (
            verification_status in (
                'pending',
                'approved',
                'rejected',
                'info_requested'
            )
        ),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);


-- 4. UPDATED_AT FUNCTION

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
    new.updated_at = now();
    return new;
end;
$$;


create trigger profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger candidate_profiles_updated_at
before update on public.candidate_profiles
for each row execute function public.set_updated_at();

create trigger employer_profiles_updated_at
before update on public.employer_profiles
for each row execute function public.set_updated_at();


-- 5. ADMIN CHECK FUNCTION
-- Uses the trusted database profile, never user metadata.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
    select exists (
        select 1
        from public.profiles
        where id = (select auth.uid())
          and role = 'admin'
          and account_status = 'active'
    );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;


-- 6. AUTOMATIC PROFILE PROVISIONING
-- Runs whenever Supabase Auth creates a new user.
-- requested_role is accepted only for candidate/employer.
-- Admin can NEVER be assigned through public signup.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
    selected_role text;
    metadata jsonb;
begin
    metadata := coalesce(new.raw_user_meta_data, '{}'::jsonb);

    selected_role := case
        when lower(coalesce(metadata ->> 'requested_role', '')) = 'employer'
            then 'employer'
        else 'candidate'
    end;

    insert into public.profiles (
        id,
        email,
        full_name,
        role,
        account_status
    )
    values (
        new.id,
        new.email,
        coalesce(
            nullif(btrim(metadata ->> 'full_name'), ''),
            split_part(coalesce(new.email, ''), '@', 1)
        ),
        selected_role,
        'active'
    );

    if selected_role = 'candidate' then
        insert into public.candidate_profiles (
            profile_id,
            college,
            branch,
            graduation_year,
            linkedin_url,
            github_url,
            skills
        )
        values (
            new.id,
            metadata ->> 'college',
            metadata ->> 'branch',
            metadata ->> 'graduation_year',
            metadata ->> 'linkedin_url',
            metadata ->> 'github_url',
            case
                when jsonb_typeof(metadata -> 'skills') = 'array'
                then array(
                    select jsonb_array_elements_text(metadata -> 'skills')
                )
                else '{}'::text[]
            end
        );

    elsif selected_role = 'employer' then
        insert into public.employer_profiles (
            profile_id,
            company_name,
            website,
            industry,
            company_size,
            description,
            verification_status
        )
        values (
            new.id,
            coalesce(
                nullif(btrim(metadata ->> 'company_name'), ''),
                'Unnamed company'
            ),
            metadata ->> 'website',
            metadata ->> 'industry',
            metadata ->> 'company_size',
            metadata ->> 'description',
            'pending'
        );
    end if;

    return new;
end;
$$;


create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();


-- 7. PROTECT SENSITIVE PROFILE FIELDS
-- Users cannot change their own role.
-- Only admins can change account status through authenticated requests.

create or replace function public.protect_profile_fields()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
    if (select auth.role()) = 'authenticated' then

        if new.role is distinct from old.role then
            raise exception 'Changing account roles is not permitted.';
        end if;

        if new.account_status is distinct from old.account_status
           and not public.is_admin() then
            raise exception 'You cannot change account status.';
        end if;
    end if;

    return new;
end;
$$;

create trigger protect_profile_fields_trigger
before update on public.profiles
for each row execute function public.protect_profile_fields();


-- 8. PROTECT EMPLOYER VERIFICATION
-- Employers cannot approve themselves or change their status.

create or replace function public.protect_employer_verification()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
    if (select auth.role()) = 'authenticated'
       and not public.is_admin() then

        if tg_op = 'INSERT' then
            new.verification_status := 'pending';
        else
            new.verification_status := old.verification_status;
        end if;
    end if;

    return new;
end;
$$;

create trigger protect_employer_verification_trigger
before insert or update on public.employer_profiles
for each row execute function public.protect_employer_verification();


-- 9. ENABLE ROW LEVEL SECURITY

alter table public.profiles enable row level security;
alter table public.candidate_profiles enable row level security;
alter table public.employer_profiles enable row level security;


-- 10. PROFILES POLICIES

create policy "Users can view their own profile"
on public.profiles
for select
to authenticated
using (id = (select auth.uid()));

create policy "Admins can view all profiles"
on public.profiles
for select
to authenticated
using ((select public.is_admin()));

create policy "Users can update their own profile"
on public.profiles
for update
to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

create policy "Admins can update profiles"
on public.profiles
for update
to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));


-- 11. CANDIDATE PROFILE POLICIES

create policy "Candidates can view their own details"
on public.candidate_profiles
for select
to authenticated
using (profile_id = (select auth.uid()));

create policy "Admins can view candidate details"
on public.candidate_profiles
for select
to authenticated
using ((select public.is_admin()));

create policy "Candidates can create their own details"
on public.candidate_profiles
for insert
to authenticated
with check (profile_id = (select auth.uid()));

create policy "Candidates can update their own details"
on public.candidate_profiles
for update
to authenticated
using (profile_id = (select auth.uid()))
with check (profile_id = (select auth.uid()));

create policy "Admins can manage candidate details"
on public.candidate_profiles
for all
to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));


-- 12. EMPLOYER PROFILE POLICIES

create policy "Employers can view their own details"
on public.employer_profiles
for select
to authenticated
using (profile_id = (select auth.uid()));

create policy "Admins can view employer details"
on public.employer_profiles
for select
to authenticated
using ((select public.is_admin()));

create policy "Employers can create their own details"
on public.employer_profiles
for insert
to authenticated
with check (profile_id = (select auth.uid()));

create policy "Employers can update their own details"
on public.employer_profiles
for update
to authenticated
using (profile_id = (select auth.uid()))
with check (profile_id = (select auth.uid()));

create policy "Admins can manage employer details"
on public.employer_profiles
for all
to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));


-- 13. GRANT REQUIRED TABLE ACCESS

grant select, update on public.profiles to authenticated;

grant select, insert, update
on public.candidate_profiles to authenticated;

grant select, insert, update
on public.employer_profiles to authenticated;


-- ============================================================
-- END OF CAREERSYNC INITIAL AUTH MIGRATION
-- ============================================================
