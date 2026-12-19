begin;

create function public.workshop_edit_court(court_id text, changes jsonb)
returns void language plpgsql security definer set search_path = '' as $$
declare
  court_name text := btrim(changes->>'name');
  hourly_price integer := (changes->>'price')::integer;
  opening_hour integer := (changes->>'open')::integer;
  closing_hour integer := (changes->>'close')::integer;
  court_setting text := changes->>'setting';
begin
  if auth.uid() is null then raise exception 'Sign in first.'; end if;
  if coalesce(length(court_name),0) not between 1 and 100
    or coalesce(hourly_price,0) not between 1 and 10000000
    or coalesce(opening_hour,-1) not between 0 and 23
    or coalesce(closing_hour,25) not between 1 and 24
    or opening_hour>=closing_hour
    or coalesce(court_setting,'') not in ('Indoor','Outdoor') then
    raise exception 'Check the court name, setting, hours and price.';
  end if;
  update workshop.courts c
    set details=c.details || jsonb_build_object('name',court_name,'price',hourly_price,
      'open',opening_hour,'close',closing_hour,'setting',court_setting)
    from workshop.venues v
    where c.id=court_id and c.venue_id=v.id and v.owner_id=auth.uid();
  if not found then raise exception 'You can only edit courts at your own venues.'; end if;
end;
$$;

revoke all on function public.workshop_edit_court(text,jsonb) from public,anon;
grant execute on function public.workshop_edit_court(text,jsonb) to authenticated;

-- Keep the implementation private so new reservations always check the quote.
alter function public.workshop_write(text,jsonb) set schema workshop;
revoke all on function workshop.workshop_write(text,jsonb) from public,anon,authenticated;

create function public.workshop_write(action text,payload jsonb)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if action is null or action='hold' then raise exception 'Request a current quote first.'; end if;
  perform workshop.workshop_write(action,payload);
end;
$$;
revoke all on function public.workshop_write(text,jsonb) from public,anon;
grant execute on function public.workshop_write(text,jsonb) to authenticated;

-- Serialize a quote check with changes to the court.
create function public.workshop_hold(payload jsonb, quoted_price integer)
returns void language plpgsql security definer set search_path = '' as $$
declare
  current_price integer;
begin
  if auth.uid() is null then raise exception 'Sign in first.'; end if;
  select (c.details->>'price')::integer into current_price
    from workshop.courts c
    where c.id=payload->>'court' and c.venue_id=payload->>'venue'
    for share;
  if not found then raise exception 'Court unavailable.'; end if;
  if current_price is distinct from quoted_price then
    raise exception 'The price changed. Check the updated total before booking.';
  end if;
  perform workshop.workshop_write('hold',payload);
end;
$$;

revoke all on function public.workshop_hold(jsonb,integer) from public,anon;
grant execute on function public.workshop_hold(jsonb,integer) to authenticated;

notify pgrst, 'reload schema';
commit;
