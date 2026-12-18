import type { Category } from "@/domain/categories";

export const ORG = {
  maria: "10000000-0000-4000-8000-000000000001",
  jonas: "10000000-0000-4000-8000-000000000002",
  musik: "10000000-0000-4000-8000-000000000011",
  wuk: "10000000-0000-4000-8000-000000000012",
  mozart: "10000000-0000-4000-8000-000000000013",
  mumok: "10000000-0000-4000-8000-000000000014",
  albertina: "10000000-0000-4000-8000-000000000015",
  shinkoko: "10000000-0000-4000-8000-000000000016",
} as const;

export type ViennaEvent = {
  id: string;
  organizerId: string;
  title: string;
  description: string;
  location: string;
  category: Category;
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  hours: number;
  capacity: number;
  taken: number;
  cover: string;
  priceEuro: number;
  infoUrl: string | null;
};

const SITE = {
  musik: "https://www.wien.gv.at/kultur/musikschulen/",
  wuk: "https://www.wuk.at/",
  mozart: "https://www.mozarthausvienna.at/",
  mumok: "https://www.mumok.at/",
  albertina: "https://www.albertina.at/",
  shinkoko: "https://www.shinkoko.at/",
} as const;

function siteFor(organizerId: string): string | null {
  if (organizerId === ORG.musik) return SITE.musik;
  if (organizerId === ORG.wuk) return SITE.wuk;
  if (organizerId === ORG.mozart) return SITE.mozart;
  if (organizerId === ORG.mumok) return SITE.mumok;
  if (organizerId === ORG.albertina) return SITE.albertina;
  if (organizerId === ORG.shinkoko) return SITE.shinkoko;
  return null;
}

function event(
  n: number,
  data: Omit<ViennaEvent, "id" | "priceEuro" | "infoUrl"> & {
    priceEuro?: number;
    infoUrl?: string | null;
  },
): ViennaEvent {
  const { priceEuro, infoUrl, ...rest } = data;
  return {
    id: `20000000-0000-4000-8000-${String(n).padStart(12, "0")}`,
    ...rest,
    priceEuro: priceEuro ?? 0,
    infoUrl: infoUrl !== undefined ? infoUrl : siteFor(rest.organizerId),
  };
}

