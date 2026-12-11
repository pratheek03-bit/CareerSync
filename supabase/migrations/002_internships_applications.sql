
-- ============================================================
-- CAREERSYNC: INTERNSHIPS AND APPLICATIONS
-- Migration: 002_internships_applications.sql
-- ============================================================

-- 1. EMPLOYER PROFILE LOCATION
-- The existing employer profile schema does not contain location.

alter table public.employer_profiles
add column if not exists location text;


-- 2. INTERNSHIPS

create table public.internships (
    id uuid primary key default gen_random_uuid(),

    employer_id uuid not null
        references public.employer_profiles(id) on delete cascade,

    -- Snapshot populated by a database trigger.
    company_name text not null default '',

    title text not null,
    branch text not null
        check (branch in ('Software', 'AI/ML', 'Embedded', 'Core')),

    stipend_amount numeric(12,2),
    stipend_currency text not null default 'INR',
    stipend_period text not null default 'monthly'
        check (stipend_period in ('monthly', 'weekly', 'hourly', 'one_time')),

    duration_months integer not null
        check (duration_months > 0),

    work_mode text not null
        check (work_mode in ('Remote', 'Hybrid', 'On-site')),

    location text not null,

    openings integer not null default 1
        check (openings > 0),

    eligible_graduation_years integer[] not null default '{}',

    deadline date not null,

    required_skills text[] not null default '{}',
    description text not null,

    status text not null default 'draft'
        check (status in ('draft', 'active', 'closed')),

    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);


-- 3. INTERNSHIP SECURITY TRIGGER
-- Employers cannot publish until their company is verified.
-- Company name is always taken from the employer profile.

create or replace function public.prepare_internship()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
    employer_company_name text;
    employer_verification text;
begin
    select company_name, verification_status
    into employer_company_name, employer_verification
    from public.employer_profiles
    where id = new.employer_id;

    if not found then
        raise exception 'Employer profile not found.';
    end if;

    if (select auth.role()) = 'authenticated'
       and not public.is_admin() then

        if not exists (
            select 1
            from public.employer_profiles
            where id = new.employer_id
              and profile_id = (select auth.uid())
        ) then
            raise exception 'You cannot manage another employer''s internships.';
        end if;

        if new.status = 'active'
           and employer_verification <> 'approved' then
            raise exception 'Your employer account must be verified before publishing.';
        end if;

        if tg_op = 'UPDATE'
           and new.employer_id is distinct from old.employer_id then
            raise exception 'Internship ownership cannot be changed.';
        end if;
    end if;

    new.company_name := employer_company_name;
    new.updated_at := now();

    return new;
end;
$$;

create trigger prepare_internship_trigger
before insert or update on public.internships
for each row execute function public.prepare_internship();


-- 4. APPLICATIONS

create table public.applications (
    id uuid primary key default gen_random_uuid(),

    internship_id uuid not null
        references public.internships(id) on delete cascade,

    candidate_id uuid not null
        references public.profiles(id) on delete cascade,

    status text not null default 'new'
        check (
            status in (
                'new',
                'under_review',
                'shortlisted',
                'interview',
                'selected',
                'rejected'
            )
        ),

    applied_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),

    constraint unique_candidate_application
        unique (internship_id, candidate_id)
);


-- 5. APPLICATION SECURITY TRIGGER
-- Candidates cannot choose their own application status.
-- Candidates cannot modify application ownership or target.

create or replace function public.prepare_application()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
    if tg_op = 'INSERT' then

        if (select auth.role()) = 'authenticated'
           and not public.is_admin() then

            new.candidate_id := (select auth.uid());
            new.status := 'new';

            if not exists (
                select 1
                from public.internships
                where id = new.internship_id
                  and status = 'active'
                  and deadline >= current_date
            ) then
                raise exception 'This internship is not accepting applications.';
            end if;

        end if;

    elsif tg_op = 'UPDATE' then

        if (select auth.role()) = 'authenticated'
           and not public.is_admin() then

            if new.candidate_id is distinct from old.candidate_id
               or new.internship_id is distinct from old.internship_id then
                raise exception 'Application ownership and internship cannot be changed.';
            end if;

            if exists (
                select 1
                from public.profiles
                where id = (select auth.uid())
                  and role = 'candidate'
            ) and new.status is distinct from old.status then
                raise exception 'Candidates cannot change application status.';
            end if;

        end if;

        new.updated_at := now();
    end if;

    return new;
