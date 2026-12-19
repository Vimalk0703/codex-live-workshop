begin;
create schema workshop;
revoke all on schema workshop from public;

create table workshop.venues (
  id text primary key,
  owner_id uuid not null references auth.users(id),
  details jsonb not null
);
create table workshop.courts (
  id text primary key,
  venue_id text not null references workshop.venues(id),
  details jsonb not null
);
create table workshop.bookings (
  id text primary key,
  court_id text not null references workshop.courts(id),
  actor_id uuid not null references auth.users(id),
  slot timestamptz not null,
  status text not null check (status in ('hold','paid','block','expired','refunded')),
  expires timestamptz,
  price integer not null check (price >= 0),
  player_name text not null default '',
  phone text not null default ''
);
create unique index workshop_one_active_slot on workshop.bookings(court_id,slot)
  where status in ('hold','paid','block');
create index workshop_venue_owner on workshop.venues(owner_id);
create index workshop_court_venue on workshop.courts(venue_id);
create index workshop_booking_actor on workshop.bookings(actor_id);
alter table workshop.venues enable row level security;
alter table workshop.courts enable row level security;
alter table workshop.bookings enable row level security;

create function public.workshop_read()
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'venues',coalesce((select jsonb_agg(v.details || jsonb_build_object(
      'owned',coalesce(v.owner_id=auth.uid(),false),
      'courts',coalesce((select jsonb_agg(c.details order by c.id) from workshop.courts c
        where c.venue_id=v.id),'[]'::jsonb)) order by v.details->>'name')
      from workshop.venues v),'[]'::jsonb),
    'bookings',coalesce((select jsonb_agg(jsonb_build_object(
      'id',case when visibility.personal then b.id else '' end,
      'venue',v.id,'court',b.court_id,
      'date',to_char(b.slot at time zone 'Asia/Kolkata','YYYY-MM-DD'),
      'h',extract(hour from b.slot at time zone 'Asia/Kolkata'),
      'status',case when b.status='hold' and b.expires<=now() then 'expired' else b.status end,
      'expires',case when visibility.personal then coalesce(extract(epoch from b.expires)*1000,0) else 0 end,
      'price',case when visibility.personal then b.price else 0 end,
      'name',case when visibility.personal and b.status='paid' then b.player_name else '' end,
      'phone',case when visibility.personal and b.status='paid' then b.phone else '' end,
      'mine',coalesce(b.actor_id=auth.uid() and b.status<>'block',false)) order by b.slot)
      from workshop.bookings b join workshop.courts c on c.id=b.court_id
      join workshop.venues v on v.id=c.venue_id
      cross join lateral (select coalesce(b.actor_id=auth.uid() or v.owner_id=auth.uid(),false) as personal) visibility
      where visibility.personal or (b.slot>now() and (b.status in ('paid','block') or
      (b.status='hold' and b.expires>now())))),'[]'::jsonb));
$$;

create function public.workshop_write(action text, payload jsonb)
returns void language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  requested_venue text := payload->>'venue';
  requested_court text := payload->>'court';
  booking_id text := payload->>'id';
  court_data jsonb;
  venue_owner uuid;
  booking workshop.bookings%rowtype;
  slot_hour integer;
  slot_time timestamptz;
begin
  if actor is null then raise exception 'Sign in first.'; end if;
  if action='publish' then
    if coalesce(auth.jwt()->'user_metadata'->>'role','') <> 'owner' then
      raise exception 'Sign in with a venue owner account.';
    end if;
    requested_venue := payload->'listing'->>'id';
    court_data := payload->'details';
    if nullif(btrim(court_data->>'name'),'') is null
      or coalesce((court_data->>'price')::integer,0) not between 1 and 10000000
      or coalesce((court_data->>'open')::integer,-1) not between 0 and 23
      or coalesce((court_data->>'close')::integer,25) not between 1 and 24
      or (court_data->>'close')::integer <= (court_data->>'open')::integer then
      raise exception 'Check the court name, hours and price.';
    end if;
    insert into workshop.venues values (requested_venue,actor,(payload->'listing') - 'courts' - 'owned')
      on conflict (id) do nothing;
    if not exists(select 1 from workshop.venues v where v.id=requested_venue and v.owner_id=actor) then
      raise exception 'You can only publish courts at your own venues.';
    end if;
    insert into workshop.courts values (court_data->>'id',requested_venue,court_data);
    return;
  end if;

  if action in ('hold','block') then
    select c.details,v.owner_id into court_data,venue_owner
      from workshop.courts c join workshop.venues v on v.id=c.venue_id
      where c.id=requested_court and v.id=requested_venue;
    if not found then raise exception 'Court unavailable.'; end if;
    if action='block' and venue_owner<>actor then raise exception 'You do not own this court.'; end if;
    slot_hour := (payload->>'h')::integer;
    slot_time := ((payload->>'date')::date + make_interval(hours=>slot_hour)) at time zone 'Asia/Kolkata';
    if slot_time is null or slot_time<=now() or slot_hour<(court_data->>'open')::integer
      or slot_hour>=(court_data->>'close')::integer or (court_data->'blocked') @> jsonb_build_array(slot_hour) then
      raise exception 'That hour is unavailable.';
    end if;
    if action='hold' and (nullif(btrim(payload->>'name'),'') is null or
      coalesce(payload->>'phone','') !~ '^[0-9]{10}$') then raise exception 'Enter a name and a valid mobile number.'; end if;
    update workshop.bookings b set status='expired'
      where b.court_id=requested_court and b.slot=slot_time and b.status='hold' and b.expires<=now();
    insert into workshop.bookings values(booking_id,requested_court,actor,slot_time,action,
      case when action='hold' then least(now()+interval '5 minutes',slot_time) end,
      case when action='hold' then (court_data->>'price')::integer else 0 end,
      coalesce(payload->>'name',''),coalesce(payload->>'phone',''));
    return;
  end if;

  select * into booking from workshop.bookings b where b.id=booking_id for update;
  if not found then raise exception 'Booking unavailable.'; end if;
  select v.owner_id into venue_owner from workshop.courts c join workshop.venues v on v.id=c.venue_id
    where c.id=booking.court_id;
  if action='pay' and booking.actor_id=actor and booking.status='paid' then return; end if;
  if action in ('pay','expire') and booking.actor_id=actor and booking.status='hold' and booking.expires>now() then
    update workshop.bookings set status=case when action='pay' then 'paid' else 'expired' end where id=booking_id;
  elsif action='cancel' and (booking.actor_id=actor or venue_owner=actor) and booking.status='paid' and booking.slot>now() then
    update workshop.bookings set status='refunded' where id=booking_id;
  elsif action='unblock' and venue_owner=actor and booking.status='block' then
    delete from workshop.bookings where id=booking_id;
  else
    raise exception 'This booking action is unavailable.';
  end if;
exception when unique_violation then
  raise exception 'This hour was just taken. Choose another slot.';
end;
$$;
revoke all on function public.workshop_read() from public;
revoke all on function public.workshop_write(text,jsonb) from public;
grant execute on function public.workshop_read() to anon,authenticated;
grant execute on function public.workshop_write(text,jsonb) to authenticated;
commit;
