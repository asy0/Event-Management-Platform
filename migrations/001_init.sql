create extension if not exists plpgsql;

create table organizers (
  id uuid primary key,
  name text not null,
  email text not null,
  password_hash text not null,
  created_at timestamptz not null default now(),
  constraint organizers_name_len check (char_length(name) between 2 and 100),
  constraint organizers_email_unique unique (email),
  constraint organizers_email_shape check (
    email = lower(email)
    and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
  ),
  constraint organizers_password_hash_len check (char_length(password_hash) >= 20)
);

create table events (
  id uuid primary key,
  organizer_id uuid not null references organizers (id),
  title text not null,
  description text not null,
  location text not null,
  category text not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  capacity integer not null,
  status text not null default 'published',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint events_title_len check (char_length(title) between 1 and 200),
  constraint events_description_len check (char_length(description) between 1 and 4000),
  constraint events_location_len check (char_length(location) between 1 and 255),
  constraint events_category check (
    category in ('workshop', 'seminar', 'meetup', 'kultur', 'sport', 'sonstiges')
  ),
  constraint events_capacity_range check (capacity between 1 and 10000),
  constraint events_status check (status in ('published', 'cancelled')),
  constraint events_time_order check (ends_at > starts_at)
);

create table registrations (
  id uuid primary key,
  event_id uuid not null references events (id),
  guest_name text not null,
  guest_email text not null,
  registered_at timestamptz not null default now(),
  constraint registrations_email_per_event unique (event_id, guest_email),
  constraint registrations_name_len check (char_length(guest_name) between 2 and 100),
  constraint registrations_email_shape check (
    guest_email = lower(guest_email)
    and guest_email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
  )
);

create table sessions (
  id text primary key,
  organizer_id uuid not null references organizers (id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  constraint sessions_id_len check (char_length(id) between 20 and 200)
);

create index events_organizer_idx on events (organizer_id);
create index events_public_idx on events (starts_at) where status = 'published';
create index registrations_event_idx on registrations (event_id);
create index sessions_organizer_idx on sessions (organizer_id);

-- Serializes bookings on the event row. Two concurrent inserts cannot both
-- observe a free seat: the second waits, then sees the committed count.
create function catchup_enforce_capacity()
returns trigger
language plpgsql
as $$
declare
  cap integer;
  taken integer;
  ev_status text;
  ev_start timestamptz;
begin
  select capacity, status, starts_at
    into cap, ev_status, ev_start
  from events
  where id = new.event_id
  for update;

  if not found then
    raise exception 'EVENT_NOT_FOUND' using errcode = '23503';
  end if;

  if ev_status <> 'published' or ev_start <= now() then
    raise exception 'EVENT_NOT_BOOKABLE' using errcode = '23514';
  end if;

  select count(*) into taken
  from registrations
  where event_id = new.event_id;

  if taken >= cap then
    raise exception 'EVENT_FULL' using errcode = '23514';
  end if;

  return new;
end;
$$;

create trigger registrations_capacity
before insert on registrations
for each row
execute function catchup_enforce_capacity();

-- A cancelled event stays as a record, but its content is frozen.
-- Capacity cannot drop below the registrations that already exist.
create function catchup_guard_event_update()
returns trigger
language plpgsql
as $$
declare
  taken integer;
begin
  if old.status = 'cancelled' then
    raise exception 'EVENT_NOT_EDITABLE' using errcode = '23514';
  end if;

  select count(*) into taken
  from registrations
  where event_id = new.id;

  if new.capacity < taken then
    raise exception 'CAPACITY_TOO_LOW' using errcode = '23514';
  end if;

  return new;
end;
$$;

create trigger events_guard_update
before update on events
for each row
execute function catchup_guard_event_update();
