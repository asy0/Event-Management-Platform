alter table organizers
  add column avatar text not null default 'splash',
  add constraint organizers_avatar_known check (
    avatar in ('splash', 'spark', 'music', 'leaf', 'star', 'flame', 'heart', 'coffee')
  );
