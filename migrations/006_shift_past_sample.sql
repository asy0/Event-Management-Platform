-- Sample dates that slipped into the past on Dec 17 evening move one day ahead.
update events
set starts_at = starts_at + interval '1 day',
    ends_at = ends_at + interval '1 day'
where id::text like '20000000-0000-4000-8000-%'
  and starts_at < now();