export const VIENNA_EVENTS: ViennaEvent[] = [
  event(101, {
    organizerId: ORG.musik,
    title: "Weihnachtskonzert Wiener KinderStimmen",
    description:
      "Wiener KinderStimmen 2 und der Wiener ABChor singen in der Bischoffgasse. Leitung Andrea Kreuziger und Eva Prosek. Eintritt frei.",
    location: "Festsaal Bischoffgasse 10, 1120 Wien",
    category: "kultur",
    year: 2026, month: 12, day: 18, hour: 17, minute: 30, hours: 1.5,
    capacity: 90, taken: 64, cover: "/covers/chorus.jpg",
  }),
  event(102, {
    organizerId: ORG.musik,
    title: "Klassenabend Violoncello Alison Frilingos",
    description: "Schüler*innen der Violoncelloklasse spielen am Abend in Hernals. Eintritt frei.",
    location: "Musikschule Hernals, Kalvarienberggasse 33, 1170 Wien",
    category: "kultur",
    year: 2026, month: 12, day: 18, hour: 18, minute: 0, hours: 1.5,
    capacity: 40, taken: 22, cover: "/covers/strings.jpg",
  }),
  event(103, {
    organizerId: ORG.wuk,
    title: "Hidden Gemz",
    description:
      "Die Wiener Band spielt Hip-Hop, R&B, Funk und Alternative Rock live: Drums, Gitarre, Bass und Keys. FM4 nennt sie die beste Hip-Hop-Band des Landes, der kaum jemand die Herkunft glaubt.",
    location: "WUK, Saal, Währinger Straße 59, 1090 Wien",
    category: "kultur",
    year: 2026, month: 12, day: 18, hour: 20, minute: 0, hours: 2.5,
    capacity: 280, taken: 251, cover: "/covers/band.jpg",
    priceEuro: 22,
  }),
  event(104, {
    organizerId: ORG.albertina,
    title: "Lesung & Gespräch mit Samra Kljajic",
    description: "Femme Fatale. Lesung und Gespräch in der ALBERTINA.",
    location: "ALBERTINA, Albertinaplatz 1, 1010 Wien",
    category: "kultur",
    year: 2026, month: 12, day: 18, hour: 18, minute: 0, hours: 1,
    capacity: 80, taken: 47, cover: "/covers/reading.jpg",
  }),
  event(105, {
    organizerId: ORG.albertina,
    title: "Drawing Friday: Komposition",
    description:
      "Zeichenabend zu Monet bis Chagall. Die ALBERTINA führt den Termin als ausgebucht. Material bitte selbst mitbringen.",
    location: "ALBERTINA, Albertinaplatz 1, 1010 Wien",
    category: "workshop",
    year: 2026, month: 12, day: 18, hour: 18, minute: 30, hours: 2,
    capacity: 16, taken: 16, cover: "/covers/brush.jpg",
    priceEuro: 14,
  }),
  event(106, {
    organizerId: ORG.musik,
    title: "Kunterbunt-Konzert 2",
    description: "Gemischtes Konzert der Musikschule Donaustadt. Eintritt frei.",
    location: "Musikschule Donaustadt, Schüttaustraße 2, 1220 Wien",
    category: "kultur",
    year: 2026, month: 12, day: 18, hour: 18, minute: 30, hours: 1.5,
    capacity: 140, taken: 88, cover: "/covers/color.jpg",
  }),
  event(107, {
    organizerId: ORG.musik,
    title: "Klassenabend Cembalo",
    description: "Susanne Abed-Navandi stellt die Klasse im Studio in Hernals vor. Eintritt frei.",
    location: "Musikschule Hernals, Kalvarienberggasse 33, 1170 Wien",
    category: "kultur",
    year: 2026, month: 12, day: 18, hour: 18, minute: 30, hours: 1.5,
    capacity: 30, taken: 19, cover: "/covers/keys.jpg",
  }),
  event(108, {
    organizerId: ORG.mozart,
    title: "Buchpräsentation Heinz Janisch",
    description: "Heinz Janisch stellt im Mozarthaus Vienna ein Buch vor.",
    location: "Mozarthaus Vienna, Domgasse 5, 1010 Wien",
    category: "kultur",
    year: 2026, month: 12, day: 19, hour: 15, minute: 0, hours: 1.5,
    capacity: 70, taken: 41, cover: "/covers/books.jpg",
  }),
  event(109, {
    organizerId: ORG.albertina,
    title: "Advent in der ALBERTINA: Last-Minute-Geschenke",
    description: "Familienworkshop am Samstagnachmittag. Drei Stunden, für Kinder und Erwachsene gemeinsam.",
    location: "ALBERTINA, Albertinaplatz 1, 1010 Wien",
    category: "workshop",
    year: 2026, month: 12, day: 19, hour: 15, minute: 30, hours: 2.5,
    capacity: 20, taken: 17, cover: "/covers/gifts.jpg",
  }),
  event(110, {
    organizerId: ORG.mumok,
    title: "Geschenkpapier gestalten",
    description: "Workshop für Familien im mumok. Zwei Durchgänge, dieser ist der am Vormittag.",
    location: "mumok, Museumsplatz 1, 1070 Wien",
    category: "workshop",
    year: 2026, month: 12, day: 20, hour: 10, minute: 15, hours: 1.5,
    capacity: 16, taken: 11, cover: "/covers/hands.jpg",
    priceEuro: 14,
  }),
  event(111, {
    organizerId: ORG.mumok,
    title: "Ausstellungsrundgang Terminal Piece",
    description: "Führung durch die Ausstellung Terminal Piece.",
    location: "mumok, Museumsplatz 1, 1070 Wien",
    category: "seminar",
    year: 2026, month: 12, day: 20, hour: 14, minute: 0, hours: 1,
    capacity: 25, taken: 18, cover: "/covers/mural.jpg",
  }),
  event(112, {
    organizerId: ORG.mozart,
    title: "Kinderworkshop: Weihnachten bei Mozart",
    description: "Workshop für Kinder im Wohnhaus in der Domgasse.",
    location: "Mozarthaus Vienna, Domgasse 5, 1010 Wien",
    category: "workshop",
    year: 2026, month: 12, day: 20, hour: 14, minute: 30, hours: 1.5,
    capacity: 15, taken: 13, cover: "/covers/craft.jpg",
    priceEuro: 14,
  }),
  event(113, {
    organizerId: ORG.mumok,
    title: "Konzert des mumok Frauenchors",
    description: "Der Frauenchor des mumok singt zum Jahresausklang im Museum.",
    location: "mumok, Museumsplatz 1, 1070 Wien",
    category: "kultur",
    year: 2026, month: 12, day: 20, hour: 15, minute: 0, hours: 1,
    capacity: 120, taken: 109, cover: "/covers/lights.jpg",
  }),
  event(114, {
    organizerId: ORG.musik,
    title: "Weihnachtskonzert der Musikschule Leopoldstadt",
    description: "Abschlusskonzert am Bildungscampus Christine Nöstlinger. Eintritt frei.",
    location: "Bildungscampus Christine Nöstlinger, Taborstraße 120, 1020 Wien",
    category: "kultur",
    year: 2026, month: 12, day: 21, hour: 17, minute: 0, hours: 1.5,
    capacity: 180, taken: 96, cover: "/covers/hall.jpg",
  }),
  event(115, {
    organizerId: ORG.musik,
    title: "Winterkonzert Wiener KinderStimmen",
    description: "Leitung Anna Cena und Katharina Stummer. Eintritt frei.",
    location: "Pfarrkirche Lainz, Kardinal-König-Platz 1, 1130 Wien",
    category: "kultur",
    year: 2026, month: 12, day: 21, hour: 18, minute: 0, hours: 1.5,
    capacity: 220, taken: 140, cover: "/covers/warm.jpg",
  }),
  event(116, {
    organizerId: ORG.mozart,
    title: "Mozarts Grätzl: Spaziergang durch sein Wien",
    description: "Neues Format. Der Rundgang startet am Mozarthaus und geht durch die Gassen, in denen Mozart gewohnt hat.",
    location: "Mozarthaus Vienna, Domgasse 5, 1010 Wien",
    category: "meetup",
    year: 2026, month: 12, day: 27, hour: 10, minute: 30, hours: 1.5,
    capacity: 18, taken: 16, cover: "/covers/street.jpg",
  }),
  event(117, {
    organizerId: ORG.mumok,
    title: "Guided Tour in English: mumok Highlights",
    description: "Führung auf Englisch durch die Sammlung.",
    location: "mumok, Museumsplatz 1, 1070 Wien",
    category: "seminar",
    year: 2026, month: 12, day: 27, hour: 14, minute: 0, hours: 1,
    capacity: 20, taken: 9, cover: "/covers/gallery.jpg",
    priceEuro: 14,
  }),
  event(118, {
    organizerId: ORG.mozart,
    title: "Kammerkonzert im Mozarts Wohnhaus",
    description: "Das Wiener Ensemble spielt im Haus, in dem Mozart gewohnt hat. Beginn 16 Uhr.",
    location: "Mozarthaus Vienna, Domgasse 5, 1010 Wien",
    category: "kultur",
    year: 2026, month: 12, day: 28, hour: 16, minute: 0, hours: 1,
    capacity: 50, taken: 44, cover: "/covers/orchestra.jpg",
    priceEuro: 22,
  }),
  event(119, {
    organizerId: ORG.wuk,
    title: "UNBREAK MY HEART",
    description:
      "Performance von Julia Vandehof über die Frage, wie wir zu lieben gelernt haben und wie sich diese Geschichten weiterschreiben lassen.",
    location: "WUK, Flieger, Währinger Straße 59, 1090 Wien",
    category: "kultur",
    year: 2026, month: 12, day: 28, hour: 19, minute: 0, hours: 1.5,
    capacity: 70, taken: 38, cover: "/covers/duet.jpg",
  }),
  event(120, {
    organizerId: ORG.mumok,
    title: "Meditation im Museum",
    description: "Stille Führung, sitzen zwischen den Werken. Eine Stunde.",
    location: "mumok, Museumsplatz 1, 1070 Wien",
    category: "meetup",
    year: 2026, month: 12, day: 28, hour: 16, minute: 0, hours: 1,
    capacity: 14, taken: 8, cover: "/covers/still.jpg",
  }),
  event(121, {
    organizerId: ORG.wuk,
    title: "Zirkus Neujahr",
    description:
      "Silvesterparty im WUK, gemeinsam mit der Reihe SHINE. Club, Performance und Zirkus, ab 23 Uhr im Foyer.",
    location: "WUK, Foyer, Währinger Straße 59, 1090 Wien",
    category: "sonstiges",
    year: 2026, month: 12, day: 31, hour: 23, minute: 0, hours: 4,
    capacity: 400, taken: 346, cover: "/covers/nye.jpg",
    priceEuro: 22,
  }),
  event(122, {
    organizerId: ORG.mumok,
    title: "Sonntagsatelier",
    description: "Workshop für Familien und alle, die sich als Familie fühlen. Vormittag im Atelier.",
    location: "mumok, Museumsplatz 1, 1070 Wien",
    category: "workshop",
    year: 2027, month: 1, day: 3, hour: 10, minute: 15, hours: 2,
    capacity: 18, taken: 7, cover: "/covers/atelier.jpg",
    priceEuro: 14,
  }),
  event(123, {
    organizerId: ORG.mozart,
    title: "Kinderworkshop: Winterzauber bei Mozart",
    description: "Vormittagstermin am 5. Jänner. Ein zweiter Durchgang beginnt um 14 Uhr.",
    location: "Mozarthaus Vienna, Domgasse 5, 1010 Wien",
    category: "workshop",
    year: 2027, month: 1, day: 5, hour: 10, minute: 30, hours: 1.5,
    capacity: 15, taken: 10, cover: "/covers/kids.jpg",
  }),
  event(124, {
    organizerId: ORG.wuk,
    title: "Johanna Heusser: LILA",
    description:
      "Tanzperformance über das Scheitern: aus dem Takt geraten, den Einsatz verpassen, den Fehler vertuschen. Drei Tänzer*innen halten das Stück trotzdem am Laufen.",
    location: "WUK, Saal, Währinger Straße 59, 1090 Wien",
    category: "kultur",
    year: 2027, month: 1, day: 7, hour: 19, minute: 30, hours: 1.5,
    capacity: 200, taken: 86, cover: "/covers/dancers.jpg",
    priceEuro: 22,
  }),
  event(125, {
    organizerId: ORG.mozart,
    title: "Miklós Rózsa und seine Zeit",
    description: "Abend im Mozarthaus über den Komponisten und die Musik um ihn herum.",
    location: "Mozarthaus Vienna, Domgasse 5, 1010 Wien",
    category: "seminar",
    year: 2027, month: 1, day: 8, hour: 19, minute: 30, hours: 2,
    capacity: 60, taken: 27, cover: "/covers/score.jpg",
    priceEuro: 22,
  }),
  event(126, {
    organizerId: ORG.shinkoko,
    title: "Studio Ghibli Konzert und Matcha",
    description:
      "Sayoko Akimoto am Klavier, zwei Premium-Matcha-Latte und Azuki-Mochi sind dabei. Im Teehaus in Hietzing.",
    location: "SHINKOKO Teehaus, Jakob-Stainer-Gasse 17, 1130 Wien",
    category: "kultur",
    year: 2027, month: 1, day: 10, hour: 11, minute: 0, hours: 2,
    capacity: 40, taken: 36, cover: "/covers/teacup.jpg",
    priceEuro: 38,
  }),
  event(127, {
    organizerId: ORG.mozart,
    title: "Wiener Klassik und Stars von Morgen",
    description: "Konzert mit jungen Musiker*innen im Mozarthaus.",
    location: "Mozarthaus Vienna, Domgasse 5, 1010 Wien",
    category: "kultur",
    year: 2027, month: 1, day: 10, hour: 17, minute: 0, hours: 1.5,
    capacity: 50, taken: 22, cover: "/covers/guitar.jpg",
    priceEuro: 22,
  }),
  event(128, {
    organizerId: ORG.albertina,
    title: "Candlelight: Queen und Abba",
    description: "Kerzenlichtkonzert in der ALBERTINA, erster Durchgang um 16:30.",
    location: "ALBERTINA, Albertinaplatz 1, 1010 Wien",
    category: "kultur",
    year: 2027, month: 1, day: 15, hour: 16, minute: 30, hours: 1,
    capacity: 140, taken: 121, cover: "/covers/candles.jpg",
    priceEuro: 38,
  }),
  event(129, {
    organizerId: ORG.musik,
    title: "Konzert der Klavierklasse Anita Pohl",
    description: "Klassenabend in Simmering. Eintritt frei.",
    location: "Musikschule Simmering, Gottschalkgasse 10, 1110 Wien",
    category: "kultur",
    year: 2027, month: 1, day: 18, hour: 18, minute: 0, hours: 1.5,
    capacity: 80, taken: 31, cover: "/covers/grand.jpg",
  }),
  event(130, {
    organizerId: ORG.shinkoko,
    title: "Mochi-Workshop",
    description:
      "Im SHINKOKO Teehaus in Hietzing knetest du drei Sorten Mochi: Adzuki, schwarzer Sesam und Maroni. Dazu gibt es Matcha. Der Kurs dauert zwei Stunden, Platz für höchstens neun Personen. Material und Tee sind im Preis enthalten.",
    location: "SHINKOKO Teehaus, Jakob-Stainer-Gasse 17, 1130 Wien",
    category: "workshop",
    year: 2027, month: 1, day: 23, hour: 13, minute: 0, hours: 2,
    capacity: 9, taken: 6, cover: "/covers/kitchen.jpg",
    priceEuro: 48,
  }),
  event(131, {
    organizerId: ORG.wuk,
    title: "Ariane Öchsner: WIR.WAR",
    description:
      "Zeitgenössischer Zirkus, Akrobatik, Text, Gesang und Live-Musik. Sieben Künstler*innen fragen, wie ein gemeinsames Leben nach dem Zusammenbruch aussehen könnte.",
    location: "WUK, Saal, Währinger Straße 59, 1090 Wien",
    category: "kultur",
    year: 2027, month: 1, day: 14, hour: 19, minute: 30, hours: 1.5,
    capacity: 200, taken: 54, cover: "/covers/leap.jpg",
    priceEuro: 22,
  }),
  event(132, {
    organizerId: ORG.jonas,
    title: "Laufrunde am Donaukanal",
    description:
      "Lockere 8 km entlang des Kanals, Tempo nach Gefühl. Treffpunkt beim Schützenhaus, danach kurzer Kaffee für alle, die wollen.",
    location: "Schützenhaus, Obere Donaustraße 26, 1020 Wien",
    category: "sport",
    year: 2027, month: 1, day: 24, hour: 9, minute: 0, hours: 1.5,
    capacity: 25, taken: 11, cover: "/covers/runners.jpg",
  }),
  event(133, {
    organizerId: ORG.maria,
    title: "Keramikabend: Schalen drehen",
    description:
      "Einführung an der Scheibe, dann eigene Schale. Ton und Brand sind dabei, Schürze mitbringen. Für Einsteiger*innen.",
    location: "Atelier Nord, Nordbahnstraße 12, 1020 Wien",
    category: "workshop",
    year: 2027, month: 1, day: 26, hour: 18, minute: 30, hours: 2.5,
    capacity: 10, taken: 7, cover: "/covers/wheel.jpg",
    priceEuro: 42,
  }),
  event(134, {
    organizerId: ORG.wuk,
    title: "Poetry Slam Open Mic",
    description:
      "Drei Minuten, eigene Texte, Publikum entscheidet. Anmeldung an der Abendkasse, Eintritt frei, Hut am Ausgang.",
    location: "WUK, Projektraum, Währinger Straße 59, 1090 Wien",
    category: "kultur",
    year: 2027, month: 1, day: 27, hour: 20, minute: 0, hours: 2.5,
    capacity: 80, taken: 34, cover: "/covers/mic.jpg",
  }),
  event(135, {
    organizerId: ORG.shinkoko,
    title: "Japanische Teezeremonie",
    description:
      "Matcha nach der Sencha-Schule, kurze Einführung in die Gesten. Maximal acht Plätze, Kimono nicht nötig.",
    location: "SHINKOKO Teehaus, Jakob-Stainer-Gasse 17, 1130 Wien",
    category: "workshop",
    year: 2027, month: 1, day: 28, hour: 17, minute: 0, hours: 1.5,
    capacity: 8, taken: 5, cover: "/covers/tea.jpg",
    priceEuro: 36,
  }),
  event(136, {
    organizerId: ORG.jonas,
    title: "Yoga im Augarten",
    description:
      "Sanfte Morgenstunde auf der Wiese, Matte selbst mitbringen. Bei Regen unter dem Portikus der Alten Burse.",
    location: "Augarten, Hauptallee, 1020 Wien",
    category: "sport",
    year: 2027, month: 1, day: 30, hour: 8, minute: 30, hours: 1,
    capacity: 20, taken: 9, cover: "/covers/trail.jpg",
    priceEuro: 12,
  }),
  event(137, {
    organizerId: ORG.mumok,
    title: "Vortrag: Abstraktion nach 1945",
    description:
      "Kurze Führung durch die Sammlung, danach Gespräch mit der Kuratorin. Auf Deutsch, Fragen willkommen.",
    location: "mumok, Museumsplatz 1, 1070 Wien",
    category: "seminar",
    year: 2027, month: 1, day: 31, hour: 16, minute: 0, hours: 1.5,
    capacity: 40, taken: 18, cover: "/covers/museum.jpg",
    priceEuro: 8,
  }),
  event(138, {
    organizerId: ORG.musik,
    title: "Jazzabend der Big Band",
    description:
      "Schüler*innen der Musikschulen spielen Standards und Eigenes. Eintritt frei, Getränke an der Bar.",
    location: "Musikschule Wien-West, Schweglerstraße 2, 1150 Wien",
    category: "kultur",
    year: 2027, month: 2, day: 3, hour: 19, minute: 0, hours: 2,
    capacity: 120, taken: 44, cover: "/covers/concert.jpg",
  }),
  event(139, {
    organizerId: ORG.maria,
    title: "Design Crit: Portfolios",
    description:
      "Drei kurze Präsentationen, ehrliches Feedback, kein Pitch. Bring Laptop oder Ausdrucke.",
    location: "Café Amacord, Rechte Wienzeile 15, 1040 Wien",
    category: "meetup",
    year: 2027, month: 2, day: 4, hour: 18, minute: 30, hours: 2,
    capacity: 16, taken: 8, cover: "/covers/cafe.jpg",
  }),
  event(140, {
    organizerId: ORG.wuk,
    title: "Clubnacht: Local Electronic",
    description:
      "Drei Acts aus Wien, Dancefloor im Saal. Einlass ab 21 Uhr, Ende gegen 2.",
    location: "WUK, Saal, Währinger Straße 59, 1090 Wien",
    category: "kultur",
    year: 2027, month: 2, day: 5, hour: 21, minute: 0, hours: 5,
    capacity: 350, taken: 210, cover: "/covers/party.jpg",
    priceEuro: 18,
  }),
  event(141, {
    organizerId: ORG.albertina,
    title: "Familienführung: Farben und Formen",
    description:
      "Für Kinder ab 6 mit Begleitung. Kurz durch die Moderne, dann Malen im Atelier nebenan.",
    location: "ALBERTINA, Albertinaplatz 1, 1010 Wien",
    category: "workshop",
    year: 2027, month: 2, day: 6, hour: 11, minute: 0, hours: 1.5,
    capacity: 18, taken: 12, cover: "/covers/paint.jpg",
    priceEuro: 10,
  }),
  event(142, {
    organizerId: ORG.jonas,
    title: "Radtour Prater Hauptallee",
    description:
      "Gemütliche 20 km, Helm Pflicht. Treffpunkt beim Lusthaus, Tempo für Einsteiger*innen.",
    location: "Lusthaus, Freudenauer Bootshafenstraße 6, 1020 Wien",
    category: "sport",
    year: 2027, month: 2, day: 7, hour: 10, minute: 0, hours: 2,
    capacity: 30, taken: 14, cover: "/covers/trail.jpg",
  }),
  event(143, {
    organizerId: ORG.shinkoko,
    title: "Matcha richtig aufschlagen",
    description:
      "Welche Grade es gibt, wie das Wasser sein soll, und warum der Besen zählt. Verkostung inklusive.",
    location: "SHINKOKO Teehaus, Jakob-Stainer-Gasse 17, 1130 Wien",
    category: "workshop",
    year: 2027, month: 2, day: 8, hour: 15, minute: 0, hours: 1.5,
    capacity: 12, taken: 6, cover: "/covers/cups.jpg",
    priceEuro: 28,
  }),
  event(144, {
    organizerId: ORG.mozart,
    title: "Kammerkonzert im Figarohaus",
    description:
      "Streichquartett spielt Mozart und Haydn im historischen Salon. Begrenzte Plätze.",
    location: "Mozarthaus Vienna, Domgasse 5, 1010 Wien",
    category: "kultur",
    year: 2027, month: 2, day: 10, hour: 19, minute: 30, hours: 1.5,
    capacity: 45, taken: 29, cover: "/covers/choir.jpg",
    priceEuro: 26,
  }),
  event(145, {
    organizerId: ORG.mumok,
    title: "Kuratorenführung auf Englisch",
    description:
      "Current exhibitions in 60 minutes. Tickets include museum entry for that day.",
    location: "mumok, Museumsplatz 1, 1070 Wien",
    category: "seminar",
    year: 2027, month: 2, day: 11, hour: 14, minute: 0, hours: 1,
    capacity: 20, taken: 11, cover: "/covers/group.jpg",
    priceEuro: 14,
  }),
  event(146, {
    organizerId: ORG.wuk,
    title: "Flohmarkt im Hof",
    description:
      "Second Hand, Vinyl, Keramik. Standplatz melden bis drei Tage vorher, Besucher*innen gratis.",
    location: "WUK, Innenhof, Währinger Straße 59, 1090 Wien",
    category: "sonstiges",
    year: 2027, month: 2, day: 13, hour: 11, minute: 0, hours: 5,
    capacity: 200, taken: 67, cover: "/covers/street.jpg",
  }),
  event(147, {
    organizerId: ORG.maria,
    title: "Buchclub: Wiener Gegenwart",
    description:
      "Diesen Monat: neuer Roman aus dem Residenz Verlag. Auch ohne gelesenes Buch willkommen, Tee steht.",
    location: "Buchhandlung Morawa Wollzeile, Wollzeile 11, 1010 Wien",
    category: "meetup",
    year: 2027, month: 2, day: 15, hour: 18, minute: 0, hours: 1.5,
    capacity: 14, taken: 9, cover: "/covers/shelves.jpg",
  }),
  event(148, {
    organizerId: ORG.musik,
    title: "Offene Chorprobe",
    description:
      "Mitsingen ohne Vorsingen. Noten liegen aus, Stimmlage egal. Danach kurzer Austausch.",
    location: "Musikschule Favoriten, Neilreichgasse 111, 1100 Wien",
    category: "kultur",
    year: 2027, month: 2, day: 16, hour: 18, minute: 30, hours: 1.5,
    capacity: 40, taken: 16, cover: "/covers/choir.jpg",
  }),
  event(149, {
    organizerId: ORG.wuk,
    title: "Dokumentarfilm: Stadt und Strom",
    description:
      "Film und Gespräch mit der Regisseurin. Bar geöffnet ab 18:30.",
    location: "WUK, Kino, Währinger Straße 59, 1090 Wien",
    category: "kultur",
    year: 2027, month: 2, day: 17, hour: 19, minute: 30, hours: 2,
    capacity: 90, taken: 41, cover: "/covers/room.jpg",
    priceEuro: 9,
  }),
  event(150, {
    organizerId: ORG.albertina,
    title: "Abendführung Impressionismus",
    description:
      "Kleine Gruppe nach Museumsschluss. Fokus auf Licht und Pinselstrich.",
    location: "ALBERTINA, Albertinaplatz 1, 1010 Wien",
    category: "seminar",
    year: 2027, month: 2, day: 18, hour: 18, minute: 30, hours: 1,
    capacity: 15, taken: 10, cover: "/covers/gallery.jpg",
    priceEuro: 22,
  }),
  event(151, {
    organizerId: ORG.maria,
    title: "Siebdruck für T-Shirts",
    description:
      "Eigenes Motiv auf Stoff, Farbe und Shirt inklusive. Bitte waschbares Shirt mitbringen oder vor Ort kaufen.",
    location: "Atelier Nord, Nordbahnstraße 12, 1020 Wien",
    category: "workshop",
    year: 2027, month: 2, day: 20, hour: 14, minute: 0, hours: 3,
    capacity: 12, taken: 4, cover: "/covers/paint.jpg",
    priceEuro: 55,
  }),
  event(152, {
    organizerId: ORG.jonas,
    title: "Intervalltraining Praterstern",
    description:
      "Warm-up, vier Intervalle, Cool-down. Für Läufer*innen mit Grundtempo unter 6:00 min/km.",
    location: "Praterstern, bei der Krieau-Brücke, 1020 Wien",
    category: "sport",
    year: 2027, month: 2, day: 21, hour: 9, minute: 30, hours: 1,
    capacity: 18, taken: 7, cover: "/covers/runners.jpg",
  }),
  event(153, {
    organizerId: ORG.mumok,
    title: "Vernissage: Neue Räume",
    description:
      "Eröffnung der Frühjahrsausstellung mit kurzen Statements und Musik. Getränke im Foyer.",
    location: "mumok, Museumsplatz 1, 1070 Wien",
    category: "kultur",
    year: 2027, month: 2, day: 24, hour: 18, minute: 0, hours: 2,
    capacity: 180, taken: 72, cover: "/covers/museum.jpg",
  }),
  event(154, {
    organizerId: ORG.wuk,
    title: "Startup Pitch Night",
    description:
      "Fünf Teams, je fünf Minuten, Feedback aus dem Publikum. Networking danach im Foyer.",
    location: "WUK, Saal, Währinger Straße 59, 1090 Wien",
    category: "seminar",
    year: 2027, month: 2, day: 25, hour: 18, minute: 30, hours: 2.5,
    capacity: 100, taken: 38, cover: "/covers/seminar.jpg",
  }),
  event(155, {
    organizerId: ORG.shinkoko,
    title: "Sonntagsfrühstück mit Hojicha",
    description:
      "Gebäck und gerösteter Tee, kurze Erklärung der Röstung. Reservierung nötig.",
    location: "SHINKOKO Teehaus, Jakob-Stainer-Gasse 17, 1130 Wien",
    category: "meetup",
    year: 2027, month: 2, day: 28, hour: 10, minute: 30, hours: 1.5,
    capacity: 16, taken: 11, cover: "/covers/teacup.jpg",
    priceEuro: 19,
  }),
];

export const COVER_BY_EVENT: Record<string, string> = Object.fromEntries(
  VIENNA_EVENTS.map((item) => [item.id, item.cover]),
);
