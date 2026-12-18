create table organizer_follows (
  follower_id uuid not null references organizers (id) on delete cascade,
  target_id uuid not null references organizers (id) on delete cascade,
  followed_at timestamptz not null default now(),
  known_event_ids jsonb not null default '[]'::jsonb,
  primary key (follower_id, target_id),
  constraint organizer_follows_not_self check (follower_id <> target_id),
  constraint organizer_follows_known_is_array check (jsonb_typeof(known_event_ids) = 'array')
);

create index organizer_follows_target_idx on organizer_follows (target_id);
