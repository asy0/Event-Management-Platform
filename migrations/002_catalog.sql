-- Public sample program. The password hash matches no known password.
insert into organizers (id, name, email, password_hash) values
  ('10000000-0000-4000-8000-000000000001', 'Maria Berger', 'maria.berger@atelier-nord.example', '$2b$10$aaazLYCh3e49XBl1KmjC5uw6RaA0du/foc3xxt32Ip0rOkkdTIaWi'),
  ('10000000-0000-4000-8000-000000000002', 'Jonas Leitner', 'jonas.leitner@laufgruppe.example', '$2b$10$aaazLYCh3e49XBl1KmjC5uw6RaA0du/foc3xxt32Ip0rOkkdTIaWi'),
  ('10000000-0000-4000-8000-000000000011', 'Musikschulen der Stadt Wien', 'musikschulen@wien.example', '$2b$10$aaazLYCh3e49XBl1KmjC5uw6RaA0du/foc3xxt32Ip0rOkkdTIaWi'),
  ('10000000-0000-4000-8000-000000000012', 'WUK', 'programm@wuk.example', '$2b$10$aaazLYCh3e49XBl1KmjC5uw6RaA0du/foc3xxt32Ip0rOkkdTIaWi'),
  ('10000000-0000-4000-8000-000000000013', 'Mozarthaus Vienna', 'events@mozarthaus.example', '$2b$10$aaazLYCh3e49XBl1KmjC5uw6RaA0du/foc3xxt32Ip0rOkkdTIaWi'),
  ('10000000-0000-4000-8000-000000000014', 'mumok', 'programm@mumok.example', '$2b$10$aaazLYCh3e49XBl1KmjC5uw6RaA0du/foc3xxt32Ip0rOkkdTIaWi'),
  ('10000000-0000-4000-8000-000000000015', 'ALBERTINA', 'besuch@albertina.example', '$2b$10$aaazLYCh3e49XBl1KmjC5uw6RaA0du/foc3xxt32Ip0rOkkdTIaWi'),
  ('10000000-0000-4000-8000-000000000016', 'SHINKOKO', 'teehaus@shinkoko.example', '$2b$10$aaazLYCh3e49XBl1KmjC5uw6RaA0du/foc3xxt32Ip0rOkkdTIaWi')
on conflict (id) do nothing;

