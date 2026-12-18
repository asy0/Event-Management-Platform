-- Extra Vienna catalog dates through February.
alter table registrations disable trigger registrations_capacity;
alter table registrations disable trigger registrations_capacity_update;

update events
set starts_at = starts_at + interval '1 day',
    ends_at = ends_at + interval '1 day'
where id::text like '20000000-0000-4000-8000-%'
  and starts_at < now()
  and starts_at >= timestamptz '2026-12-17 00:00:00+01';

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status, price_euro, info_url
) values (
  '20000000-0000-4000-8000-000000000132', '10000000-0000-4000-8000-000000000002', 'Laufrunde am Donaukanal', 'Lockere 8 km entlang des Kanals, Tempo nach Gefühl. Treffpunkt beim Schützenhaus, danach kurzer Kaffee für alle, die wollen.', 'Schützenhaus, Obere Donaustraße 26, 1020 Wien',
  'sport', '2027-01-24T08:00:00.000Z', '2027-01-24T09:30:00.000Z', 25, 'published', 0, null
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000132', 'Platz ' || i, 'platz-0132-' || i || '@gaeste.example'
from generate_series(1, 11) as g(i)
where not exists (select 1 from registrations r where r.event_id = '20000000-0000-4000-8000-000000000132' limit 1);

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status, price_euro, info_url
) values (
  '20000000-0000-4000-8000-000000000133', '10000000-0000-4000-8000-000000000001', 'Keramikabend: Schalen drehen', 'Einführung an der Scheibe, dann eigene Schale. Ton und Brand sind dabei, Schürze mitbringen. Für Einsteiger*innen.', 'Atelier Nord, Nordbahnstraße 12, 1020 Wien',
  'workshop', '2027-01-26T17:30:00.000Z', '2027-01-26T20:00:00.000Z', 10, 'published', 42, null
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000133', 'Platz ' || i, 'platz-0133-' || i || '@gaeste.example'
from generate_series(1, 7) as g(i)
where not exists (select 1 from registrations r where r.event_id = '20000000-0000-4000-8000-000000000133' limit 1);

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status, price_euro, info_url
) values (
  '20000000-0000-4000-8000-000000000134', '10000000-0000-4000-8000-000000000012', 'Poetry Slam Open Mic', 'Drei Minuten, eigene Texte, Publikum entscheidet. Anmeldung an der Abendkasse, Eintritt frei, Hut am Ausgang.', 'WUK, Projektraum, Währinger Straße 59, 1090 Wien',
  'kultur', '2027-01-27T19:00:00.000Z', '2027-01-27T21:30:00.000Z', 80, 'published', 0, 'https://www.wuk.at/'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000134', 'Platz ' || i, 'platz-0134-' || i || '@gaeste.example'
from generate_series(1, 34) as g(i)
where not exists (select 1 from registrations r where r.event_id = '20000000-0000-4000-8000-000000000134' limit 1);

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status, price_euro, info_url
) values (
  '20000000-0000-4000-8000-000000000135', '10000000-0000-4000-8000-000000000016', 'Japanische Teezeremonie', 'Matcha nach der Sencha-Schule, kurze Einführung in die Gesten. Maximal acht Plätze, Kimono nicht nötig.', 'SHINKOKO Teehaus, Jakob-Stainer-Gasse 17, 1130 Wien',
  'workshop', '2027-01-28T16:00:00.000Z', '2027-01-28T17:30:00.000Z', 8, 'published', 36, 'https://www.shinkoko.at/'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000135', 'Platz ' || i, 'platz-0135-' || i || '@gaeste.example'
from generate_series(1, 5) as g(i)
where not exists (select 1 from registrations r where r.event_id = '20000000-0000-4000-8000-000000000135' limit 1);

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status, price_euro, info_url
) values (
  '20000000-0000-4000-8000-000000000136', '10000000-0000-4000-8000-000000000002', 'Yoga im Augarten', 'Sanfte Morgenstunde auf der Wiese, Matte selbst mitbringen. Bei Regen unter dem Portikus der Alten Burse.', 'Augarten, Hauptallee, 1020 Wien',
  'sport', '2027-01-30T07:30:00.000Z', '2027-01-30T08:30:00.000Z', 20, 'published', 12, null
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000136', 'Platz ' || i, 'platz-0136-' || i || '@gaeste.example'
from generate_series(1, 9) as g(i)
where not exists (select 1 from registrations r where r.event_id = '20000000-0000-4000-8000-000000000136' limit 1);

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status, price_euro, info_url
) values (
  '20000000-0000-4000-8000-000000000137', '10000000-0000-4000-8000-000000000014', 'Vortrag: Abstraktion nach 1945', 'Kurze Führung durch die Sammlung, danach Gespräch mit der Kuratorin. Auf Deutsch, Fragen willkommen.', 'mumok, Museumsplatz 1, 1070 Wien',
  'seminar', '2027-01-31T15:00:00.000Z', '2027-01-31T16:30:00.000Z', 40, 'published', 8, 'https://www.mumok.at/'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000137', 'Platz ' || i, 'platz-0137-' || i || '@gaeste.example'
from generate_series(1, 18) as g(i)
where not exists (select 1 from registrations r where r.event_id = '20000000-0000-4000-8000-000000000137' limit 1);

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status, price_euro, info_url
) values (
  '20000000-0000-4000-8000-000000000138', '10000000-0000-4000-8000-000000000011', 'Jazzabend der Big Band', 'Schüler*innen der Musikschulen spielen Standards und Eigenes. Eintritt frei, Getränke an der Bar.', 'Musikschule Wien-West, Schweglerstraße 2, 1150 Wien',
  'kultur', '2027-02-03T18:00:00.000Z', '2027-02-03T20:00:00.000Z', 120, 'published', 0, 'https://www.wien.gv.at/kultur/musikschulen/'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000138', 'Platz ' || i, 'platz-0138-' || i || '@gaeste.example'
from generate_series(1, 44) as g(i)
where not exists (select 1 from registrations r where r.event_id = '20000000-0000-4000-8000-000000000138' limit 1);

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status, price_euro, info_url
) values (
  '20000000-0000-4000-8000-000000000139', '10000000-0000-4000-8000-000000000001', 'Design Crit: Portfolios', 'Drei kurze Präsentationen, ehrliches Feedback, kein Pitch. Bring Laptop oder Ausdrucke.', 'Café Amacord, Rechte Wienzeile 15, 1040 Wien',
  'meetup', '2027-02-04T17:30:00.000Z', '2027-02-04T19:30:00.000Z', 16, 'published', 0, null
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000139', 'Platz ' || i, 'platz-0139-' || i || '@gaeste.example'
from generate_series(1, 8) as g(i)
where not exists (select 1 from registrations r where r.event_id = '20000000-0000-4000-8000-000000000139' limit 1);

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status, price_euro, info_url
) values (
  '20000000-0000-4000-8000-000000000140', '10000000-0000-4000-8000-000000000012', 'Clubnacht: Local Electronic', 'Drei Acts aus Wien, Dancefloor im Saal. Einlass ab 21 Uhr, Ende gegen 2.', 'WUK, Saal, Währinger Straße 59, 1090 Wien',
  'kultur', '2027-02-05T20:00:00.000Z', '2027-02-06T01:00:00.000Z', 350, 'published', 18, 'https://www.wuk.at/'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000140', 'Platz ' || i, 'platz-0140-' || i || '@gaeste.example'
from generate_series(1, 210) as g(i)
where not exists (select 1 from registrations r where r.event_id = '20000000-0000-4000-8000-000000000140' limit 1);

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status, price_euro, info_url
) values (
  '20000000-0000-4000-8000-000000000141', '10000000-0000-4000-8000-000000000015', 'Familienführung: Farben und Formen', 'Für Kinder ab 6 mit Begleitung. Kurz durch die Moderne, dann Malen im Atelier nebenan.', 'ALBERTINA, Albertinaplatz 1, 1010 Wien',
  'workshop', '2027-02-06T10:00:00.000Z', '2027-02-06T11:30:00.000Z', 18, 'published', 10, 'https://www.albertina.at/'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000141', 'Platz ' || i, 'platz-0141-' || i || '@gaeste.example'
from generate_series(1, 12) as g(i)
where not exists (select 1 from registrations r where r.event_id = '20000000-0000-4000-8000-000000000141' limit 1);

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status, price_euro, info_url
) values (
  '20000000-0000-4000-8000-000000000142', '10000000-0000-4000-8000-000000000002', 'Radtour Prater Hauptallee', 'Gemütliche 20 km, Helm Pflicht. Treffpunkt beim Lusthaus, Tempo für Einsteiger*innen.', 'Lusthaus, Freudenauer Bootshafenstraße 6, 1020 Wien',
  'sport', '2027-02-07T09:00:00.000Z', '2027-02-07T11:00:00.000Z', 30, 'published', 0, null
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000142', 'Platz ' || i, 'platz-0142-' || i || '@gaeste.example'
from generate_series(1, 14) as g(i)
where not exists (select 1 from registrations r where r.event_id = '20000000-0000-4000-8000-000000000142' limit 1);

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status, price_euro, info_url
) values (
  '20000000-0000-4000-8000-000000000143', '10000000-0000-4000-8000-000000000016', 'Matcha richtig aufschlagen', 'Welche Grade es gibt, wie das Wasser sein soll, und warum der Besen zählt. Verkostung inklusive.', 'SHINKOKO Teehaus, Jakob-Stainer-Gasse 17, 1130 Wien',
  'workshop', '2027-02-08T14:00:00.000Z', '2027-02-08T15:30:00.000Z', 12, 'published', 28, 'https://www.shinkoko.at/'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000143', 'Platz ' || i, 'platz-0143-' || i || '@gaeste.example'
from generate_series(1, 6) as g(i)
where not exists (select 1 from registrations r where r.event_id = '20000000-0000-4000-8000-000000000143' limit 1);

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status, price_euro, info_url
) values (
  '20000000-0000-4000-8000-000000000144', '10000000-0000-4000-8000-000000000013', 'Kammerkonzert im Figarohaus', 'Streichquartett spielt Mozart und Haydn im historischen Salon. Begrenzte Plätze.', 'Mozarthaus Vienna, Domgasse 5, 1010 Wien',
  'kultur', '2027-02-10T18:30:00.000Z', '2027-02-10T20:00:00.000Z', 45, 'published', 26, 'https://www.mozarthausvienna.at/'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000144', 'Platz ' || i, 'platz-0144-' || i || '@gaeste.example'
from generate_series(1, 29) as g(i)
where not exists (select 1 from registrations r where r.event_id = '20000000-0000-4000-8000-000000000144' limit 1);

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status, price_euro, info_url
) values (
  '20000000-0000-4000-8000-000000000145', '10000000-0000-4000-8000-000000000014', 'Kuratorenführung auf Englisch', 'Current exhibitions in 60 minutes. Tickets include museum entry for that day.', 'mumok, Museumsplatz 1, 1070 Wien',
  'seminar', '2027-02-11T13:00:00.000Z', '2027-02-11T14:00:00.000Z', 20, 'published', 14, 'https://www.mumok.at/'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000145', 'Platz ' || i, 'platz-0145-' || i || '@gaeste.example'
from generate_series(1, 11) as g(i)
where not exists (select 1 from registrations r where r.event_id = '20000000-0000-4000-8000-000000000145' limit 1);

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status, price_euro, info_url
) values (
  '20000000-0000-4000-8000-000000000146', '10000000-0000-4000-8000-000000000012', 'Flohmarkt im Hof', 'Second Hand, Vinyl, Keramik. Standplatz melden bis drei Tage vorher, Besucher*innen gratis.', 'WUK, Innenhof, Währinger Straße 59, 1090 Wien',
  'sonstiges', '2027-02-13T10:00:00.000Z', '2027-02-13T15:00:00.000Z', 200, 'published', 0, 'https://www.wuk.at/'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000146', 'Platz ' || i, 'platz-0146-' || i || '@gaeste.example'
from generate_series(1, 67) as g(i)
where not exists (select 1 from registrations r where r.event_id = '20000000-0000-4000-8000-000000000146' limit 1);

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status, price_euro, info_url
) values (
  '20000000-0000-4000-8000-000000000147', '10000000-0000-4000-8000-000000000001', 'Buchclub: Wiener Gegenwart', 'Diesen Monat: neuer Roman aus dem Residenz Verlag. Auch ohne gelesenes Buch willkommen, Tee steht.', 'Buchhandlung Morawa Wollzeile, Wollzeile 11, 1010 Wien',
  'meetup', '2027-02-15T17:00:00.000Z', '2027-02-15T18:30:00.000Z', 14, 'published', 0, null
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000147', 'Platz ' || i, 'platz-0147-' || i || '@gaeste.example'
from generate_series(1, 9) as g(i)
where not exists (select 1 from registrations r where r.event_id = '20000000-0000-4000-8000-000000000147' limit 1);

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status, price_euro, info_url
) values (
  '20000000-0000-4000-8000-000000000148', '10000000-0000-4000-8000-000000000011', 'Offene Chorprobe', 'Mitsingen ohne Vorsingen. Noten liegen aus, Stimmlage egal. Danach kurzer Austausch.', 'Musikschule Favoriten, Neilreichgasse 111, 1100 Wien',
  'kultur', '2027-02-16T17:30:00.000Z', '2027-02-16T19:00:00.000Z', 40, 'published', 0, 'https://www.wien.gv.at/kultur/musikschulen/'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000148', 'Platz ' || i, 'platz-0148-' || i || '@gaeste.example'
from generate_series(1, 16) as g(i)
where not exists (select 1 from registrations r where r.event_id = '20000000-0000-4000-8000-000000000148' limit 1);

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status, price_euro, info_url
) values (
  '20000000-0000-4000-8000-000000000149', '10000000-0000-4000-8000-000000000012', 'Dokumentarfilm: Stadt und Strom', 'Film und Gespräch mit der Regisseurin. Bar geöffnet ab 18:30.', 'WUK, Kino, Währinger Straße 59, 1090 Wien',
  'kultur', '2027-02-17T18:30:00.000Z', '2027-02-17T20:30:00.000Z', 90, 'published', 9, 'https://www.wuk.at/'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000149', 'Platz ' || i, 'platz-0149-' || i || '@gaeste.example'
from generate_series(1, 41) as g(i)
where not exists (select 1 from registrations r where r.event_id = '20000000-0000-4000-8000-000000000149' limit 1);

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status, price_euro, info_url
) values (
  '20000000-0000-4000-8000-000000000150', '10000000-0000-4000-8000-000000000015', 'Abendführung Impressionismus', 'Kleine Gruppe nach Museumsschluss. Fokus auf Licht und Pinselstrich.', 'ALBERTINA, Albertinaplatz 1, 1010 Wien',
  'seminar', '2027-02-18T17:30:00.000Z', '2027-02-18T18:30:00.000Z', 15, 'published', 22, 'https://www.albertina.at/'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000150', 'Platz ' || i, 'platz-0150-' || i || '@gaeste.example'
from generate_series(1, 10) as g(i)
where not exists (select 1 from registrations r where r.event_id = '20000000-0000-4000-8000-000000000150' limit 1);

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status, price_euro, info_url
) values (
  '20000000-0000-4000-8000-000000000151', '10000000-0000-4000-8000-000000000001', 'Siebdruck für T-Shirts', 'Eigenes Motiv auf Stoff, Farbe und Shirt inklusive. Bitte waschbares Shirt mitbringen oder vor Ort kaufen.', 'Atelier Nord, Nordbahnstraße 12, 1020 Wien',
  'workshop', '2027-02-20T13:00:00.000Z', '2027-02-20T16:00:00.000Z', 12, 'published', 55, null
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000151', 'Platz ' || i, 'platz-0151-' || i || '@gaeste.example'
from generate_series(1, 4) as g(i)
where not exists (select 1 from registrations r where r.event_id = '20000000-0000-4000-8000-000000000151' limit 1);

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status, price_euro, info_url
) values (
  '20000000-0000-4000-8000-000000000152', '10000000-0000-4000-8000-000000000002', 'Intervalltraining Praterstern', 'Warm-up, vier Intervalle, Cool-down. Für Läufer*innen mit Grundtempo unter 6:00 min/km.', 'Praterstern, bei der Krieau-Brücke, 1020 Wien',
  'sport', '2027-02-21T08:30:00.000Z', '2027-02-21T09:30:00.000Z', 18, 'published', 0, null
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000152', 'Platz ' || i, 'platz-0152-' || i || '@gaeste.example'
from generate_series(1, 7) as g(i)
where not exists (select 1 from registrations r where r.event_id = '20000000-0000-4000-8000-000000000152' limit 1);

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status, price_euro, info_url
) values (
  '20000000-0000-4000-8000-000000000153', '10000000-0000-4000-8000-000000000014', 'Vernissage: Neue Räume', 'Eröffnung der Frühjahrsausstellung mit kurzen Statements und Musik. Getränke im Foyer.', 'mumok, Museumsplatz 1, 1070 Wien',
  'kultur', '2027-02-24T17:00:00.000Z', '2027-02-24T19:00:00.000Z', 180, 'published', 0, 'https://www.mumok.at/'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000153', 'Platz ' || i, 'platz-0153-' || i || '@gaeste.example'
from generate_series(1, 72) as g(i)
where not exists (select 1 from registrations r where r.event_id = '20000000-0000-4000-8000-000000000153' limit 1);

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status, price_euro, info_url
) values (
  '20000000-0000-4000-8000-000000000154', '10000000-0000-4000-8000-000000000012', 'Startup Pitch Night', 'Fünf Teams, je fünf Minuten, Feedback aus dem Publikum. Networking danach im Foyer.', 'WUK, Saal, Währinger Straße 59, 1090 Wien',
  'seminar', '2027-02-25T17:30:00.000Z', '2027-02-25T20:00:00.000Z', 100, 'published', 0, 'https://www.wuk.at/'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000154', 'Platz ' || i, 'platz-0154-' || i || '@gaeste.example'
from generate_series(1, 38) as g(i)
where not exists (select 1 from registrations r where r.event_id = '20000000-0000-4000-8000-000000000154' limit 1);

insert into events (
  id, organizer_id, title, description, location, category, starts_at, ends_at, capacity, status, price_euro, info_url
) values (
  '20000000-0000-4000-8000-000000000155', '10000000-0000-4000-8000-000000000016', 'Sonntagsfrühstück mit Hojicha', 'Gebäck und gerösteter Tee, kurze Erklärung der Röstung. Reservierung nötig.', 'SHINKOKO Teehaus, Jakob-Stainer-Gasse 17, 1130 Wien',
  'meetup', '2027-02-28T09:30:00.000Z', '2027-02-28T11:00:00.000Z', 16, 'published', 19, 'https://www.shinkoko.at/'
) on conflict (id) do nothing;
insert into registrations (id, event_id, guest_name, guest_email)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000155', 'Platz ' || i, 'platz-0155-' || i || '@gaeste.example'
from generate_series(1, 11) as g(i)
where not exists (select 1 from registrations r where r.event_id = '20000000-0000-4000-8000-000000000155' limit 1);

alter table registrations enable trigger registrations_capacity;
alter table registrations enable trigger registrations_capacity_update;
