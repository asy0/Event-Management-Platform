create table waitlist_entries (
  id uuid primary key,
  event_id uuid not null references events (id),
  guest_name text not null,
  guest_email text not null,
  answer text,
  joined_at timestamptz not null default now(),
  status text not null default 'waiting',
  constraint waitlist_email_per_event unique (event_id, guest_email),
  constraint waitlist_name_len check (char_length(guest_name) between 2 and 100),
  constraint waitlist_email_shape check (
    guest_email = lower(guest_email)
    and guest_email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
  ),
  constraint waitlist_answer_len check (
    answer is null or char_length(answer) between 1 and 200
  ),
  constraint waitlist_status check (status in ('waiting', 'promoted', 'withdrawn'))
);

create index waitlist_event_idx on waitlist_entries (event_id, status, joined_at);
