begin;

alter table workshop.bookings
  add column stripe_label text,
  add column stripe_session text unique,
  add column stripe_needs_refund boolean not null default false,
  add column stripe_refund_requested boolean not null default false;

-- A Stripe checkout cannot be confirmed or released using the simulation controls.
create or replace function public.workshop_write(action text,payload jsonb)
returns void language plpgsql security definer set search_path = '' as $$
declare
  checkout_label text;
begin
  if action is null or action='hold' then raise exception 'Request a current quote first.'; end if;
  if action in ('pay','expire','cancel') then
    select b.stripe_label into checkout_label from workshop.bookings b
      join workshop.courts c on c.id=b.court_id join workshop.venues v on v.id=c.venue_id
      where b.id=payload->>'id' and (b.actor_id=auth.uid() or v.owner_id=auth.uid()) for update of b;
    if checkout_label is not null then raise exception 'Manage this reservation through Stripe test checkout.'; end if;
  end if;
  perform workshop.workshop_write(action,payload);
end;
$$;

create function public.workshop_stripe_claim(booking_ref text, player uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  quote workshop.bookings%rowtype;
begin
  update workshop.bookings b set stripe_label=coalesce(b.stripe_label,c.details->>'name')
    from workshop.courts c where c.id=b.court_id and b.id=booking_ref and b.actor_id=player
      and b.status='hold' and b.expires>clock_timestamp()
    returning b.* into quote;
  if not found then raise exception 'Booking hold unavailable.'; end if;
  return jsonb_build_object('price',quote.price,'court',quote.stripe_label,'expires',quote.expires);
end;
$$;

create function public.workshop_stripe_bind(booking_ref text, session_ref text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update workshop.bookings set stripe_session=session_ref
    where id=booking_ref and stripe_label is not null and session_ref ~ '^cs_test_[A-Za-z0-9_]+$'
      and (stripe_session is null or stripe_session=session_ref);
  if not found then raise exception 'Checkout reference unavailable.'; end if;
end;
$$;

create function public.workshop_stripe_settle(
  booking_ref text, player uuid, session_ref text, amount integer, currency text
)
returns text language plpgsql security definer set search_path = '' as $$
declare
  quote workshop.bookings%rowtype;
begin
  select * into quote from workshop.bookings where id=booking_ref and actor_id=player
    and stripe_session=session_ref for update;
  if not found then raise exception 'Checkout reference unavailable.'; end if;
  if quote.stripe_refund_requested or quote.status='paid' then return 'recorded'; end if;
  if quote.status='hold' and quote.expires>clock_timestamp()
    and quote.price=amount and currency='inr' then
    update workshop.bookings set status='paid' where id=booking_ref;
    return 'confirmed';
  end if;
  update workshop.bookings set status='expired',stripe_needs_refund=true where id=booking_ref;
  return 'refund';
end;
$$;

create function public.workshop_stripe_refund_requested(session_ref text)
returns void language sql security definer set search_path = '' as $$
  update workshop.bookings set stripe_refund_requested=true
    where stripe_session=session_ref and stripe_needs_refund;
$$;

create function public.workshop_stripe_session(booking_ref text, player uuid)
returns text language sql stable security definer set search_path = '' as $$
  select stripe_session from workshop.bookings
    where id=booking_ref and actor_id=player and status in ('hold','expired');
$$;

create function public.workshop_stripe_release(booking_ref text, player uuid, session_ref text)
returns void language sql security definer set search_path = '' as $$
  update workshop.bookings set status='expired'
    where id=booking_ref and actor_id=player and stripe_session=session_ref and status='hold';
$$;

revoke all on function public.workshop_stripe_session(text,uuid) from public,anon,authenticated;
revoke all on function public.workshop_stripe_release(text,uuid,text) from public,anon,authenticated;
grant execute on function public.workshop_stripe_session(text,uuid) to service_role;
grant execute on function public.workshop_stripe_release(text,uuid,text) to service_role;

revoke all on function public.workshop_stripe_claim(text,uuid) from public,anon,authenticated;
revoke all on function public.workshop_stripe_bind(text,text) from public,anon,authenticated;
revoke all on function public.workshop_stripe_settle(text,uuid,text,integer,text) from public,anon,authenticated;
revoke all on function public.workshop_stripe_refund_requested(text) from public,anon,authenticated;
grant execute on function public.workshop_stripe_claim(text,uuid) to service_role;
grant execute on function public.workshop_stripe_bind(text,text) to service_role;
grant execute on function public.workshop_stripe_settle(text,uuid,text,integer,text) to service_role;
grant execute on function public.workshop_stripe_refund_requested(text) to service_role;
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
