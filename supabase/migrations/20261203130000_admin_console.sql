create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default pg_catalog.now(),
  created_by uuid references auth.users (id) on delete set null
);

alter table public.admin_users enable row level security;
revoke all on table public.admin_users from public, anon, authenticated;

create table if not exists public.admin_audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users (id) on delete set null,
  action text not null,
  target_user_id uuid,
  errand_request_id uuid,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default pg_catalog.now()
);

alter table public.admin_audit_log enable row level security;
revoke all on table public.admin_audit_log from public, anon, authenticated;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
  );
$function$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

drop policy if exists "Admins can read account applications" on public.account_applications;
create policy "Admins can read account applications"
  on public.account_applications
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can read errand requests" on public.errand_requests;
create policy "Admins can read errand requests"
  on public.errand_requests
  for select
  to authenticated
  using (public.is_admin());

alter table public.errand_requests
  add column if not exists zone_review_reason text;

drop policy if exists "Admins can read private KYC documents" on storage.objects;
create policy "Admins can read private KYC documents"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'kyc-documents'
    and public.is_admin()
  );

create or replace function public.admin_list_applications()
returns table (
  user_id uuid,
  email text,
  account_type text,
  status text,
  full_name text,
  contact_phone text,
  business_name text,
  business_address text,
  cac_registration_number text,
  cac_document_path text,
  owner_name text,
  government_id_number text,
  government_id_path text,
  selfie_path text,
  home_address text,
  rejection_reason text,
  submitted_at timestamptz,
  reviewed_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $function$
begin
  if not public.is_admin() then
    raise exception 'Administrator access is required.' using errcode = '42501';
  end if;

  return query
    select
      application.user_id,
      account.email::text,
      application.account_type,
      application.status,
      application.full_name,
      application.contact_phone,
      application.business_name,
      application.business_address,
      application.cac_registration_number,
      application.cac_document_path,
      application.owner_name,
      application.government_id_number,
      application.government_id_path,
      application.selfie_path,
      application.home_address,
      application.rejection_reason,
      application.submitted_at,
      application.reviewed_at
    from public.account_applications as application
    left join auth.users as account on account.id = application.user_id
    order by application.submitted_at desc
    limit 200;
end;
$function$;

create or replace function public.admin_review_application(
  p_user_id uuid,
  p_decision text,
  p_rejection_reason text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_reason text := nullif(pg_catalog.btrim(p_rejection_reason), '');
begin
  if not public.is_admin() then
    raise exception 'Administrator access is required.' using errcode = '42501';
  end if;
  if p_decision is null or p_decision not in ('approved', 'rejected') then
    raise exception 'Choose approve or reject.' using errcode = '22023';
  end if;
  if p_decision = 'rejected' and (
    v_reason is null or pg_catalog.char_length(v_reason) > 1000
  ) then
    raise exception 'Enter a rejection reason of 1 to 1000 characters.' using errcode = '22023';
  end if;

  update public.account_applications
  set status = p_decision,
      rejection_reason = case when p_decision = 'rejected' then v_reason else null end,
      reviewed_at = pg_catalog.now()
  where user_id = p_user_id
    and status = 'pending_review';

  if not found then
    raise exception 'This application is no longer awaiting review.' using errcode = 'P0002';
  end if;

  insert into public.admin_audit_log (actor_id, action, target_user_id, details)
  values (
    auth.uid(),
    'account_application_' || p_decision,
    p_user_id,
    pg_catalog.jsonb_build_object('rejection_reason', v_reason)
  );
end;
$function$;

create or replace function public.admin_list_errands()
returns table (
  id uuid,
  reference text,
  customer_id uuid,
  customer_name text,
  customer_email text,
  customer_phone text,
  category text,
  description text,
  shop text,
  budget_ngn numeric,
  substitution text,
  address text,
  landmark text,
  requested_when text,
  scheduled_for timestamptz,
  status text,
  zone_review_status text,
  zone_review_reason text,
  created_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $function$
begin
  if not public.is_admin() then
    raise exception 'Administrator access is required.' using errcode = '42501';
  end if;

  return query
    select
      request.id,
      request.reference,
      request.customer_id,
      coalesce(application.full_name, '')::text,
      coalesce(account.email, '')::text,
      request.whatsapp,
      request.category,
      request.description,
      request.shop,
      request.budget_ngn,
      request.substitution,
      request.address,
      request.landmark,
      request.requested_when,
      request.scheduled_for,
      request.status,
      request.zone_review_status,
      request.zone_review_reason,
      request.created_at
    from public.errand_requests as request
    left join public.account_applications as application on application.user_id = request.customer_id
    left join auth.users as account on account.id = request.customer_id
    order by request.created_at desc
    limit 200;
end;
$function$;

create or replace function public.admin_set_zone_review(
  p_request_id uuid,
  p_zone_review_status text,
  p_reason text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_status text;
  v_reason text := nullif(pg_catalog.btrim(p_reason), '');
begin
  if not public.is_admin() then
    raise exception 'Administrator access is required.' using errcode = '42501';
  end if;
  if p_zone_review_status is null or p_zone_review_status not in ('pending', 'approved', 'rejected') then
    raise exception 'Choose a valid zone review status.' using errcode = '22023';
  end if;
  if p_zone_review_status = 'rejected' and (
    v_reason is null or pg_catalog.char_length(v_reason) > 1000
  ) then
    raise exception 'Enter a reason of 1 to 1000 characters before rejecting the service zone.' using errcode = '22023';
  end if;

  select status
  into v_status
  from public.errand_requests
  where id = p_request_id
  for update;

  if not found then
    raise exception 'This errand request could not be found.' using errcode = 'P0002';
  end if;

  if v_status in (
    'Offered',
    'Assigned',
    'Accepted',
    'In progress',
    'Awaiting customer input',
    'Completed'
  ) and p_zone_review_status <> 'approved' then
    raise exception 'The service zone cannot be changed after runner dispatch.' using errcode = '23514';
  end if;

  update public.errand_requests
  set zone_review_status = p_zone_review_status,
      zone_review_reason = case when p_zone_review_status = 'rejected' then v_reason else null end
  where id = p_request_id;

  insert into public.admin_audit_log (actor_id, action, errand_request_id, details)
  values (
    auth.uid(),
    'errand_zone_' || p_zone_review_status,
    p_request_id,
    pg_catalog.jsonb_build_object('reason', v_reason)
  );
end;
$function$;

create or replace function public.admin_list_users()
returns table (
  user_id uuid,
  email text,
  added_at timestamptz,
  added_by_email text
)
language plpgsql
stable
security definer
set search_path = ''
as $function$
begin
  if not public.is_admin() then
    raise exception 'Administrator access is required.' using errcode = '42501';
  end if;

  return query
    select
      administrator.user_id,
      account.email::text,
      administrator.created_at,
      creator.email::text
    from public.admin_users as administrator
    left join auth.users as account on account.id = administrator.user_id
    left join auth.users as creator on creator.id = administrator.created_by
    order by administrator.created_at asc;
end;
$function$;

create or replace function public.admin_add_user(p_email text)
returns void
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_email text := pg_catalog.lower(pg_catalog.btrim(p_email));
  v_user_id uuid;
  v_inserted integer;
begin
  if not public.is_admin() then
    raise exception 'Administrator access is required.' using errcode = '42501';
  end if;
  if v_email is null or v_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then
    raise exception 'Enter a valid account email address.' using errcode = '22023';
  end if;

  select id
  into v_user_id
  from auth.users
  where pg_catalog.lower(email) = v_email
    and email_confirmed_at is not null;

  if v_user_id is null then
    raise exception 'No confirmed account was found for that email.' using errcode = 'P0002';
  end if;

  insert into public.admin_users (user_id, created_by)
  values (v_user_id, auth.uid())
  on conflict (user_id) do nothing;
  get diagnostics v_inserted = row_count;

  if v_inserted = 0 then
    raise exception 'That account already has admin access.' using errcode = '23505';
  end if;

  insert into public.admin_audit_log (actor_id, action, target_user_id)
  values (auth.uid(), 'admin_access_granted', v_user_id);
end;
$function$;

create or replace function public.admin_remove_user(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_email text;
  v_admin_count integer;
begin
  if not public.is_admin() then
    raise exception 'Administrator access is required.' using errcode = '42501';
  end if;
  if p_user_id = auth.uid() then
    raise exception 'Another administrator must remove your access.' using errcode = '22023';
  end if;

  lock table public.admin_users in share row exclusive mode;

  if not public.is_admin() then
    raise exception 'Administrator access is required.' using errcode = '42501';
  end if;

  select count(*) into v_admin_count from public.admin_users;
  if v_admin_count <= 1 then
    raise exception 'The last administrator cannot be removed.' using errcode = '23514';
  end if;

  select email::text into v_email
  from auth.users
  where id = p_user_id;

  delete from public.admin_users
  where user_id = p_user_id;

  if not found then
    raise exception 'That account does not have admin access.' using errcode = 'P0002';
  end if;

  insert into public.admin_audit_log (actor_id, action, target_user_id, details)
  values (
    auth.uid(),
    'admin_access_removed',
    p_user_id,
    pg_catalog.jsonb_build_object('email', v_email)
  );
end;
$function$;

revoke all on function public.admin_list_applications() from public, anon;
revoke all on function public.admin_review_application(uuid, text, text) from public, anon;
revoke all on function public.admin_list_errands() from public, anon;
revoke all on function public.admin_set_zone_review(uuid, text, text) from public, anon;
revoke all on function public.admin_list_users() from public, anon;
revoke all on function public.admin_add_user(text) from public, anon;
revoke all on function public.admin_remove_user(uuid) from public, anon;

grant execute on function public.admin_list_applications() to authenticated;
grant execute on function public.admin_review_application(uuid, text, text) to authenticated;
grant execute on function public.admin_list_errands() to authenticated;
grant execute on function public.admin_set_zone_review(uuid, text, text) to authenticated;
grant execute on function public.admin_list_users() to authenticated;
grant execute on function public.admin_add_user(text) to authenticated;
grant execute on function public.admin_remove_user(uuid) to authenticated;

notify pgrst, 'reload schema';
