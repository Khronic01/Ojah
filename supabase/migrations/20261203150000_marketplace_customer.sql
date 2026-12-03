create table if not exists public.marketplace_products (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 2 and 150),
  description text not null default '' check (char_length(description) <= 2000),
  category text not null check (char_length(btrim(category)) between 2 and 80),
  price_ngn numeric(12, 2) not null check (price_ngn > 0),
  unit_label text not null default 'item' check (char_length(btrim(unit_label)) between 1 and 50),
  image_path text,
  publication_status text not null default 'pending_review'
    check (publication_status in ('pending_review', 'approved', 'rejected')),
  is_available boolean not null default true,
  moderation_note text,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  constraint marketplace_products_image_belongs_to_vendor check (
    image_path is null or image_path like vendor_id::text || '/%'
  )
);

create index if not exists marketplace_products_public_catalog_idx
  on public.marketplace_products (created_at desc)
  where publication_status = 'approved' and is_available;

create table if not exists public.marketplace_orders (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  customer_id uuid not null references auth.users (id) on delete restrict,
  vendor_id uuid not null references auth.users (id) on delete restrict,
  status text not null default 'submitted'
    check (status in ('submitted', 'accepted', 'declined', 'completed')),
  customer_note text not null default '' check (char_length(customer_note) <= 1000),
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now()
);

create index if not exists marketplace_orders_customer_idx
  on public.marketplace_orders (customer_id, created_at desc);

create index if not exists marketplace_orders_vendor_idx
  on public.marketplace_orders (vendor_id, created_at desc);

create table if not exists public.marketplace_order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.marketplace_orders (id) on delete cascade,
  product_id uuid references public.marketplace_products (id) on delete set null,
  product_name_snapshot text not null,
  unit_label_snapshot text not null,
  unit_price_ngn_snapshot numeric(12, 2) not null check (unit_price_ngn_snapshot > 0),
  quantity integer not null check (quantity > 0),
  created_at timestamptz not null default pg_catalog.now()
);

create index if not exists marketplace_order_items_order_idx
  on public.marketplace_order_items (order_id);

alter table public.marketplace_products enable row level security;
alter table public.marketplace_orders enable row level security;
alter table public.marketplace_order_items enable row level security;

revoke all on table public.marketplace_products from public, anon, authenticated;
revoke all on table public.marketplace_orders from public, anon, authenticated;
revoke all on table public.marketplace_order_items from public, anon, authenticated;

create or replace function public.marketplace_is_approved_vendor()
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select exists (
    select 1
    from public.account_applications
    where user_id = auth.uid()
      and account_type = 'business'
      and status = 'approved'
  );
$function$;

revoke all on function public.marketplace_is_approved_vendor() from public, anon;
grant execute on function public.marketplace_is_approved_vendor() to authenticated;

grant select, insert, update, delete on table public.marketplace_products to authenticated;

drop policy if exists "Approved vendors can read their own products" on public.marketplace_products;
create policy "Approved vendors can read their own products"
  on public.marketplace_products
  for select
  to authenticated
  using (vendor_id = (select auth.uid()) and public.marketplace_is_approved_vendor());

drop policy if exists "Approved vendors can create products for review" on public.marketplace_products;
create policy "Approved vendors can create products for review"
  on public.marketplace_products
  for insert
  to authenticated
  with check (
    vendor_id = (select auth.uid())
    and public.marketplace_is_approved_vendor()
    and publication_status = 'pending_review'
  );

drop policy if exists "Approved vendors can update their own products" on public.marketplace_products;
create policy "Approved vendors can update their own products"
  on public.marketplace_products
  for update
  to authenticated
  using (vendor_id = (select auth.uid()) and public.marketplace_is_approved_vendor())
  with check (vendor_id = (select auth.uid()) and public.marketplace_is_approved_vendor());

