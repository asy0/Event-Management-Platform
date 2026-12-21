create table registration_attempts (
  id uuid primary key,
  client_key text not null,
  created_at timestamptz not null default now(),
  constraint registration_attempts_client_shape check (
    char_length(client_key) between 1 and 80
  )
);

create index registration_attempts_client_created
  on registration_attempts (client_key, created_at);

create index registration_attempts_created
  on registration_attempts (created_at);
