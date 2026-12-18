alter table organizers
  add column bio text,
  add column website_url text,
  add constraint organizers_bio_len check (
    bio is null or char_length(bio) between 1 and 600
  ),
  add constraint organizers_website_url_len check (
    website_url is null or char_length(website_url) between 12 and 500
  ),
  add constraint organizers_website_https check (
    website_url is null or website_url ~* '^https://'
  );

update organizers set
  bio = case id
    when '10000000-0000-4000-8000-000000000011' then 'Musikschulen der Stadt Wien: Konzerte, Klassenabende und offene Hausformate.'
    when '10000000-0000-4000-8000-000000000012' then 'WUK – Kultur, Workshops und Live-Programm in Währing.'
    when '10000000-0000-4000-8000-000000000013' then 'Mozarthaus Vienna mit Konzerten und Gesprächen im historischen Haus.'
    when '10000000-0000-4000-8000-000000000001' then 'Atelier Nord – Workshops und kleine Formate in Wien.'
    else bio
  end,
  website_url = case id
    when '10000000-0000-4000-8000-000000000012' then 'https://www.wuk.at'
    when '10000000-0000-4000-8000-000000000013' then 'https://www.mozarthausvienna.at'
    else website_url
  end
where id in (
  '10000000-0000-4000-8000-000000000011',
  '10000000-0000-4000-8000-000000000012',
  '10000000-0000-4000-8000-000000000013',
  '10000000-0000-4000-8000-000000000001'
);
