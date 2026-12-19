begin;

-- Public listing fields must have the same shape as the app expects.
alter table workshop.venues add constraint workshop_venue_details_valid check ((
  jsonb_typeof(details) = 'object'
  and details - array['id','name','city','area','address','contact','map','notes','amenities','photo'] = '{}'::jsonb
  and not jsonb_path_exists(details - 'amenities', '$.* ? (@.type() != "string")')
  and details->>'id' = id
  and length(btrim(details->>'name')) between 1 and 120
  and length(btrim(details->>'area')) between 1 and 120
  and length(btrim(details->>'city')) between 1 and 120
  and length(btrim(details->>'address')) between 1 and 250
  and details->>'contact' ~ '^[0-9]{10}$'
  and length(details->>'notes') <= 500
  and jsonb_typeof(details->'amenities') = 'array'
  and length((details->'amenities')::text) <= 1000
  and not jsonb_path_exists(details->'amenities', '$[*] ? (@.type() != "string")')
  and (details->>'map' = '' or (length(details->>'map') <= 2048 and details->>'map' ~ '^https://[^[:space:]]+$'))
  and (details->>'photo' = '' or (length(details->>'photo') <= 666700 and details->>'photo' ~ '^data:image/(jpeg|png|webp);base64,'))
) is true);

alter table workshop.courts add constraint workshop_court_details_valid check ((
  jsonb_typeof(details) = 'object'
  and details - array['id','name','sport','setting','price','open','close','blocked','image'] = '{}'::jsonb
  and not jsonb_path_exists(details - array['blocked','price','open','close'], '$.* ? (@.type() != "string")')
  and details->>'id' = id
  and length(btrim(details->>'name')) between 1 and 100
  and details->>'sport' in ('Pickleball','Badminton','Squash','Tennis','Football Turf','Cricket Turf')
  and details->>'setting' in ('Indoor','Outdoor')
  and details->>'image' = '/venue-images/' || replace(lower(details->>'sport'),' ','-') || '.svg'
  and jsonb_typeof(details->'blocked') = 'array'
  and jsonb_typeof(details->'open') = 'number'
  and jsonb_typeof(details->'close') = 'number'
  and jsonb_typeof(details->'price') = 'number'
) is true);

commit;
