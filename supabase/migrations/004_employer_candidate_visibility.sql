
-- CareerSync: Allow employers to view candidates who applied
-- to their own internships, without exposing unrelated profiles.

create or replace function public.can_employer_view_candidate(
    p_candidate_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
    select exists (
        select 1
        from public.applications a
        join public.internships i
            on i.id = a.internship_id
        join public.employer_profiles ep
            on ep.id = i.employer_id
        join public.profiles employer
            on employer.id = ep.profile_id
        where a.candidate_id = p_candidate_id
          and ep.profile_id = (select auth.uid())
          and employer.role = 'employer'
          and employer.account_status = 'active'
    );
$$;

revoke all on function public.can_employer_view_candidate(uuid)
from public;

grant execute on function public.can_employer_view_candidate(uuid)
to authenticated;


-- Employers can view only the profiles of their applicants.
create policy "Employers can view profiles of their applicants"
on public.profiles
for select
to authenticated
using (
    public.can_employer_view_candidate(id)
);


-- Employers can view only the candidate details of their applicants.
create policy "Employers can view details of their applicants"
on public.candidate_profiles
for select
to authenticated
using (
    public.can_employer_view_candidate(profile_id)
);