drop policy if exists "Approved vendors can delete unpublished products" on public.marketplace_products;
create policy "Approved vendors can delete unpublished products"
  on public.marketplace_products
  for delete
  to authenticated
  using (
    vendor_id = (select auth.uid())
    and public.marketplace_is_approved_vendor()
    and publication_status <> 'approved'
  );

create or replace function public.marketplace_guard_product_publication()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if new.publication_status is distinct from old.publication_status
    and not public.is_admin() then
    raise exception 'Only OJAH operations can change product publication status.' using errcode = '42501';
  end if;

  new.updated_at := pg_catalog.now();
  return new;
end;
$function$;

revoke all on function public.marketplace_guard_product_publication() from public, anon, authenticated;

drop trigger if exists marketplace_guard_product_publication on public.marketplace_products;
create trigger marketplace_guard_product_publication
  before update on public.marketplace_products
  for each row
  execute function public.marketplace_guard_product_publication();

grant select on table public.marketplace_orders to authenticated;
grant select on table public.marketplace_order_items to authenticated;

drop policy if exists "Customers and vendors can read their marketplace orders" on public.marketplace_orders;
create policy "Customers and vendors can read their marketplace orders"
  on public.marketplace_orders
  for select
  to authenticated
  using (customer_id = (select auth.uid()) or vendor_id = (select auth.uid()));

drop policy if exists "Customers and vendors can read marketplace order items" on public.marketplace_order_items;
create policy "Customers and vendors can read marketplace order items"
  on public.marketplace_order_items
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.marketplace_orders
      where id = order_id
        and (customer_id = (select auth.uid()) or vendor_id = (select auth.uid()))
    )
  );

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'marketplace-product-images',
  'marketplace-product-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = true,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Marketplace product images are public" on storage.objects;
create policy "Marketplace product images are public"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'marketplace-product-images');

drop policy if exists "Approved vendors can upload product images" on storage.objects;
create policy "Approved vendors can upload product images"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'marketplace-product-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and public.marketplace_is_approved_vendor()
  );

drop policy if exists "Approved vendors can update their product images" on storage.objects;
create policy "Approved vendors can update their product images"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'marketplace-product-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and public.marketplace_is_approved_vendor()
  )
  with check (
    bucket_id = 'marketplace-product-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and public.marketplace_is_approved_vendor()
  );

drop policy if exists "Approved vendors can delete their product images" on storage.objects;
create policy "Approved vendors can delete their product images"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'marketplace-product-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and public.marketplace_is_approved_vendor()
  );

