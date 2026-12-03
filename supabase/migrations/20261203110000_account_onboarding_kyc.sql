create table if not exists public.account_applications (
  user_id uuid primary key references auth.users (id) on delete cascade,
  account_type text not null check (account_type in ('customer', 'runner', 'business')),
  status text not null default 'pending_review' check (status in ('pending_review', 'approved', 'rejected')),
  full_name text not null check (char_length(btrim(full_name)) between 2 and 120),
  contact_phone text not null check (contact_phone ~ '^(\+234|0)[789][01][0-9]{8}$'),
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
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz,
  constraint account_applications_paths_belong_to_user check (
    (cac_document_path is null or cac_document_path like user_id::text || '/%')
    and (government_id_path is null or government_id_path like user_id::text || '/%')
    and (selfie_path is null or selfie_path like user_id::text || '/%')
  ),
  constraint account_applications_role_fields check (
    (
      account_type = 'customer'
      and business_name is null
      and business_address is null
      and cac_registration_number is null
      and cac_document_path is null
      and owner_name is null
      and government_id_number is null
      and government_id_path is null
      and selfie_path is null
      and home_address is null
    )
    or (
      account_type = 'runner'
      and business_name is null
      and business_address is null
      and cac_registration_number is null
      and cac_document_path is null
      and owner_name is null
      and government_id_number is not null
      and government_id_path is not null
      and selfie_path is not null
      and home_address is not null
    )
    or (
      account_type = 'business'
      and business_name is not null
      and business_address is not null
      and ((cac_registration_number is null and cac_document_path is null)
        or (cac_registration_number is not null and cac_document_path is not null))
      and owner_name is not null
      and government_id_number is not null
      and government_id_path is not null
      and selfie_path is not null
      and home_address is null
    )
  )
);

alter table public.account_applications enable row level security;
revoke all on table public.account_applications from public, anon, authenticated;
grant select on table public.account_applications to authenticated;

drop policy if exists "Applicants can read their own application" on public.account_applications;
create policy "Applicants can read their own application"
  on public.account_applications
  for select
  to authenticated
  using (user_id = (select auth.uid()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'kyc-documents',
  'kyc-documents',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'application/pdf']
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Applicants can upload their own KYC files" on storage.objects;
create policy "Applicants can upload their own KYC files"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'kyc-documents'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Applicants can remove unsubmitted KYC files" on storage.objects;
create policy "Applicants can remove unsubmitted KYC files"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'kyc-documents'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and not exists (
      select 1
      from public.account_applications application
      where application.user_id = (select auth.uid())
        and name in (
          application.cac_document_path,
          application.government_id_path,
          application.selfie_path
        )
    )
  );

create or replace function public.submit_account_application(
  p_account_type text,
  p_full_name text,
  p_contact_phone text,
  p_business_name text,
  p_business_address text,
  p_cac_registration_number text,
  p_cac_document_path text,
  p_owner_name text,
  p_government_id_number text,
  p_government_id_path text,
  p_selfie_path text,
  p_home_address text
)
returns void
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_user_id uuid := auth.uid();
  v_email_confirmed_at timestamptz;
  v_phone text;
  v_phone_confirmed_at timestamptz;
  v_existing_status text;
