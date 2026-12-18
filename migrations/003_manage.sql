alter table events
  add column closes_at timestamptz,
  add column unlisted boolean not null default false,
  add column guest_question text,
  add constraint events_question_len check (
    guest_question is null or char_length(guest_question) between 1 and 160
  ),
  add constraint events_closes_before_start check (
    closes_at is null or closes_at <= starts_at
  );

alter table registrations
  add column status text not null default 'confirmed',
  add column answer text,
  add column organizer_note text,
  add column cancelled_at timestamptz,
  add constraint registrations_status check (status in ('confirmed', 'cancelled')),
  add constraint registrations_answer_len check (
    answer is null or char_length(answer) between 1 and 200
  ),
  add constraint registrations_note_len check (
    organizer_note is null or char_length(organizer_note) between 1 and 200
  );

-- Counts only confirmed rows. A cancelled row stays, and the seat is free.
-- Moving a cancelled row back to confirmed goes through the same check.
create or replace function catchup_enforce_capacity()
returns trigger
language plpgsql
as $$
declare
  cap integer;
  taken integer;
  ev_status text;
  ev_start timestamptz;
  ev_closes timestamptz;
begin
  if tg_op = 'UPDATE' and old.status = 'confirmed' then
    return new;
  end if;
  if tg_op = 'UPDATE' and new.status <> 'confirmed' then
    return new;
  end if;

  select capacity, status, starts_at, closes_at
    into cap, ev_status, ev_start, ev_closes
  from events
  where id = new.event_id
  for update;

  if not found then
    raise exception 'EVENT_NOT_FOUND' using errcode = '23503';
  end if;

  if ev_status <> 'published' or ev_start <= now() then
    raise exception 'EVENT_NOT_BOOKABLE' using errcode = '23514';
  end if;

  if ev_closes is not null and ev_closes <= now() then
    raise exception 'EVENT_NOT_BOOKABLE' using errcode = '23514';
  end if;

  select count(*) into taken
  from registrations
  where event_id = new.event_id
    and status = 'confirmed'
    and id <> new.id;

  if taken >= cap then
    raise exception 'EVENT_FULL' using errcode = '23514';
  end if;

  return new;
end;
$$;

create trigger registrations_capacity_update
before update on registrations
for each row
execute function catchup_enforce_capacity();

create or replace function catchup_guard_event_update()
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
  where event_id = new.id
    and status = 'confirmed';

  if new.capacity < taken then
    raise exception 'CAPACITY_TOO_LOW' using errcode = '23514';
  end if;

  return new;
end;
$$;