create or replace function public.marketplace_list_products(
  p_search text default null,
  p_category text default null,
  p_limit integer default 24,
  p_offset integer default 0
)
returns table (
  id uuid,
  vendor_id uuid,
  vendor_name text,
  name text,
  description text,
  category text,
  price_ngn numeric,
  unit_label text,
  image_path text,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $function$
  select
    product.id,
    product.vendor_id,
    application.business_name,
    product.name,
    product.description,
    product.category,
    product.price_ngn,
    product.unit_label,
    product.image_path,
    product.created_at
  from public.marketplace_products as product
  join public.account_applications as application
    on application.user_id = product.vendor_id
   and application.account_type = 'business'
   and application.status = 'approved'
  where product.publication_status = 'approved'
    and product.is_available
    and (
      nullif(pg_catalog.btrim(p_search), '') is null
      or product.name ilike '%' || pg_catalog.btrim(p_search) || '%'
      or product.description ilike '%' || pg_catalog.btrim(p_search) || '%'
      or application.business_name ilike '%' || pg_catalog.btrim(p_search) || '%'
      or product.category ilike '%' || pg_catalog.btrim(p_search) || '%'
    )
    and (nullif(pg_catalog.btrim(p_category), '') is null or product.category = p_category)
  order by product.created_at desc, product.id
  limit greatest(1, least(coalesce(p_limit, 24), 48))
  offset greatest(coalesce(p_offset, 0), 0);
$function$;

create or replace function public.marketplace_list_categories()
returns table (category text)
language sql
stable
security definer
set search_path = ''
as $function$
  select distinct product.category
  from public.marketplace_products as product
  join public.account_applications as application
    on application.user_id = product.vendor_id
   and application.account_type = 'business'
   and application.status = 'approved'
  where product.publication_status = 'approved'
    and product.is_available
  order by product.category;
$function$;

create or replace function public.marketplace_submit_order(
  p_vendor_id uuid,
  p_items jsonb,
  p_customer_note text default ''
)
returns table (reference text)
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_customer_id uuid := auth.uid();
  v_order_id uuid;
  v_reference text;
  v_note text := pg_catalog.btrim(coalesce(p_customer_note, ''));
  v_item_count integer;
  v_distinct_item_count integer;
  v_item record;
  v_product record;
begin
  if v_customer_id is null then
    raise exception 'Sign in before requesting a marketplace order.' using errcode = '28000';
  end if;

  if not exists (
    select 1
    from public.account_applications
    where user_id = v_customer_id
      and account_type = 'customer'
      and status = 'approved'
  ) then
    raise exception 'Your customer account must be approved before requesting a marketplace order.' using errcode = '42501';
  end if;

  if p_vendor_id is null or not exists (
    select 1
    from public.account_applications
    where user_id = p_vendor_id
      and account_type = 'business'
      and status = 'approved'
  ) then
    raise exception 'This vendor is not approved to receive marketplace orders.' using errcode = '42501';
  end if;

  if p_items is null or pg_catalog.jsonb_typeof(p_items) <> 'array'
    or pg_catalog.jsonb_array_length(p_items) < 1 then
    raise exception 'Add at least one product to the order request.' using errcode = '22023';
  end if;

  if pg_catalog.char_length(v_note) > 1000 then
    raise exception 'Keep your note to 1000 characters or fewer.' using errcode = '22023';
  end if;

  if exists (
    select 1
    from pg_catalog.jsonb_array_elements(p_items) as entry(item)
    where pg_catalog.jsonb_typeof(entry.item) <> 'object'
      or coalesce(entry.item ->> 'product_id', '') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      or pg_catalog.jsonb_typeof(entry.item -> 'quantity') <> 'number'
      or coalesce(entry.item ->> 'quantity', '') !~ '^[1-9][0-9]*$'
      or case
        when coalesce(entry.item ->> 'quantity', '') ~ '^[1-9][0-9]*$'
        then (entry.item ->> 'quantity')::numeric > 2147483647
        else false
      end
  ) then
    raise exception 'Check that each item has a valid product and a whole-number quantity.' using errcode = '22023';
  end if;

  select count(*) into v_item_count
  from pg_catalog.jsonb_array_elements(p_items);

  select count(distinct entry.item ->> 'product_id') into v_distinct_item_count
  from pg_catalog.jsonb_array_elements(p_items) as entry(item);

  if v_item_count <> v_distinct_item_count then
    raise exception 'Each product can appear only once in an order request.' using errcode = '22023';
  end if;

  v_reference := 'MK-' || pg_catalog.upper(
    pg_catalog.substr(pg_catalog.replace(gen_random_uuid()::text, '-', ''), 1, 10)
  );

  insert into public.marketplace_orders (reference, customer_id, vendor_id, customer_note)
  values (v_reference, v_customer_id, p_vendor_id, v_note)
  returning id into v_order_id;

  for v_item in
    select
      (entry.item ->> 'product_id')::uuid as product_id,
      (entry.item ->> 'quantity')::integer as quantity
    from pg_catalog.jsonb_array_elements(p_items) as entry(item)
  loop
    select product.name, product.unit_label, product.price_ngn
    into v_product
    from public.marketplace_products as product
    where product.id = v_item.product_id
      and product.vendor_id = p_vendor_id
      and product.publication_status = 'approved'
      and product.is_available
    for share;

    if not found then
      raise exception 'A selected product is no longer available from this vendor.' using errcode = 'P0002';
    end if;

    insert into public.marketplace_order_items (
      order_id,
      product_id,
      product_name_snapshot,
      unit_label_snapshot,
      unit_price_ngn_snapshot,
      quantity
    )
    values (
      v_order_id,
      v_item.product_id,
      v_product.name,
      v_product.unit_label,
      v_product.price_ngn,
      v_item.quantity
    );
  end loop;

  return query select v_reference;
end;
$function$;

create or replace function public.marketplace_my_orders()
returns table (
  id uuid,
  reference text,
  vendor_name text,
  status text,
  customer_note text,
  subtotal_ngn numeric,
  items jsonb,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $function$
  select
    order_record.id,
    order_record.reference,
    coalesce(application.business_name, 'Vendor')::text,
    order_record.status,
    order_record.customer_note,
    coalesce(sum(item.unit_price_ngn_snapshot * item.quantity), 0)::numeric,
    coalesce(
      pg_catalog.jsonb_agg(
        pg_catalog.jsonb_build_object(
          'product_name', item.product_name_snapshot,
          'unit_label', item.unit_label_snapshot,
          'unit_price_ngn', item.unit_price_ngn_snapshot,
          'quantity', item.quantity
        )
        order by item.created_at, item.id
      ) filter (where item.id is not null),
      '[]'::jsonb
    ),
    order_record.created_at
  from public.marketplace_orders as order_record
  join public.account_applications as application
    on application.user_id = order_record.vendor_id
  left join public.marketplace_order_items as item
    on item.order_id = order_record.id
  where order_record.customer_id = auth.uid()
  group by order_record.id, application.business_name
  order by order_record.created_at desc;
$function$;

create or replace function public.admin_list_marketplace_products()
returns table (
  id uuid,
  vendor_id uuid,
  vendor_name text,
  name text,
  category text,
  price_ngn numeric,
  publication_status text,
  is_available boolean,
  moderation_note text,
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
      product.id,
      product.vendor_id,
      coalesce(application.business_name, '')::text,
      product.name,
      product.category,
      product.price_ngn,
      product.publication_status,
      product.is_available,
      product.moderation_note,
      product.created_at
    from public.marketplace_products as product
    left join public.account_applications as application
      on application.user_id = product.vendor_id
    order by product.created_at desc
    limit 200;
end;
$function$;

create or replace function public.admin_review_marketplace_product(
  p_product_id uuid,
  p_decision text,
  p_reason text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_reason text := nullif(pg_catalog.btrim(p_reason), '');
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

  update public.marketplace_products
  set publication_status = p_decision,
      moderation_note = case when p_decision = 'rejected' then v_reason else null end
  where id = p_product_id
    and publication_status = 'pending_review';

  if not found then
    raise exception 'This product is no longer awaiting review.' using errcode = 'P0002';
  end if;

  insert into public.admin_audit_log (actor_id, action, details)
  values (
    auth.uid(),
    'marketplace_product_' || p_decision,
    pg_catalog.jsonb_build_object('product_id', p_product_id, 'reason', v_reason)
  );
end;
$function$;

revoke all on function public.marketplace_list_products(text, text, integer, integer) from public;
grant execute on function public.marketplace_list_products(text, text, integer, integer) to anon, authenticated;

revoke all on function public.marketplace_list_categories() from public;
grant execute on function public.marketplace_list_categories() to anon, authenticated;

revoke all on function public.marketplace_submit_order(uuid, jsonb, text) from public, anon;
grant execute on function public.marketplace_submit_order(uuid, jsonb, text) to authenticated;

revoke all on function public.marketplace_my_orders() from public, anon;
grant execute on function public.marketplace_my_orders() to authenticated;

revoke all on function public.admin_list_marketplace_products() from public, anon;
revoke all on function public.admin_review_marketplace_product(uuid, text, text) from public, anon;
grant execute on function public.admin_list_marketplace_products() to authenticated;
grant execute on function public.admin_review_marketplace_product(uuid, text, text) to authenticated;

notify pgrst, 'reload schema';