begin
  if v_user_id is null then
    raise exception 'Sign in before submitting your account details.' using errcode = '28000';
  end if;
  if p_account_type is null or p_account_type not in ('customer', 'runner', 'business') then
    raise exception 'Choose a valid account type.' using errcode = '22023';
  end if;
  if p_full_name is null or pg_catalog.char_length(pg_catalog.btrim(p_full_name)) not between 2 and 120 then
    raise exception 'Enter your full name.' using errcode = '22023';
  end if;
  if p_contact_phone is null or p_contact_phone !~ '^(\+234|0)[789][01][0-9]{8}$' then
    raise exception 'Enter a valid Nigerian phone number.' using errcode = '22023';
  end if;

  select email_confirmed_at, phone, phone_confirmed_at
  into v_email_confirmed_at, v_phone, v_phone_confirmed_at
  from auth.users
  where id = v_user_id
  for update;

  if v_email_confirmed_at is null then
    raise exception 'Confirm your email address before submitting KYC.' using errcode = '22023';
  end if;

  if p_account_type = 'customer' then
    if v_phone_confirmed_at is null or v_phone is distinct from p_contact_phone then
      raise exception 'Verify this phone number with the SMS code before submitting.' using errcode = '22023';
    end if;
    if p_business_name is not null or p_business_address is not null
      or p_cac_registration_number is not null or p_cac_document_path is not null
      or p_owner_name is not null or p_government_id_number is not null
      or p_government_id_path is not null or p_selfie_path is not null or p_home_address is not null then
      raise exception 'Customer applications must not include business or identity documents.' using errcode = '22023';
    end if;
  elsif p_account_type = 'runner' then
    if p_government_id_number is null or p_government_id_path is null
      or p_selfie_path is null or p_home_address is null
      or p_business_name is not null or p_business_address is not null
      or p_cac_registration_number is not null or p_cac_document_path is not null
      or p_owner_name is not null then
      raise exception 'Complete the runner identity and home address details.' using errcode = '22023';
    end if;
    if pg_catalog.char_length(pg_catalog.btrim(p_government_id_number)) not between 2 and 100
      or pg_catalog.char_length(pg_catalog.btrim(p_home_address)) not between 5 and 500 then
      raise exception 'Check the runner ID number and home address.' using errcode = '22023';
    end if;
  elsif p_business_name is null or p_business_address is null
    or p_owner_name is null or p_government_id_number is null
    or p_government_id_path is null or p_selfie_path is null
    or ((p_cac_registration_number is null) <> (p_cac_document_path is null))
    or p_home_address is not null then
    raise exception 'Complete the business, owner identity and selfie details.' using errcode = '22023';
  end if;

  if p_account_type = 'business' and (
    pg_catalog.char_length(pg_catalog.btrim(p_business_name)) not between 2 and 150
    or pg_catalog.char_length(pg_catalog.btrim(p_business_address)) not between 5 and 500
    or pg_catalog.char_length(pg_catalog.btrim(p_owner_name)) not between 2 and 120
    or pg_catalog.char_length(pg_catalog.btrim(p_government_id_number)) not between 2 and 100
    or (p_cac_registration_number is not null
      and pg_catalog.char_length(pg_catalog.btrim(p_cac_registration_number)) not between 2 and 100)
  ) then
    raise exception 'Check the business and owner details.' using errcode = '22023';
  end if;

  if p_account_type in ('runner', 'business') then
    if p_government_id_path not like v_user_id::text || '/%'
      or p_selfie_path not like v_user_id::text || '/%'
      or (p_cac_document_path is not null and p_cac_document_path not like v_user_id::text || '/%') then
      raise exception 'KYC documents must be uploaded to your private account folder.' using errcode = '22023';
    end if;

    if not exists (
      select 1 from storage.objects
      where bucket_id = 'kyc-documents' and name = p_government_id_path
    ) or not exists (
      select 1 from storage.objects
      where bucket_id = 'kyc-documents' and name = p_selfie_path
    ) or (p_cac_document_path is not null and not exists (
      select 1 from storage.objects
      where bucket_id = 'kyc-documents' and name = p_cac_document_path
    )) then
      raise exception 'Upload all required KYC documents before submitting.' using errcode = '22023';
    end if;
  end if;

  select status into v_existing_status
  from public.account_applications
  where user_id = v_user_id
  for update;

  if found and v_existing_status <> 'rejected' then
    raise exception 'Your account application is already under review or approved.' using errcode = '23505';
  end if;

  insert into public.account_applications (
    user_id,
    account_type,
    status,
    full_name,
    contact_phone,
    business_name,
    business_address,
    cac_registration_number,
    cac_document_path,
    owner_name,
    government_id_number,
    government_id_path,
    selfie_path,
    home_address,
    rejection_reason,
    submitted_at,
    reviewed_at
  )
  values (
    v_user_id,
    p_account_type,
    'pending_review',
    pg_catalog.btrim(p_full_name),
    p_contact_phone,
    nullif(pg_catalog.btrim(p_business_name), ''),
    nullif(pg_catalog.btrim(p_business_address), ''),
    nullif(pg_catalog.btrim(p_cac_registration_number), ''),
    p_cac_document_path,
    nullif(pg_catalog.btrim(p_owner_name), ''),
    nullif(pg_catalog.btrim(p_government_id_number), ''),
    p_government_id_path,
    p_selfie_path,
    nullif(pg_catalog.btrim(p_home_address), ''),
    null,
    pg_catalog.now(),
    null
  )
  on conflict (user_id) do update
  set account_type = excluded.account_type,
      status = excluded.status,
      full_name = excluded.full_name,
      contact_phone = excluded.contact_phone,
      business_name = excluded.business_name,
      business_address = excluded.business_address,
      cac_registration_number = excluded.cac_registration_number,
      cac_document_path = excluded.cac_document_path,
      owner_name = excluded.owner_name,
      government_id_number = excluded.government_id_number,
      government_id_path = excluded.government_id_path,
      selfie_path = excluded.selfie_path,
      home_address = excluded.home_address,
      rejection_reason = null,
      submitted_at = excluded.submitted_at,
      reviewed_at = null;
