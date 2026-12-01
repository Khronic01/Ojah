create sequence if not exists public.errand_request_reference_seq;

create table if not exists public.errand_requests (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  customer_id uuid references auth.users (id) on delete set null,
  category text not null check (category in ('shopping', 'pickup', 'personal', 'business', 'other')),
  description text not null check (char_length(btrim(description)) between 3 and 2000),
  shop text not null default '' check (char_length(shop) <= 200),
  budget_ngn numeric check (budget_ngn is null or (budget_ngn >= 0 and budget_ngn = trunc(budget_ngn))),
  substitution text not null check (substitution in ('ask', 'similar', 'skip')),
  address text not null check (char_length(btrim(address)) between 5 and 500),
  landmark text not null check (char_length(btrim(landmark)) between 3 and 500),
  requested_when text not null check (requested_when in ('asap', 'scheduled')),
  scheduled_for timestamptz,
  whatsapp text not null check (whatsapp ~ '^(\+234|0)[789][01][0-9]{8}$'),
  status text not null default 'Submitted' check (
    status in (
      'Submitted',
      'Under review',
      'Awaiting customer approval',
      'Awaiting payment',
      'Confirmed',
      'Offered',
      'Assigned',
      'Accepted',
      'In progress',
      'Awaiting customer input',
      'Completed',
      'Cancelled',
      'Failed/Unfulfilled',
      'Disputed'
    )
  ),
  zone_review_status text not null default 'pending' check (zone_review_status in ('pending', 'approved', 'rejected')),
  terms_accepted_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  constraint errand_requests_schedule_check check (
    (requested_when = 'asap' and scheduled_for is null)
    or (requested_when = 'scheduled' and scheduled_for is not null)
  ),
  constraint errand_requests_dispatch_requires_zone_approval check (
    zone_review_status = 'approved'
    or status not in ('Offered', 'Assigned', 'Accepted', 'In progress', 'Awaiting customer input', 'Completed')
  )
);

alter table public.errand_requests enable row level security;

revoke all on table public.errand_requests from public, anon, authenticated;
grant select on table public.errand_requests to authenticated;

drop policy if exists "Customers can read their own errand requests" on public.errand_requests;
create policy "Customers can read their own errand requests"
  on public.errand_requests
  for select
  to authenticated
  using (customer_id = (select auth.uid()));

revoke all on sequence public.errand_request_reference_seq from public, anon, authenticated;

create or replace function public.submit_errand(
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
  v_description text := pg_catalog.btrim(p_description);
  v_shop text := coalesce(pg_catalog.btrim(p_shop), '');
  v_address text := pg_catalog.btrim(p_address);
  v_landmark text := pg_catalog.btrim(p_landmark);
  v_whatsapp text := pg_catalog.btrim(p_whatsapp);
  v_budget numeric := null;
  v_scheduled_for timestamptz := null;
  v_reference text;
begin
  if p_category is null or p_category not in ('shopping', 'pickup', 'personal', 'business', 'other') then
    raise exception 'Choose a valid errand category.' using errcode = '22023';
  end if;
  if v_description is null or pg_catalog.char_length(v_description) not between 3 and 2000 then
    raise exception 'Describe your errand in 3 to 2000 characters.' using errcode = '22023';
  end if;
  if pg_catalog.char_length(v_shop) > 200 then
    raise exception 'Keep the market or shop name to 200 characters or fewer.' using errcode = '22023';
  end if;
  if p_budget is not null and pg_catalog.btrim(p_budget) <> '' then
    if pg_catalog.btrim(p_budget) !~ '^[0-9]{1,30}$' then
      raise exception 'Enter the goods budget using digits only.' using errcode = '22023';
    end if;
    v_budget := pg_catalog.btrim(p_budget)::numeric;
  end if;
  if p_substitution is null or p_substitution not in ('ask', 'similar', 'skip') then
    raise exception 'Choose what to do if an item is unavailable.' using errcode = '22023';
  end if;
  if v_address is null or pg_catalog.char_length(v_address) not between 5 and 500 then
    raise exception 'Enter a delivery address between 5 and 500 characters.' using errcode = '22023';
  end if;
  if v_landmark is null or pg_catalog.char_length(v_landmark) not between 3 and 500 then
    raise exception 'Enter a landmark between 3 and 500 characters.' using errcode = '22023';
  end if;
  if v_whatsapp is null or v_whatsapp !~ '^(\+234|0)[789][01][0-9]{8}$' then
    raise exception 'Enter a valid Nigerian WhatsApp number.' using errcode = '22023';
  end if;
  if p_terms_accepted is distinct from true then
    raise exception 'Accept the service terms before submitting.' using errcode = '22023';
  end if;
  if p_when = 'scheduled' then
    if p_scheduled_for is null or p_scheduled_for !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}$' then
      raise exception 'Choose a valid date and time.' using errcode = '22023';
    end if;
    begin
      v_scheduled_for := p_scheduled_for::timestamp without time zone at time zone 'Africa/Lagos';
    exception
      when datetime_field_overflow or invalid_datetime_format then
        raise exception 'Choose a valid date and time.' using errcode = '22023';
    end;
    if v_scheduled_for <= pg_catalog.now() then
      raise exception 'Choose a future date and time.' using errcode = '22023';
    end if;
  elsif p_when is distinct from 'asap' or p_scheduled_for is not null then
    raise exception 'Choose as soon as possible or provide a scheduled date and time.' using errcode = '22023';
  end if;

  v_reference := 'OJ-' || pg_catalog.nextval('public.errand_request_reference_seq'::pg_catalog.regclass)::text;

  insert into public.errand_requests (
    reference,
    customer_id,
    category,
    description,
    shop,
    budget_ngn,
    substitution,
    address,
    landmark,
    requested_when,
    scheduled_for,
    whatsapp,
    status,
    zone_review_status
  )
  values (
    v_reference,
    auth.uid(),
    p_category,
    v_description,
    v_shop,
    v_budget,
    p_substitution,
    v_address,
    v_landmark,
    p_when,
    v_scheduled_for,
    v_whatsapp,
    'Submitted',
    'pending'
  );

  return query select v_reference;
end;
$function$;

revoke all on function public.submit_errand(text, text, text, text, text, text, text, text, text, text, boolean) from public;
grant execute on function public.submit_errand(text, text, text, text, text, text, text, text, text, text, boolean) to anon, authenticated;

notify pgrst, 'reload schema';