alter table registrations disable trigger registrations_capacity;

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status
) values (
  '20000000-0000-4000-8000-000000000101', '10000000-0000-4000-8000-000000000011', 'Weihnachtskonzert Wiener KinderStimmen', 'Wiener KinderStimmen 2 und der Wiener ABChor singen in der Bischoffgasse. Leitung Andrea Kreuziger und Eva Prosek. Eintritt frei.', 'Festsaal Bischoffgasse 10, 1120 Wien',
  'kultur', '2026-12-18T16:30:00.000Z', '2026-12-18T18:00:00.000Z', 90, 'published'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000101', 'Platz ' || i, 'platz-0101-' || i || '@gaeste.example'
from generate_series(1, 64) as i
where not exists (select 1 from registrations where event_id = '20000000-0000-4000-8000-000000000101');

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status
) values (
  '20000000-0000-4000-8000-000000000102', '10000000-0000-4000-8000-000000000011', 'Klassenabend Violoncello Alison Frilingos', 'Schüler*innen der Violoncelloklasse spielen am Abend in Hernals. Eintritt frei.', 'Musikschule Hernals, Kalvarienberggasse 33, 1170 Wien',
  'kultur', '2026-12-18T17:00:00.000Z', '2026-12-18T18:30:00.000Z', 40, 'published'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000102', 'Platz ' || i, 'platz-0102-' || i || '@gaeste.example'
from generate_series(1, 22) as i
where not exists (select 1 from registrations where event_id = '20000000-0000-4000-8000-000000000102');

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status
) values (
  '20000000-0000-4000-8000-000000000103', '10000000-0000-4000-8000-000000000012', 'Hidden Gemz', 'Die Wiener Band spielt Hip-Hop, R&B, Funk und Alternative Rock live: Drums, Gitarre, Bass und Keys. FM4 nennt sie die beste Hip-Hop-Band des Landes, der kaum jemand die Herkunft glaubt.', 'WUK, Saal, Währinger Straße 59, 1090 Wien',
  'kultur', '2026-12-18T19:00:00.000Z', '2026-12-18T21:30:00.000Z', 280, 'published'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000103', 'Platz ' || i, 'platz-0103-' || i || '@gaeste.example'
from generate_series(1, 251) as i
where not exists (select 1 from registrations where event_id = '20000000-0000-4000-8000-000000000103');

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status
) values (
  '20000000-0000-4000-8000-000000000104', '10000000-0000-4000-8000-000000000015', 'Lesung & Gespräch mit Samra Kljajic', 'Femme Fatale. Lesung und Gespräch in der ALBERTINA.', 'ALBERTINA, Albertinaplatz 1, 1010 Wien',
  'kultur', '2026-12-18T17:00:00.000Z', '2026-12-18T18:00:00.000Z', 80, 'published'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000104', 'Platz ' || i, 'platz-0104-' || i || '@gaeste.example'
from generate_series(1, 47) as i
where not exists (select 1 from registrations where event_id = '20000000-0000-4000-8000-000000000104');

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status
) values (
  '20000000-0000-4000-8000-000000000105', '10000000-0000-4000-8000-000000000015', 'Drawing Friday: Komposition', 'Zeichenabend zu Monet bis Chagall. Die ALBERTINA führt den Termin als ausgebucht.', 'ALBERTINA, Albertinaplatz 1, 1010 Wien',
  'workshop', '2026-12-18T17:30:00.000Z', '2026-12-18T19:30:00.000Z', 16, 'published'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000105', 'Platz ' || i, 'platz-0105-' || i || '@gaeste.example'
from generate_series(1, 16) as i
where not exists (select 1 from registrations where event_id = '20000000-0000-4000-8000-000000000105');

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status
) values (
  '20000000-0000-4000-8000-000000000106', '10000000-0000-4000-8000-000000000011', 'Kunterbunt-Konzert 2', 'Gemischtes Konzert der Musikschule Donaustadt. Eintritt frei.', 'Musikschule Donaustadt, Schüttaustraße 2, 1220 Wien',
  'kultur', '2026-12-18T17:30:00.000Z', '2026-12-18T19:00:00.000Z', 140, 'published'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000106', 'Platz ' || i, 'platz-0106-' || i || '@gaeste.example'
from generate_series(1, 88) as i
where not exists (select 1 from registrations where event_id = '20000000-0000-4000-8000-000000000106');

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status
) values (
  '20000000-0000-4000-8000-000000000107', '10000000-0000-4000-8000-000000000011', 'Klassenabend Cembalo', 'Susanne Abed-Navandi stellt die Klasse im Studio in Hernals vor. Eintritt frei.', 'Musikschule Hernals, Kalvarienberggasse 33, 1170 Wien',
  'kultur', '2026-12-18T17:30:00.000Z', '2026-12-18T19:00:00.000Z', 30, 'published'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000107', 'Platz ' || i, 'platz-0107-' || i || '@gaeste.example'
from generate_series(1, 19) as i
where not exists (select 1 from registrations where event_id = '20000000-0000-4000-8000-000000000107');

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status
) values (
  '20000000-0000-4000-8000-000000000108', '10000000-0000-4000-8000-000000000013', 'Buchpräsentation Heinz Janisch', 'Heinz Janisch stellt im Mozarthaus Vienna ein Buch vor.', 'Mozarthaus Vienna, Domgasse 5, 1010 Wien',
  'kultur', '2026-12-19T14:00:00.000Z', '2026-12-19T15:30:00.000Z', 70, 'published'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000108', 'Platz ' || i, 'platz-0108-' || i || '@gaeste.example'
from generate_series(1, 41) as i
where not exists (select 1 from registrations where event_id = '20000000-0000-4000-8000-000000000108');

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status
) values (
  '20000000-0000-4000-8000-000000000109', '10000000-0000-4000-8000-000000000015', 'Advent in der ALBERTINA: Last-Minute-Geschenke', 'Familienworkshop am Samstagnachmittag. Drei Stunden, für Kinder und Erwachsene gemeinsam.', 'ALBERTINA, Albertinaplatz 1, 1010 Wien',
  'workshop', '2026-12-19T14:30:00.000Z', '2026-12-19T17:00:00.000Z', 20, 'published'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000109', 'Platz ' || i, 'platz-0109-' || i || '@gaeste.example'
from generate_series(1, 17) as i
where not exists (select 1 from registrations where event_id = '20000000-0000-4000-8000-000000000109');

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status
) values (
  '20000000-0000-4000-8000-000000000110', '10000000-0000-4000-8000-000000000014', 'Geschenkpapier gestalten', 'Workshop für Familien im mumok. Zwei Durchgänge, dieser ist der am Vormittag.', 'mumok, Museumsplatz 1, 1070 Wien',
  'workshop', '2026-12-20T09:15:00.000Z', '2026-12-20T10:45:00.000Z', 16, 'published'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000110', 'Platz ' || i, 'platz-0110-' || i || '@gaeste.example'
from generate_series(1, 11) as i
where not exists (select 1 from registrations where event_id = '20000000-0000-4000-8000-000000000110');

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status
) values (
  '20000000-0000-4000-8000-000000000111', '10000000-0000-4000-8000-000000000014', 'Ausstellungsrundgang Terminal Piece', 'Führung durch die Ausstellung Terminal Piece.', 'mumok, Museumsplatz 1, 1070 Wien',
  'seminar', '2026-12-20T13:00:00.000Z', '2026-12-20T14:00:00.000Z', 25, 'published'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000111', 'Platz ' || i, 'platz-0111-' || i || '@gaeste.example'
from generate_series(1, 18) as i
where not exists (select 1 from registrations where event_id = '20000000-0000-4000-8000-000000000111');

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status
) values (
  '20000000-0000-4000-8000-000000000112', '10000000-0000-4000-8000-000000000013', 'Kinderworkshop: Weihnachten bei Mozart', 'Workshop für Kinder im Wohnhaus in der Domgasse.', 'Mozarthaus Vienna, Domgasse 5, 1010 Wien',
  'workshop', '2026-12-20T13:30:00.000Z', '2026-12-20T15:00:00.000Z', 15, 'published'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000112', 'Platz ' || i, 'platz-0112-' || i || '@gaeste.example'
from generate_series(1, 13) as i
where not exists (select 1 from registrations where event_id = '20000000-0000-4000-8000-000000000112');

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status
) values (
  '20000000-0000-4000-8000-000000000113', '10000000-0000-4000-8000-000000000014', 'Konzert des mumok Frauenchors', 'Der Frauenchor des mumok singt zum Jahresausklang im Museum.', 'mumok, Museumsplatz 1, 1070 Wien',
  'kultur', '2026-12-20T14:00:00.000Z', '2026-12-20T15:00:00.000Z', 120, 'published'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000113', 'Platz ' || i, 'platz-0113-' || i || '@gaeste.example'
from generate_series(1, 109) as i
where not exists (select 1 from registrations where event_id = '20000000-0000-4000-8000-000000000113');

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status
) values (
  '20000000-0000-4000-8000-000000000114', '10000000-0000-4000-8000-000000000011', 'Weihnachtskonzert der Musikschule Leopoldstadt', 'Abschlusskonzert am Bildungscampus Christine Nöstlinger. Eintritt frei.', 'Bildungscampus Christine Nöstlinger, Taborstraße 120, 1020 Wien',
  'kultur', '2026-12-21T16:00:00.000Z', '2026-12-21T17:30:00.000Z', 180, 'published'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000114', 'Platz ' || i, 'platz-0114-' || i || '@gaeste.example'
from generate_series(1, 96) as i
where not exists (select 1 from registrations where event_id = '20000000-0000-4000-8000-000000000114');

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status
) values (
  '20000000-0000-4000-8000-000000000115', '10000000-0000-4000-8000-000000000011', 'Winterkonzert Wiener KinderStimmen', 'Leitung Anna Cena und Katharina Stummer. Eintritt frei.', 'Pfarrkirche Lainz, Kardinal-König-Platz 1, 1130 Wien',
  'kultur', '2026-12-21T17:00:00.000Z', '2026-12-21T18:30:00.000Z', 220, 'published'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000115', 'Platz ' || i, 'platz-0115-' || i || '@gaeste.example'
from generate_series(1, 140) as i
where not exists (select 1 from registrations where event_id = '20000000-0000-4000-8000-000000000115');

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status
) values (
  '20000000-0000-4000-8000-000000000116', '10000000-0000-4000-8000-000000000013', 'Mozarts Grätzl: Spaziergang durch sein Wien', 'Neues Format. Der Rundgang startet am Mozarthaus und geht durch die Gassen, in denen Mozart gewohnt hat.', 'Mozarthaus Vienna, Domgasse 5, 1010 Wien',
  'meetup', '2026-12-27T09:30:00.000Z', '2026-12-27T11:00:00.000Z', 18, 'published'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000116', 'Platz ' || i, 'platz-0116-' || i || '@gaeste.example'
from generate_series(1, 16) as i
where not exists (select 1 from registrations where event_id = '20000000-0000-4000-8000-000000000116');

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status
) values (
  '20000000-0000-4000-8000-000000000117', '10000000-0000-4000-8000-000000000014', 'Guided Tour in English: mumok Highlights', 'Führung auf Englisch durch die Sammlung.', 'mumok, Museumsplatz 1, 1070 Wien',
  'seminar', '2026-12-27T13:00:00.000Z', '2026-12-27T14:00:00.000Z', 20, 'published'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000117', 'Platz ' || i, 'platz-0117-' || i || '@gaeste.example'
from generate_series(1, 9) as i
where not exists (select 1 from registrations where event_id = '20000000-0000-4000-8000-000000000117');

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status
) values (
  '20000000-0000-4000-8000-000000000118', '10000000-0000-4000-8000-000000000013', 'Kammerkonzert im Mozarts Wohnhaus', 'Das Wiener Ensemble spielt im Haus, in dem Mozart gewohnt hat. Beginn 16 Uhr.', 'Mozarthaus Vienna, Domgasse 5, 1010 Wien',
  'kultur', '2026-12-28T15:00:00.000Z', '2026-12-28T16:00:00.000Z', 50, 'published'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000118', 'Platz ' || i, 'platz-0118-' || i || '@gaeste.example'
from generate_series(1, 44) as i
where not exists (select 1 from registrations where event_id = '20000000-0000-4000-8000-000000000118');

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status
) values (
  '20000000-0000-4000-8000-000000000119', '10000000-0000-4000-8000-000000000012', 'UNBREAK MY HEART', 'Performance von Julia Vandehof über die Frage, wie wir zu lieben gelernt haben und wie sich diese Geschichten weiterschreiben lassen.', 'WUK, Flieger, Währinger Straße 59, 1090 Wien',
  'kultur', '2026-12-28T18:00:00.000Z', '2026-12-28T19:30:00.000Z', 70, 'published'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000119', 'Platz ' || i, 'platz-0119-' || i || '@gaeste.example'
from generate_series(1, 38) as i
where not exists (select 1 from registrations where event_id = '20000000-0000-4000-8000-000000000119');

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status
) values (
  '20000000-0000-4000-8000-000000000120', '10000000-0000-4000-8000-000000000014', 'Meditation im Museum', 'Stille Führung, sitzen zwischen den Werken. Eine Stunde.', 'mumok, Museumsplatz 1, 1070 Wien',
  'meetup', '2026-12-28T15:00:00.000Z', '2026-12-28T16:00:00.000Z', 14, 'published'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000120', 'Platz ' || i, 'platz-0120-' || i || '@gaeste.example'
from generate_series(1, 8) as i
where not exists (select 1 from registrations where event_id = '20000000-0000-4000-8000-000000000120');

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status
) values (
  '20000000-0000-4000-8000-000000000121', '10000000-0000-4000-8000-000000000012', 'Zirkus Neujahr', 'Silvesterparty im WUK, gemeinsam mit der Reihe SHINE. Club, Performance und Zirkus, ab 23 Uhr im Foyer.', 'WUK, Foyer, Währinger Straße 59, 1090 Wien',
  'sonstiges', '2026-12-31T22:00:00.000Z', '2027-01-01T02:00:00.000Z', 400, 'published'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000121', 'Platz ' || i, 'platz-0121-' || i || '@gaeste.example'
from generate_series(1, 346) as i
where not exists (select 1 from registrations where event_id = '20000000-0000-4000-8000-000000000121');

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status
) values (
  '20000000-0000-4000-8000-000000000122', '10000000-0000-4000-8000-000000000014', 'Sonntagsatelier', 'Workshop für Familien und alle, die sich als Familie fühlen. Vormittag im Atelier.', 'mumok, Museumsplatz 1, 1070 Wien',
  'workshop', '2027-01-03T09:15:00.000Z', '2027-01-03T11:15:00.000Z', 18, 'published'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000122', 'Platz ' || i, 'platz-0122-' || i || '@gaeste.example'
from generate_series(1, 7) as i
where not exists (select 1 from registrations where event_id = '20000000-0000-4000-8000-000000000122');

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status
) values (
  '20000000-0000-4000-8000-000000000123', '10000000-0000-4000-8000-000000000013', 'Kinderworkshop: Winterzauber bei Mozart', 'Vormittagstermin am 5. Jänner. Ein zweiter Durchgang beginnt um 14 Uhr.', 'Mozarthaus Vienna, Domgasse 5, 1010 Wien',
  'workshop', '2027-01-05T09:30:00.000Z', '2027-01-05T11:00:00.000Z', 15, 'published'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000123', 'Platz ' || i, 'platz-0123-' || i || '@gaeste.example'
from generate_series(1, 10) as i
where not exists (select 1 from registrations where event_id = '20000000-0000-4000-8000-000000000123');

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status
) values (
  '20000000-0000-4000-8000-000000000124', '10000000-0000-4000-8000-000000000012', 'Johanna Heusser: LILA', 'Tanzperformance über das Scheitern: aus dem Takt geraten, den Einsatz verpassen, den Fehler vertuschen. Drei Tänzer*innen halten das Stück trotzdem am Laufen.', 'WUK, Saal, Währinger Straße 59, 1090 Wien',
  'kultur', '2027-01-07T18:30:00.000Z', '2027-01-07T20:00:00.000Z', 200, 'published'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000124', 'Platz ' || i, 'platz-0124-' || i || '@gaeste.example'
from generate_series(1, 86) as i
where not exists (select 1 from registrations where event_id = '20000000-0000-4000-8000-000000000124');

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status
) values (
  '20000000-0000-4000-8000-000000000125', '10000000-0000-4000-8000-000000000013', 'Miklós Rózsa und seine Zeit', 'Abend im Mozarthaus über den Komponisten und die Musik um ihn herum.', 'Mozarthaus Vienna, Domgasse 5, 1010 Wien',
  'seminar', '2027-01-08T18:30:00.000Z', '2027-01-08T20:30:00.000Z', 60, 'published'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000125', 'Platz ' || i, 'platz-0125-' || i || '@gaeste.example'
from generate_series(1, 27) as i
where not exists (select 1 from registrations where event_id = '20000000-0000-4000-8000-000000000125');

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status
) values (
  '20000000-0000-4000-8000-000000000126', '10000000-0000-4000-8000-000000000016', 'Studio Ghibli Konzert und Matcha', 'Sayoko Akimoto am Klavier, zwei Premium-Matcha-Latte und Azuki-Mochi sind dabei. Im Teehaus in Hietzing.', 'SHINKOKO Teehaus, Jakob-Stainer-Gasse 17, 1130 Wien',
  'kultur', '2027-01-10T10:00:00.000Z', '2027-01-10T12:00:00.000Z', 40, 'published'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000126', 'Platz ' || i, 'platz-0126-' || i || '@gaeste.example'
from generate_series(1, 36) as i
where not exists (select 1 from registrations where event_id = '20000000-0000-4000-8000-000000000126');

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status
) values (
  '20000000-0000-4000-8000-000000000127', '10000000-0000-4000-8000-000000000013', 'Wiener Klassik und Stars von Morgen', 'Konzert mit jungen Musiker*innen im Mozarthaus.', 'Mozarthaus Vienna, Domgasse 5, 1010 Wien',
  'kultur', '2027-01-10T16:00:00.000Z', '2027-01-10T17:30:00.000Z', 50, 'published'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000127', 'Platz ' || i, 'platz-0127-' || i || '@gaeste.example'
from generate_series(1, 22) as i
where not exists (select 1 from registrations where event_id = '20000000-0000-4000-8000-000000000127');

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status
) values (
  '20000000-0000-4000-8000-000000000128', '10000000-0000-4000-8000-000000000015', 'Candlelight: Queen und Abba', 'Kerzenlichtkonzert in der ALBERTINA, erster Durchgang um 16:30.', 'ALBERTINA, Albertinaplatz 1, 1010 Wien',
  'kultur', '2027-01-15T15:30:00.000Z', '2027-01-15T16:30:00.000Z', 140, 'published'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000128', 'Platz ' || i, 'platz-0128-' || i || '@gaeste.example'
from generate_series(1, 121) as i
where not exists (select 1 from registrations where event_id = '20000000-0000-4000-8000-000000000128');

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status
) values (
  '20000000-0000-4000-8000-000000000129', '10000000-0000-4000-8000-000000000011', 'Konzert der Klavierklasse Anita Pohl', 'Klassenabend in Simmering. Eintritt frei.', 'Musikschule Simmering, Gottschalkgasse 10, 1110 Wien',
  'kultur', '2027-01-18T17:00:00.000Z', '2027-01-18T18:30:00.000Z', 80, 'published'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000129', 'Platz ' || i, 'platz-0129-' || i || '@gaeste.example'
from generate_series(1, 31) as i
where not exists (select 1 from registrations where event_id = '20000000-0000-4000-8000-000000000129');

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status
) values (
  '20000000-0000-4000-8000-000000000130', '10000000-0000-4000-8000-000000000016', 'Mochi-Workshop', 'Adzuki-, Schwarzer-Sesam- und Maroni-Mochi selbst machen, mit Matcha. Höchstens 9 Personen.', 'SHINKOKO Teehaus, Jakob-Stainer-Gasse 17, 1130 Wien',
  'workshop', '2027-01-23T12:00:00.000Z', '2027-01-23T14:00:00.000Z', 9, 'published'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000130', 'Platz ' || i, 'platz-0130-' || i || '@gaeste.example'
from generate_series(1, 6) as i
where not exists (select 1 from registrations where event_id = '20000000-0000-4000-8000-000000000130');

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status
) values (
  '20000000-0000-4000-8000-000000000131', '10000000-0000-4000-8000-000000000012', 'Ariane Öchsner: WIR.WAR', 'Zeitgenössischer Zirkus, Akrobatik, Text, Gesang und Live-Musik. Sieben Künstler*innen fragen, wie ein gemeinsames Leben nach dem Zusammenbruch aussehen könnte.', 'WUK, Saal, Währinger Straße 59, 1090 Wien',
  'kultur', '2027-01-14T18:30:00.000Z', '2027-01-14T20:00:00.000Z', 200, 'published'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000131', 'Platz ' || i, 'platz-0131-' || i || '@gaeste.example'
from generate_series(1, 54) as i
where not exists (select 1 from registrations where event_id = '20000000-0000-4000-8000-000000000131');

alter table registrations enable trigger registrations_capacity;