end;
$function$;

revoke all on function public.submit_account_application(text, text, text, text, text, text, text, text, text, text, text, text) from public, anon;
grant execute on function public.submit_account_application(text, text, text, text, text, text, text, text, text, text, text, text) to authenticated;

create or replace function public.require_approved_customer_for_errand()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_account_type text;
  v_status text;
begin
  if new.customer_id is null then
    raise exception 'Create an account and complete customer KYC before requesting an errand.' using errcode = '42501';
  end if;

  select account_type, status
  into v_account_type, v_status
  from public.account_applications
  where user_id = new.customer_id;

  if v_account_type is distinct from 'customer' or v_status is distinct from 'approved' then
    raise exception 'Your customer account must be approved before requesting an errand.' using errcode = '42501';
  end if;

  return new;
end;
$function$;

revoke all on function public.require_approved_customer_for_errand() from public, anon, authenticated;

drop trigger if exists require_approved_customer_for_errand on public.errand_requests;
create trigger require_approved_customer_for_errand
  before insert on public.errand_requests
  for each row
  execute function public.require_approved_customer_for_errand();

alter function public.submit_errand(text, text, text, text, text, text, text, text, text, text, boolean)
  rename to submit_errand_before_kyc_phone;

revoke all on function public.submit_errand_before_kyc_phone(text, text, text, text, text, text, text, text, text, text, boolean)
  from public, anon, authenticated;

create function public.submit_errand(
  p_category text,
  p_description text,
  p_shop text,
  p_budget text,
  p_substitution text,
  p_address text,
  p_landmark text,
  p_when text,
  p_scheduled_for text,
  p_whatsapp text,
  p_terms_accepted boolean
)
returns table (reference text)
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_customer_phone text;
begin
  select contact_phone into v_customer_phone
  from public.account_applications
  where user_id = auth.uid()
    and account_type = 'customer'
    and status = 'approved';

  if v_customer_phone is null then
    raise exception 'Your customer account must be approved before requesting an errand.' using errcode = '42501';
  end if;

  return query
    select *
    from public.submit_errand_before_kyc_phone(
      p_category,
      p_description,
      p_shop,
      p_budget,
      p_substitution,
      p_address,
      p_landmark,
      p_when,
      p_scheduled_for,
      v_customer_phone,
      p_terms_accepted
    );
end;
$function$;

revoke all on function public.submit_errand(text, text, text, text, text, text, text, text, text, text, boolean)
  from public, anon;
grant execute on function public.submit_errand(text, text, text, text, text, text, text, text, text, text, boolean)
  to authenticated;

notify pgrst, 'reload schema';