end;
$$;

create trigger prepare_application_trigger
before insert or update on public.applications
for each row execute function public.prepare_application();


-- 6. UPDATED_AT TRIGGERS

create trigger internships_updated_at
before update on public.internships
for each row execute function public.set_updated_at();

create trigger applications_updated_at
before update on public.applications
for each row execute function public.set_updated_at();


-- 7. INDEXES

create index internships_employer_id_idx
on public.internships(employer_id);

create index internships_status_deadline_idx
on public.internships(status, deadline);

create index internships_created_at_idx
on public.internships(created_at desc);

create index applications_internship_id_idx
on public.applications(internship_id);

create index applications_candidate_id_idx
on public.applications(candidate_id);

create index applications_status_idx
on public.applications(status);


-- 8. ENABLE ROW LEVEL SECURITY

alter table public.internships enable row level security;
alter table public.applications enable row level security;


-- 9. INTERNSHIP POLICIES

-- Candidates can discover active internships.
create policy "Candidates can view active internships"
on public.internships
for select
to authenticated
using (
    status = 'active'
    and (select auth.uid()) is not null
);

-- Employers can view their own internships.
create policy "Employers can view their internships"
on public.internships
for select
to authenticated
using (
    exists (
        select 1
        from public.employer_profiles ep
        where ep.id = employer_id
          and ep.profile_id = (select auth.uid())
    )
);

-- Employers can create internships under their own profile.
create policy "Employers can create internships"
on public.internships
for insert
to authenticated
with check (
    exists (
        select 1
        from public.employer_profiles ep
        where ep.id = employer_id
          and ep.profile_id = (select auth.uid())
    )
);

-- Employers can update their own internships.
create policy "Employers can update internships"
on public.internships
for update
to authenticated
using (
    exists (
        select 1
        from public.employer_profiles ep
        where ep.id = employer_id
          and ep.profile_id = (select auth.uid())
    )
)
with check (
    exists (
        select 1
        from public.employer_profiles ep
        where ep.id = employer_id
          and ep.profile_id = (select auth.uid())
    )
);

-- Employers can delete their own drafts only.
create policy "Employers can delete internship drafts"
on public.internships
for delete
to authenticated
using (
    status = 'draft'
    and exists (
        select 1
        from public.employer_profiles ep
        where ep.id = employer_id
          and ep.profile_id = (select auth.uid())
    )
);

-- Admins have full access.
create policy "Admins can manage all internships"
on public.internships
for all
to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));


-- 10. APPLICATION POLICIES

-- Candidates can view their own applications.
create policy "Candidates can view their applications"
on public.applications
for select
to authenticated
using (candidate_id = (select auth.uid()));

-- Employers can view applications for their internships.
create policy "Employers can view internship applications"
on public.applications
for select
to authenticated
using (
    exists (
        select 1
        from public.internships i
        join public.employer_profiles ep
          on ep.id = i.employer_id
        where i.id = internship_id
          and ep.profile_id = (select auth.uid())
    )
);

-- Candidates can apply using their own authenticated identity.
create policy "Candidates can apply"
on public.applications
for insert
to authenticated
with check (
    candidate_id = (select auth.uid())
    and exists (
        select 1
        from public.profiles p
        where p.id = (select auth.uid())
          and p.role = 'candidate'
          and p.account_status = 'active'
    )
);

-- Employers can update applications for their own internships.
create policy "Employers can update their applications"
on public.applications
for update
to authenticated
using (
    exists (
        select 1
        from public.internships i
        join public.employer_profiles ep
          on ep.id = i.employer_id
        where i.id = internship_id
          and ep.profile_id = (select auth.uid())
    )
)
with check (
    exists (
        select 1
        from public.internships i
        join public.employer_profiles ep
          on ep.id = i.employer_id
        where i.id = internship_id
          and ep.profile_id = (select auth.uid())
    )
);

-- Admins can manage all applications.
create policy "Admins can manage all applications"
on public.applications
for all
to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));


-- 11. TABLE PERMISSIONS

grant select, insert, update, delete
on public.internships to authenticated;

grant select, insert, update
on public.applications to authenticated;


-- ============================================================
-- END OF CAREERSYNC MIGRATION 002
-- ============================================================
