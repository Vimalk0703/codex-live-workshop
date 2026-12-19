begin;

alter table workshop.bookings
  add column booking_refund_id text unique,
  add column booking_refund_status text check (booking_refund_status in ('requested','pending','succeeded','failed'));

create function public.workshop_booking_refund_begin(booking_ref text, requester uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  booking workshop.bookings%rowtype;
begin
  select b.* into booking from workshop.bookings b
    join workshop.courts c on c.id=b.court_id join workshop.venues v on v.id=c.venue_id
    where b.id=booking_ref and b.stripe_session is not null and (b.actor_id=requester or v.owner_id=requester)
    for update of b;
  if not found or booking.status not in ('paid','refunded') or
    (booking.booking_refund_status is null and booking.slot<=clock_timestamp()) then
    raise exception 'Booking refund unavailable.';
  end if;
  if booking.booking_refund_status is null then
    update workshop.bookings set booking_refund_status='requested' where id=booking_ref;
  end if;
  return jsonb_build_object('session',booking.stripe_session,'price',booking.price,
    'player',booking.actor_id,'refund',booking.booking_refund_id,'status',booking.booking_refund_status);
end;
$$;

create function public.workshop_booking_refund_record(
  booking_ref text, session_ref text, refund_ref text, refund_amount integer, provider_status text
)
returns text language plpgsql security definer set search_path = '' as $$
declare
  booking workshop.bookings%rowtype;
  current_status text;
begin
  select b.* into booking from workshop.bookings b
    where b.id=booking_ref and b.stripe_session=session_ref for update;
  if not found or booking.price is distinct from refund_amount or booking.booking_refund_status is null
    or (booking.booking_refund_id is not null and booking.booking_refund_id is distinct from refund_ref)
    or coalesce(refund_ref,'') !~ '^re_[A-Za-z0-9]+$' then
    raise exception 'Refund does not match the booking.';
  end if;
  if booking.booking_refund_status='succeeded' then return 'succeeded'; end if;
  current_status := case provider_status
    when 'succeeded' then 'succeeded'
    when 'failed' then 'failed'
    when 'canceled' then 'failed'
    else 'pending'
  end;
  if booking.booking_refund_status='failed' and current_status='pending' then return 'failed'; end if;
  update workshop.bookings set booking_refund_id=refund_ref,booking_refund_status=current_status,
    status=case when current_status='succeeded' then 'refunded' else status end
    where id=booking_ref;
  return current_status;
end;
$$;

revoke all on function public.workshop_booking_refund_begin(text,uuid) from public,anon,authenticated;
revoke all on function public.workshop_booking_refund_record(text,text,text,integer,text) from public,anon,authenticated;
grant execute on function public.workshop_booking_refund_begin(text,uuid) to service_role;
grant execute on function public.workshop_booking_refund_record(text,text,text,integer,text) to service_role;

create or replace function public.workshop_read()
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
      'paymentProvider',case when b.stripe_label is null then 'simulated' else 'stripe_test' end,
      'refundStatus',case when visibility.personal then b.booking_refund_status end,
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

notify pgrst, 'reload schema';
commit;
