-- CareerSync: Secure active internship discovery

create or replace function public.can_view_active_internship(
    p_employer_id uuid,
    p_deadline date,
    p_status text
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
    select
        p_status = 'active'
        and p_deadline >= current_date
        and exists (
            select 1
            from public.profiles p
            where p.id = (select auth.uid())
              and p.role = 'candidate'
              and p.account_status = 'active'
        )
        and exists (
            select 1
            from public.employer_profiles ep
            where ep.id = p_employer_id
              and ep.verification_status = 'approved'
        );
$$;

revoke all on function public.can_view_active_internship(uuid, date, text)
from public;

grant execute on function public.can_view_active_internship(uuid, date, text)
to authenticated;

drop policy if exists "Candidates can view active internships"
on public.internships;

create policy "Candidates can view verified active internships"
on public.internships
for select
to authenticated
using (
    public.can_view_active_internship(
        employer_id,
        deadline,
        status
    )
);

-- Prevent negative stipend amounts.
alter table public.internships
drop constraint if exists internships_stipend_amount_nonnegative;

alter table public.internships
add constraint internships_stipend_amount_nonnegative
check (stipend_amount is null or stipend_amount >= 0);