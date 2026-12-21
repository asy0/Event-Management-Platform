create table login_failures (
  email text primary key,
  failures integer not null,
  locked_until timestamptz,
  updated_at timestamptz not null default now(),
  constraint login_failures_email_shape check (
    email = lower(email)
    and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
  ),
  constraint login_failures_count check (failures >= 0)
);
