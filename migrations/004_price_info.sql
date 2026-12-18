alter table events
  add column price_euro integer not null default 0
    constraint events_price_euro_range check (price_euro >= 0 and price_euro <= 100000);

alter table events
  add column info_url text null
    constraint events_info_url_shape check (
      info_url is null
      or (
        char_length(info_url) between 12 and 500
        and info_url ~ '^https://'
      )
    );

update events e
set info_url = case o.name
  when 'ALBERTINA' then 'https://www.albertina.at/'
  when 'mumok' then 'https://www.mumok.at/'
  when 'WUK' then 'https://www.wuk.at/'
  when 'SHINKOKO' then 'https://www.shinkoko.at/'
  when 'Musikschulen der Stadt Wien' then 'https://www.wien.gv.at/kultur/musikschulen/'
  when 'Mozarthaus Vienna' then 'https://www.mozarthausvienna.at/'
  else e.info_url
end
from organizers o
where o.id = e.organizer_id
  and e.id::text like '20000000-0000-4000-8000-%';

update events set price_euro = 0 where id::text like '20000000-0000-4000-8000-%';

update events set price_euro = 22 where id in (
  '20000000-0000-4000-8000-000000000103',
  '20000000-0000-4000-8000-000000000118',
  '20000000-0000-4000-8000-000000000121',
  '20000000-0000-4000-8000-000000000124',
  '20000000-0000-4000-8000-000000000125',
  '20000000-0000-4000-8000-000000000127',
  '20000000-0000-4000-8000-000000000131'
);

update events set price_euro = 38 where id in (
  '20000000-0000-4000-8000-000000000126',
  '20000000-0000-4000-8000-000000000128'
);

update events set price_euro = 14 where id in (
  '20000000-0000-4000-8000-000000000105',
  '20000000-0000-4000-8000-000000000110',
  '20000000-0000-4000-8000-000000000112',
  '20000000-0000-4000-8000-000000000117',
  '20000000-0000-4000-8000-000000000122'
);

update events
set
  price_euro = 48,
  description = $desc$Im SHINKOKO Teehaus in Hietzing knetest du drei Sorten Mochi: Adzuki, schwarzer Sesam und Maroni. Dazu gibt es Matcha. Der Kurs dauert zwei Stunden, Platz für höchstens neun Personen. Material und Tee sind im Preis enthalten.$desc$
where id = '20000000-0000-4000-8000-000000000130';
