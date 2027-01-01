/* Inhalte der App. Aufbau pro Thema:
   w  = Wörter        [finnisch, deutsch]
   s  = Sätze         [finnisch, deutsch]
   d  = Dialog        l: [wer, finnisch, deutsch]   wer: 'p' = Gesprächspartner, 'j' = Johanna
   st = Hörgeschichte l: [finnisch, deutsch]        q: [Frage, [richtig, falsch, falsch], Zeile mit der Antwort]
   Die finnischen Texte sind zugleich die IDs für den gespeicherten Fortschritt: bestehende Einträge nicht umschreiben, neue einfach anhängen. */
window.UNITS = [
{
  id: 'u1', fi: 'Tervehdykset', de: 'Begrüßen & Kennenlernen',
  w: [
    ['hei', 'hallo'], ['moi', 'hi (locker)'], ['huomenta', 'guten Morgen'], ['päivää', 'guten Tag'],
    ['iltaa', 'guten Abend'], ['hyvää yötä', 'gute Nacht'], ['kiitos', 'danke'], ['ole hyvä', 'bitte schön'],
    ['anteeksi', 'Entschuldigung'], ['kyllä', 'ja (neutral)'], ['joo', 'ja (locker)'], ['ei', 'nein'],
    ['näkemiin', 'auf Wiedersehen'], ['moikka', 'tschüss'], ['nimi', 'Name'], ['minä', 'ich'],
    ['sinä', 'du'], ['hän', 'er / sie'], ['mitä kuuluu?', 'wie geht’s?'], ['hauska tutustua', 'freut mich'],
    ['tervetuloa', 'willkommen']
  ],
  s: [
    ['Hei, minä olen Johanna.', 'Hallo, ich bin Johanna.'],
    ['Mikä sinun nimesi on?', 'Wie heißt du?'],
    ['Mitä kuuluu?', 'Wie geht’s?'],
    ['Hyvää, kiitos. Entä sinulle?', 'Gut, danke. Und dir?'],
    ['Hauska tutustua!', 'Freut mich!'],
    ['Nähdään huomenna!', 'Bis morgen!'],
    ['Nähdään myöhemmin!', 'Bis später!']
  ],
  d: { de: 'Du triffst Aino in der Küche deines Wohnheims.', l: [
    ['p', 'Moi! Oletko sinä uusi täällä?', 'Hi! Bist du neu hier?'],
    ['j', 'Moi! Joo, olen uusi.', 'Hi! Ja, ich bin neu.'],
    ['p', 'Minä olen Aino. Mikä sinun nimesi on?', 'Ich bin Aino. Wie heißt du?'],
    ['j', 'Minä olen Johanna. Hauska tutustua!', 'Ich bin Johanna. Freut mich!'],
    ['p', 'Samoin! Mitä kuuluu?', 'Gleichfalls! Wie geht’s?'],
    ['j', 'Hyvää, kiitos. Entä sinulle?', 'Gut, danke. Und dir?'],
    ['p', 'Kiitos, hyvää. Nähdään myöhemmin!', 'Danke, gut. Bis später!'],
    ['j', 'Joo, nähdään! Moikka!', 'Ja, bis dann! Tschüss!']
  ]},
  st: { fi: 'Ensimmäinen päivä', de: 'Der erste Tag', l: [
    ['Hei! Minä olen Johanna.', 'Hallo! Ich bin Johanna.'],
    ['Olen kotoisin Saksasta.', 'Ich komme aus Deutschland.'],
    ['Nyt asun Suomessa.', 'Jetzt wohne ich in Finnland.'],
    ['Tänään on ensimmäinen päivä.', 'Heute ist der erste Tag.'],
    ['Tapaan uuden ystävän. Hänen nimensä on Aino.', 'Ich treffe eine neue Freundin. Sie heißt Aino.'],
    ['Aino sanoo: Moi! Mitä kuuluu?', 'Aino sagt: Hi! Wie geht’s?'],
    ['Minä sanon: Hyvää, kiitos!', 'Ich sage: Gut, danke!'],
    ['Olen iloinen.', 'Ich bin froh.']
  ], q: [
    ['Woher kommt Johanna?', ['Aus Deutschland', 'Aus Finnland', 'Aus Schweden'], 1],
    ['Wie heißt die neue Freundin?', ['Aino', 'Anna', 'Liisa'], 4],
    ['Wie fühlt sich Johanna am Ende?', ['Sie ist froh', 'Sie ist müde', 'Sie ist krank'], 7]
  ]}
},
{
  id: 'u2', fi: 'Minä ja kieli', de: 'Ich & die Sprache',
  w: [
    ['olen', 'ich bin'], ['olet', 'du bist'], ['on', 'er / sie / es ist'], ['Suomi', 'Finnland'],
    ['Saksa', 'Deutschland'], ['suomalainen', 'finnisch, Finne / Finnin'], ['saksalainen', 'deutsch, Deutsche/r'],
    ['englanti', 'Englisch'], ['puhua', 'sprechen'], ['ymmärtää', 'verstehen'], ['asua', 'wohnen'],
    ['opiskella', 'lernen, studieren'], ['opiskelija', 'Student/in'], ['vähän', 'ein bisschen'],
    ['hitaasti', 'langsam'], ['uudestaan', 'noch einmal'], ['mistä', 'woher'], ['mitä', 'was'],
    ['tämä', 'das hier, dies'], ['myös', 'auch'], ['mutta', 'aber'], ['ja', 'und']
  ],
  s: [
    ['Olen kotoisin Saksasta.', 'Ich komme aus Deutschland.'],
    ['Mistä sinä olet kotoisin?', 'Woher kommst du?'],
    ['Puhun vähän suomea.', 'Ich spreche ein bisschen Finnisch.'],
    ['Puhutko englantia?', 'Sprichst du Englisch?'],
    ['Anteeksi, en ymmärrä.', 'Entschuldigung, ich verstehe nicht.'],
    ['Voitko puhua hitaasti?', 'Kannst du langsam sprechen?'],
    ['Mitä tämä tarkoittaa?', 'Was bedeutet das?']
  ],
  d: { de: 'Aino will wissen, woher du kommst.', l: [
    ['p', 'Mistä sinä olet kotoisin?', 'Woher kommst du?'],
    ['j', 'Olen kotoisin Saksasta.', 'Ich komme aus Deutschland.'],
    ['p', 'Ai, kiva! Puhutko suomea?', 'Ah, schön! Sprichst du Finnisch?'],
    ['j', 'Puhun vähän suomea. Opiskelen sitä.', 'Ich spreche ein bisschen Finnisch. Ich lerne es.'],
    ['p', 'Sinä puhut tosi hyvin!', 'Du sprichst echt gut!'],
    ['j', 'Kiitos! Voitko puhua hitaasti?', 'Danke! Kannst du langsam sprechen?'],
    ['p', 'Totta kai. Asutko sinä nyt Suomessa?', 'Na klar. Wohnst du jetzt in Finnland?'],
    ['j', 'Joo, asun nyt Suomessa.', 'Ja, ich wohne jetzt in Finnland.']
  ]},
  st: { fi: 'Kielikurssi', de: 'Der Sprachkurs', l: [
    ['Johanna opiskelee suomea.', 'Johanna lernt Finnisch.'],
    ['Kurssi on maanantaina ja torstaina.', 'Der Kurs ist am Montag und am Donnerstag.'],
    ['Opettaja puhuu hitaasti.', 'Die Lehrerin spricht langsam.'],
    ['Johanna ymmärtää vähän.', 'Johanna versteht ein bisschen.'],
    ['Hän sanoo usein: Voitko sanoa uudestaan?', 'Sie sagt oft: Kannst du das noch einmal sagen?'],
    ['Opettaja sanoo: Totta kai!', 'Die Lehrerin sagt: Na klar!'],
    ['Suomen opiskelu on vaikeaa, mutta hauskaa.', 'Finnisch lernen ist schwierig, aber es macht Spaß.']
  ], q: [
    ['Wann ist der Kurs?', ['Montag und Donnerstag', 'Dienstag und Freitag', 'Am Wochenende'], 1],
    ['Wie spricht die Lehrerin?', ['Langsam', 'Sehr schnell', 'Nur Englisch'], 2],
    ['Wie findet Johanna das Lernen?', ['Schwierig, aber es macht Spaß', 'Langweilig', 'Ganz einfach'], 6]
  ]}
},
{
  id: 'u3', fi: 'Numerot ja raha', de: 'Zahlen & Bezahlen',
  w: [
    ['yksi', 'eins'], ['kaksi', 'zwei'], ['kolme', 'drei'], ['neljä', 'vier'], ['viisi', 'fünf'],
    ['kuusi', 'sechs'], ['seitsemän', 'sieben'], ['kahdeksan', 'acht'], ['yhdeksän', 'neun'],
    ['kymmenen', 'zehn'], ['kaksikymmentä', 'zwanzig'], ['sata', 'hundert'], ['euro', 'Euro'],
    ['maksaa', 'kosten, bezahlen'], ['kortti', 'Bankkarte'], ['käteinen', 'Bargeld'], ['kuitti', 'Kassenbon'],
    ['paljonko', 'wie viel'], ['hinta', 'Preis'], ['raha', 'Geld'], ['yhteensä', 'insgesamt']
  ],
  s: [
    ['Paljonko tämä maksaa?', 'Wie viel kostet das?'],
    ['Se maksaa viisi euroa.', 'Das kostet fünf Euro.'],
    ['Voinko maksaa kortilla?', 'Kann ich mit Karte zahlen?'],
    ['Haluatko kuitin?', 'Möchtest du den Kassenbon?'],
    ['Ei kiitos.', 'Nein danke.'],
    ['Minulla on kaksi euroa.', 'Ich habe zwei Euro.'],
    ['Kiitos samoin!', 'Danke, gleichfalls!']
  ],
  d: { de: 'Du kaufst etwas am Kiosk.', l: [
    ['p', 'Hei! Mitä saisi olla?', 'Hallo! Was darf es sein?'],
    ['j', 'Hei! Paljonko tämä maksaa?', 'Hallo! Wie viel kostet das?'],
    ['p', 'Se maksaa neljä euroa.', 'Das kostet vier Euro.'],
    ['j', 'Okei, otan kaksi.', 'Okay, ich nehme zwei.'],
    ['p', 'Se on yhteensä kahdeksan euroa.', 'Das macht insgesamt acht Euro.'],
    ['j', 'Voinko maksaa kortilla?', 'Kann ich mit Karte zahlen?'],
    ['p', 'Totta kai. Haluatko kuitin?', 'Na klar. Möchtest du den Kassenbon?'],
    ['j', 'Ei kiitos.', 'Nein danke.'],
    ['p', 'Kiitos ja hyvää päivänjatkoa!', 'Danke und noch einen schönen Tag!'],
    ['j', 'Kiitos samoin!', 'Danke, gleichfalls!']
  ]},
  st: { fi: 'Torilla', de: 'Auf dem Markt', l: [
    ['Johanna on torilla.', 'Johanna ist auf dem Markt.'],
    ['Hän haluaa ostaa omenoita.', 'Sie möchte Äpfel kaufen.'],
    ['Omenat maksavat kolme euroa.', 'Die Äpfel kosten drei Euro.'],
    ['Johannalla on kymmenen euroa.', 'Johanna hat zehn Euro.'],
    ['Hän ostaa myös kahvin. Se maksaa kaksi euroa.', 'Sie kauft auch einen Kaffee. Der kostet zwei Euro.'],
    ['Yhteensä se on viisi euroa.', 'Insgesamt macht das fünf Euro.'],
    ['Hän maksaa käteisellä.', 'Sie zahlt bar.']
  ], q: [
    ['Was kosten die Äpfel?', ['3 Euro', '5 Euro', '10 Euro'], 2],
    ['Wie viel zahlt sie insgesamt?', ['5 Euro', '3 Euro', '8 Euro'], 5],
    ['Wie bezahlt sie?', ['Bar', 'Mit Karte', 'Gar nicht'], 6]
  ]}
},
{
  id: 'u4', fi: 'Kahvilassa', de: 'Café & Restaurant',
  w: [
    ['kahvi', 'Kaffee'], ['tee', 'Tee'], ['vesi', 'Wasser'], ['maito', 'Milch'], ['mehu', 'Saft'],
    ['olut', 'Bier'], ['viini', 'Wein'], ['pulla', 'süßes Hefegebäck'], ['korvapuusti', 'Zimtschnecke'],
    ['leipä', 'Brot'], ['keitto', 'Suppe'], ['lohi', 'Lachs'], ['kakku', 'Kuchen'], ['sokeri', 'Zucker'],
    ['ruokalista', 'Speisekarte'], ['lasku', 'Rechnung'], ['lasi', 'Glas'], ['herkullinen', 'lecker'],
    ['haluaisin', 'ich hätte gern'], ['ilman', 'ohne'], ['kanssa', 'mit'], ['kasvisruoka', 'vegetarisches Essen']
  ],
  s: [
    ['Haluaisin kahvin, kiitos.', 'Ich hätte gern einen Kaffee, bitte.'],
    ['Saisinko lasin vettä?', 'Könnte ich ein Glas Wasser haben?'],
    ['Onko teillä kasvisruokaa?', 'Habt ihr vegetarisches Essen?'],
    ['Kahvi maidon kanssa, kiitos.', 'Kaffee mit Milch, bitte.'],
    ['Saisinko laskun?', 'Könnte ich die Rechnung haben?'],
    ['Tämä on herkullista!', 'Das ist lecker!'],
    ['Syön täällä.', 'Ich esse hier.']
  ],
  d: { de: 'Du bestellst im Café.', l: [
    ['p', 'Hei! Mitä sinulle saisi olla?', 'Hallo! Was darf es für dich sein?'],
    ['j', 'Hei! Haluaisin kahvin ja korvapuustin.', 'Hallo! Ich hätte gern einen Kaffee und eine Zimtschnecke.'],
    ['p', 'Maidon kanssa vai ilman?', 'Mit Milch oder ohne?'],
    ['j', 'Maidon kanssa, kiitos.', 'Mit Milch, bitte.'],
    ['p', 'Syötkö täällä vai otatko mukaan?', 'Isst du hier oder nimmst du es mit?'],
    ['j', 'Syön täällä.', 'Ich esse hier.'],
    ['p', 'Selvä. Se tekee kuusi euroa.', 'Alles klar. Das macht sechs Euro.'],
    ['j', 'Ole hyvä. Kiitos!', 'Bitte schön. Danke!'],
    ['p', 'Kiitos! Hyvää ruokahalua!', 'Danke! Guten Appetit!']
  ]},
  st: { fi: 'Sunnuntai kahvilassa', de: 'Sonntag im Café', l: [
    ['On sunnuntai. Johanna ja Aino ovat kahvilassa.', 'Es ist Sonntag. Johanna und Aino sind im Café.'],
    ['Johanna juo kahvia maidon kanssa.', 'Johanna trinkt Kaffee mit Milch.'],
    ['Aino juo teetä.', 'Aino trinkt Tee.'],
    ['He syövät korvapuustia.', 'Sie essen Zimtschnecke.'],
    ['Korvapuusti on lämmin ja herkullinen.', 'Die Zimtschnecke ist warm und lecker.'],
    ['Suomalaiset juovat paljon kahvia.', 'Die Finnen trinken viel Kaffee.'],
    ['Johanna sanoo: Tämä on paras päivä!', 'Johanna sagt: Das ist der beste Tag!']
  ], q: [
    ['Was trinkt Aino?', ['Tee', 'Kaffee', 'Saft'], 2],
    ['Was essen die beiden?', ['Zimtschnecke', 'Suppe', 'Brot'], 3],
    ['Welcher Tag ist es?', ['Sonntag', 'Samstag', 'Montag'], 0]
  ]}
},
{
  id: 'u5', fi: 'Ruokakaupassa', de: 'Im Supermarkt',
  w: [
    ['kauppa', 'Laden, Geschäft'], ['ruoka', 'Essen, Lebensmittel'], ['omena', 'Apfel'], ['banaani', 'Banane'],
    ['peruna', 'Kartoffel'], ['juusto', 'Käse'], ['voi', 'Butter'], ['kala', 'Fisch'], ['liha', 'Fleisch'],
    ['kana', 'Hähnchen'], ['muna', 'Ei'], ['riisi', 'Reis'], ['suola', 'Salz'], ['pussi', 'Tüte'],
    ['kassa', 'Kasse'], ['halpa', 'billig'], ['kallis', 'teuer'], ['avoinna', 'geöffnet'],
    ['kiinni', 'geschlossen'], ['tarjous', 'Angebot'], ['etsiä', 'suchen'], ['tarvita', 'brauchen'],
    ['ostaa', 'kaufen']
  ],
  s: [
    ['Missä maito on?', 'Wo ist die Milch?'],
    ['Etsin leipää.', 'Ich suche Brot.'],
    ['Tarvitsen pussin.', 'Ich brauche eine Tüte.'],
    ['Onko kauppa avoinna?', 'Hat der Laden geöffnet?'],
    ['Se on liian kallis.', 'Das ist zu teuer.'],
    ['Otan tämän.', 'Ich nehme das.'],
    ['Onko teillä omenoita?', 'Habt ihr Äpfel?']
  ],
  d: { de: 'Du suchst Sachen im Supermarkt und fragst einen Mitarbeiter.', l: [
    ['j', 'Anteeksi, missä maito on?', 'Entschuldigung, wo ist die Milch?'],
    ['p', 'Se on tuolla, juuston vieressä.', 'Die ist dort, neben dem Käse.'],
    ['j', 'Kiitos! Ja missä leipä on?', 'Danke! Und wo ist das Brot?'],
    ['p', 'Leipä on kassan lähellä.', 'Das Brot ist in der Nähe der Kasse.'],
    ['j', 'Onko teillä omenoita?', 'Habt ihr Äpfel?'],
    ['p', 'On, ne ovat tänään tarjouksessa.', 'Ja, die sind heute im Angebot.'],
    ['j', 'Hienoa! Tarvitsen myös pussin.', 'Super! Ich brauche auch eine Tüte.'],
    ['p', 'Pussit ovat kassalla.', 'Tüten gibt es an der Kasse.']
  ]},
  st: { fi: 'Kauppareissu', de: 'Der Einkauf', l: [
    ['Johanna menee ruokakauppaan.', 'Johanna geht in den Supermarkt.'],
    ['Hän tarvitsee maitoa, leipää ja juustoa.', 'Sie braucht Milch, Brot und Käse.'],
    ['Leipä on halpaa, mutta juusto on kallista.', 'Das Brot ist billig, aber der Käse ist teuer.'],
    ['Hän etsii munia, mutta ei löydä niitä.', 'Sie sucht Eier, findet sie aber nicht.'],
    ['Hän kysyy: Anteeksi, missä munat ovat?', 'Sie fragt: Entschuldigung, wo sind die Eier?'],
    ['Myyjä sanoo: Ne ovat maidon vieressä.', 'Der Verkäufer sagt: Die sind neben der Milch.'],
    ['Kassalla Johanna maksaa kortilla.', 'An der Kasse zahlt Johanna mit Karte.']
  ], q: [
    ['Was ist teuer?', ['Der Käse', 'Das Brot', 'Die Milch'], 2],
    ['Was findet sie zuerst nicht?', ['Die Eier', 'Die Butter', 'Die Äpfel'], 3],
    ['Wo sind die Eier?', ['Neben der Milch', 'An der Kasse', 'Beim Brot'], 5]
  ]}
},
{
  id: 'u6', fi: 'Liikkeellä', de: 'Unterwegs',
  w: [
    ['bussi', 'Bus'], ['juna', 'Zug'], ['ratikka', 'Straßenbahn'], ['metro', 'U-Bahn'],
    ['asema', 'Bahnhof, Station'], ['pysäkki', 'Haltestelle'], ['lippu', 'Ticket'], ['lentokenttä', 'Flughafen'],
    ['keskusta', 'Stadtzentrum'], ['katu', 'Straße'], ['missä', 'wo'], ['vasemmalle', 'nach links'],
    ['oikealle', 'nach rechts'], ['suoraan', 'geradeaus'], ['lähellä', 'in der Nähe'], ['kaukana', 'weit weg'],
    ['täällä', 'hier'], ['tuolla', 'dort'], ['mennä', 'gehen, fahren'], ['seuraava', 'nächste/r'],
    ['kartta', 'Stadtplan, Landkarte'], ['pyörä', 'Fahrrad']
  ],
  s: [
    ['Missä bussipysäkki on?', 'Wo ist die Bushaltestelle?'],
    ['Meneekö tämä bussi keskustaan?', 'Fährt dieser Bus ins Zentrum?'],
    ['Yksi lippu Helsinkiin, kiitos.', 'Ein Ticket nach Helsinki, bitte.'],
    ['Käänny vasemmalle.', 'Bieg links ab.'],
    ['Mene suoraan.', 'Geh geradeaus.'],
    ['Onko se kaukana?', 'Ist es weit weg?'],
    ['Milloin seuraava juna lähtee?', 'Wann fährt der nächste Zug?']
  ],
  d: { de: 'Du fragst auf der Straße nach dem Weg.', l: [
    ['j', 'Anteeksi, missä asema on?', 'Entschuldigung, wo ist der Bahnhof?'],
    ['p', 'Mene suoraan ja käänny sitten vasemmalle.', 'Geh geradeaus und bieg dann links ab.'],
    ['j', 'Onko se kaukana?', 'Ist es weit weg?'],
    ['p', 'Ei ole. Se on ihan lähellä.', 'Nein. Es ist ganz in der Nähe.'],
    ['j', 'Meneekö sinne bussi?', 'Fährt ein Bus dorthin?'],
    ['p', 'Joo, bussi numero kolme.', 'Ja, Bus Nummer drei.'],
    ['j', 'Kiitos paljon!', 'Vielen Dank!'],
    ['p', 'Ei kestä!', 'Gern geschehen!']
  ]},
  st: { fi: 'Bussilla keskustaan', de: 'Mit dem Bus ins Zentrum', l: [
    ['Johanna haluaa mennä keskustaan.', 'Johanna möchte ins Zentrum fahren.'],
    ['Bussipysäkki on lähellä.', 'Die Bushaltestelle ist in der Nähe.'],
    ['Bussi numero neljä tulee.', 'Bus Nummer vier kommt.'],
    ['Johanna ostaa lipun. Se maksaa kolme euroa.', 'Johanna kauft ein Ticket. Es kostet drei Euro.'],
    ['Bussi menee suoraan keskustaan.', 'Der Bus fährt direkt ins Zentrum.'],
    ['Keskustassa hän kävelee asemalle.', 'Im Zentrum geht sie zu Fuß zum Bahnhof.'],
    ['Asema on iso ja vanha.', 'Der Bahnhof ist groß und alt.']
  ], q: [
    ['Welcher Bus kommt?', ['Nummer 4', 'Nummer 3', 'Nummer 7'], 2],
    ['Was kostet das Ticket?', ['3 Euro', '2 Euro', '4 Euro'], 3],
    ['Wie ist der Bahnhof?', ['Groß und alt', 'Klein und neu', 'Geschlossen'], 6]
  ]}
},
{
  id: 'u7', fi: 'Aika', de: 'Zeit & Verabreden',
  w: [
    ['tänään', 'heute'], ['huomenna', 'morgen (nächster Tag)'], ['eilen', 'gestern'], ['nyt', 'jetzt'],
    ['myöhemmin', 'später'], ['aamu', 'der Morgen'], ['päivä', 'Tag'], ['ilta', 'der Abend'], ['yö', 'die Nacht'],
    ['viikko', 'Woche'], ['viikonloppu', 'Wochenende'], ['kello', 'Uhr'], ['milloin', 'wann'], ['aika', 'Zeit'],
    ['maanantai', 'Montag'], ['tiistai', 'Dienstag'], ['keskiviikko', 'Mittwoch'], ['torstai', 'Donnerstag'],
    ['perjantai', 'Freitag'], ['lauantai', 'Samstag'], ['sunnuntai', 'Sonntag'], ['aina', 'immer'],
    ['joskus', 'manchmal']
  ],
  s: [
    ['Paljonko kello on?', 'Wie spät ist es?'],
    ['Kello on kolme.', 'Es ist drei Uhr.'],
    ['Nähdäänkö huomenna?', 'Sehen wir uns morgen?'],
    ['Minulla ei ole aikaa tänään.', 'Ich habe heute keine Zeit.'],
    ['Mitä teet viikonloppuna?', 'Was machst du am Wochenende?'],
    ['Tulen myöhemmin.', 'Ich komme später.'],
    ['Perjantaina käy hyvin.', 'Freitag passt gut.']
  ],
  d: { de: 'Aino will sich mit dir verabreden.', l: [
    ['p', 'Moi! Mitä teet viikonloppuna?', 'Hi! Was machst du am Wochenende?'],
    ['j', 'En tiedä vielä. Entä sinä?', 'Ich weiß es noch nicht. Und du?'],
    ['p', 'Mennäänkö kahville lauantaina?', 'Gehen wir am Samstag einen Kaffee trinken?'],
    ['j', 'Lauantaina minulla ei ole aikaa.', 'Am Samstag habe ich keine Zeit.'],
    ['p', 'Entä sunnuntaina?', 'Und am Sonntag?'],
    ['j', 'Sunnuntaina käy hyvin. Mihin aikaan?', 'Sonntag passt gut. Um wie viel Uhr?'],
    ['p', 'Kello kolme?', 'Um drei?'],
    ['j', 'Sopii! Nähdään sunnuntaina!', 'Passt! Bis Sonntag!']
  ]},
  st: { fi: 'Johannan viikko', de: 'Johannas Woche', l: [
    ['Maanantaina Johanna opiskelee.', 'Am Montag lernt Johanna.'],
    ['Tiistaina hän käy kaupassa.', 'Am Dienstag geht sie einkaufen.'],
    ['Keskiviikkona hän tapaa Ainon.', 'Am Mittwoch trifft sie Aino.'],
    ['Torstaina hänellä on kurssi.', 'Am Donnerstag hat sie Kurs.'],
    ['Perjantaina hän menee saunaan.', 'Am Freitag geht sie in die Sauna.'],
    ['Viikonloppuna hänellä on vapaata.', 'Am Wochenende hat sie frei.'],
    ['Sunnuntaina hän soittaa perheelle.', 'Am Sonntag ruft sie ihre Familie an.']
  ], q: [
    ['Wann trifft sie Aino?', ['Am Mittwoch', 'Am Montag', 'Am Freitag'], 2],
    ['Was macht sie am Freitag?', ['Sie geht in die Sauna', 'Sie geht einkaufen', 'Sie hat Kurs'], 4],
    ['Wen ruft sie am Sonntag an?', ['Ihre Familie', 'Aino', 'Die Lehrerin'], 6]
  ]}
},
{
  id: 'u8', fi: 'Koti', de: 'Wohnen',
  w: [
    ['koti', 'Zuhause'], ['asunto', 'Wohnung'], ['huone', 'Zimmer'], ['keittiö', 'Küche'],
    ['kylpyhuone', 'Badezimmer'], ['vessa', 'Toilette'], ['avain', 'Schlüssel'], ['ovi', 'Tür'],
    ['ikkuna', 'Fenster'], ['sänky', 'Bett'], ['pöytä', 'Tisch'], ['tuoli', 'Stuhl'], ['vuokra', 'Miete'],
    ['naapuri', 'Nachbar/in'], ['kämppis', 'Mitbewohner/in'], ['pyykki', 'Wäsche'], ['pesukone', 'Waschmaschine'],
    ['jääkaappi', 'Kühlschrank'], ['roskat', 'Müll'], ['valo', 'Licht'], ['rikki', 'kaputt'],
    ['siisti', 'sauber, ordentlich']
  ],
  s: [
    ['Tämä on minun huoneeni.', 'Das ist mein Zimmer.'],
    ['Missä vessa on?', 'Wo ist die Toilette?'],
    ['Avain on hukassa.', 'Der Schlüssel ist weg.'],
    ['Pesukone on rikki.', 'Die Waschmaschine ist kaputt.'],
    ['Paljonko vuokra on?', 'Wie hoch ist die Miete?'],
    ['Voinko avata ikkunan?', 'Kann ich das Fenster aufmachen?'],
    ['Kuka vie roskat?', 'Wer bringt den Müll raus?']
  ],
  d: { de: 'Du ziehst in deine WG ein. Deine Mitbewohnerin zeigt dir alles.', l: [
    ['p', 'Tervetuloa! Tämä on sinun huoneesi.', 'Willkommen! Das ist dein Zimmer.'],
    ['j', 'Kiitos! Huone on tosi kiva.', 'Danke! Das Zimmer ist echt schön.'],
    ['p', 'Keittiö on tuolla ja kylpyhuone on täällä.', 'Die Küche ist dort und das Bad ist hier.'],
    ['j', 'Missä pesukone on?', 'Wo ist die Waschmaschine?'],
    ['p', 'Se on kylpyhuoneessa.', 'Sie ist im Bad.'],
    ['j', 'Selvä. Ja paljonko vuokra on?', 'Alles klar. Und wie hoch ist die Miete?'],
    ['p', 'Neljäsataa euroa kuussa.', 'Vierhundert Euro im Monat.'],
    ['j', 'Okei. Saanko avaimen?', 'Okay. Bekomme ich den Schlüssel?'],
    ['p', 'Tässä, ole hyvä!', 'Hier, bitte schön!']
  ]},
  st: { fi: 'Uusi koti', de: 'Das neue Zuhause', l: [
    ['Johannalla on uusi asunto.', 'Johanna hat eine neue Wohnung.'],
    ['Asunnossa on kaksi huonetta ja keittiö.', 'Die Wohnung hat zwei Zimmer und eine Küche.'],
    ['Hänen huoneensa on pieni, mutta valoisa.', 'Ihr Zimmer ist klein, aber hell.'],
    ['Huoneessa on sänky, pöytä ja tuoli.', 'Im Zimmer gibt es ein Bett, einen Tisch und einen Stuhl.'],
    ['Kämppiksen nimi on Aino.', 'Die Mitbewohnerin heißt Aino.'],
    ['Talossa on myös sauna!', 'Im Haus gibt es auch eine Sauna!'],
    ['Vuokra on neljäsataa euroa kuussa.', 'Die Miete beträgt vierhundert Euro im Monat.']
  ], q: [
    ['Wie ist Johannas Zimmer?', ['Klein, aber hell', 'Groß und dunkel', 'Kalt'], 2],
    ['Was gibt es im Haus?', ['Eine Sauna', 'Ein Café', 'Einen Laden'], 5],
    ['Wie hoch ist die Miete?', ['400 Euro', '300 Euro', '500 Euro'], 6]
  ]}
},
{
  id: 'u9', fi: 'Sää ja luonto', de: 'Wetter & Natur',
  w: [
    ['sää', 'Wetter'], ['kylmä', 'kalt'], ['lämmin', 'warm'], ['kuuma', 'heiß'], ['lumi', 'Schnee'],
    ['sade', 'Regen'], ['aurinko', 'Sonne'], ['tuuli', 'Wind'], ['pilvi', 'Wolke'], ['talvi', 'Winter'],
    ['kesä', 'Sommer'], ['kevät', 'Frühling'], ['syksy', 'Herbst'], ['metsä', 'Wald'], ['järvi', 'See'],
    ['meri', 'Meer'], ['pimeä', 'dunkel'], ['valoisa', 'hell'], ['liukas', 'glatt, rutschig'],
    ['pakkanen', 'Frost, Minusgrade'], ['revontulet', 'Polarlichter'], ['takki', 'Jacke']
  ],
  s: [
    ['Millainen sää tänään on?', 'Wie ist das Wetter heute?'],
    ['Ulkona on kylmä.', 'Draußen ist es kalt.'],
    ['Sataa lunta.', 'Es schneit.'],
    ['Sataa vettä.', 'Es regnet.'],
    ['Aurinko paistaa.', 'Die Sonne scheint.'],
    ['Minulla on kylmä.', 'Mir ist kalt.'],
    ['Ota takki mukaan!', 'Nimm eine Jacke mit!']
  ],
  d: { de: 'Ein Wintermorgen. Du redest mit Aino über das Wetter.', l: [
    ['p', 'Huomenta! Onpa tänään kylmä.', 'Morgen! Ist das heute kalt.'],
    ['j', 'Huomenta! Joo, minulla on kylmä.', 'Morgen! Ja, mir ist kalt.'],
    ['p', 'Ulkona sataa lunta.', 'Draußen schneit es.'],
    ['j', 'Ihanaa! Saksassa ei ole paljon lunta.', 'Herrlich! In Deutschland gibt es nicht viel Schnee.'],
    ['p', 'Ota lämmin takki mukaan.', 'Nimm eine warme Jacke mit.'],
    ['j', 'Joo, otan. Onko talvi aina näin pimeä?', 'Ja, mache ich. Ist der Winter immer so dunkel?'],
    ['p', 'On, mutta kesällä on tosi valoisaa.', 'Ja, aber im Sommer ist es richtig hell.'],
    ['j', 'Kuulostaa hyvältä!', 'Klingt gut!']
  ]},
  st: { fi: 'Talvi Suomessa', de: 'Winter in Finnland', l: [
    ['Suomessa talvi on pitkä ja kylmä.', 'In Finnland ist der Winter lang und kalt.'],
    ['Ulkona on paljon lunta.', 'Draußen liegt viel Schnee.'],
    ['Päivä on lyhyt ja ilta on pimeä.', 'Der Tag ist kurz und der Abend ist dunkel.'],
    ['Johannalla on lämmin takki.', 'Johanna hat eine warme Jacke.'],
    ['Kadut ovat liukkaita.', 'Die Straßen sind glatt.'],
    ['Illalla hän näkee revontulet.', 'Am Abend sieht sie die Polarlichter.'],
    ['Ne ovat vihreitä ja todella kauniita.', 'Sie sind grün und wirklich schön.']
  ], q: [
    ['Wie ist der Winter in Finnland?', ['Lang und kalt', 'Kurz und warm', 'Vor allem regnerisch'], 0],
    ['Wie sind die Straßen?', ['Glatt', 'Leer', 'Trocken'], 4],
    ['Was sieht Johanna am Abend?', ['Polarlichter', 'Die Sonne', 'Einen Film'], 5]
  ]}
},
{
  id: 'u10', fi: 'Perhe ja ystävät', de: 'Familie & Freunde',
  w: [
    ['perhe', 'Familie'], ['äiti', 'Mutter'], ['isä', 'Vater'], ['veli', 'Bruder'], ['sisko', 'Schwester'],
    ['ystävä', 'Freund/in (eng)'], ['kaveri', 'Kumpel, Bekannte/r'], ['lapsi', 'Kind'], ['mies', 'Mann'],
    ['nainen', 'Frau'], ['koira', 'Hund'], ['kissa', 'Katze'], ['mukava', 'nett, angenehm'], ['hauska', 'lustig'],
    ['kiva', 'cool, schön (locker)'], ['vanha', 'alt'], ['nuori', 'jung'], ['iso', 'groß'], ['pieni', 'klein'],
    ['uusi', 'neu'], ['me', 'wir'], ['he', 'sie (mehrere)']
  ],
  s: [
    ['Minulla on yksi veli.', 'Ich habe einen Bruder.'],
    ['Perheeni asuu Saksassa.', 'Meine Familie wohnt in Deutschland.'],
    ['Tämä on minun ystäväni.', 'Das ist mein Freund / meine Freundin.'],
    ['Onko sinulla sisaruksia?', 'Hast du Geschwister?'],
    ['Meillä on koira.', 'Wir haben einen Hund.'],
    ['Hän on todella mukava.', 'Er / Sie ist wirklich nett.'],
    ['Minulla on ikävä perhettäni.', 'Ich vermisse meine Familie.']
  ],
  d: { de: 'Aino fragt dich nach deiner Familie.', l: [
    ['p', 'Onko sinulla sisaruksia?', 'Hast du Geschwister?'],
    ['j', 'Joo, minulla on yksi veli.', 'Ja, ich habe einen Bruder.'],
    ['p', 'Asuuko hän myös Suomessa?', 'Wohnt er auch in Finnland?'],
    ['j', 'Ei, perheeni asuu Saksassa.', 'Nein, meine Familie wohnt in Deutschland.'],
    ['p', 'Onko sinulla ikävä heitä?', 'Vermisst du sie?'],
    ['j', 'Joo, vähän. Mutta täällä on kivaa.', 'Ja, ein bisschen. Aber hier ist es schön.'],
    ['p', 'Onko teillä lemmikkejä?', 'Habt ihr Haustiere?'],
    ['j', 'Joo, meillä on koira.', 'Ja, wir haben einen Hund.']
  ]},
  st: { fi: 'Perhe', de: 'Die Familie', l: [
    ['Johannan perhe asuu Saksassa.', 'Johannas Familie wohnt in Deutschland.'],
    ['Hänellä on äiti, isä ja veli.', 'Sie hat eine Mutter, einen Vater und einen Bruder.'],
    ['Perheellä on myös koira.', 'Die Familie hat auch einen Hund.'],
    ['Koira on tosi kiltti.', 'Der Hund ist richtig lieb.'],
    ['Johanna soittaa kotiin joka sunnuntai.', 'Johanna ruft jeden Sonntag zu Hause an.'],
    ['Joskus hänellä on ikävä perhettä.', 'Manchmal vermisst sie ihre Familie.'],
    ['Kesällä perhe tulee Suomeen.', 'Im Sommer kommt die Familie nach Finnland.']
  ], q: [
    ['Wo wohnt die Familie?', ['In Deutschland', 'In Finnland', 'In Schweden'], 0],
    ['Wann ruft Johanna zu Hause an?', ['Jeden Sonntag', 'Jeden Tag', 'Nie'], 4],
    ['Wann kommt die Familie zu Besuch?', ['Im Sommer', 'Im Winter', 'Morgen'], 6]
  ]}
},
{
  id: 'u11', fi: 'Terveys', de: 'Gesundheit & Notfall',
  w: [
    ['lääkäri', 'Arzt / Ärztin'], ['apteekki', 'Apotheke'], ['sairaala', 'Krankenhaus'], ['sairas', 'krank'],
    ['terve', 'gesund'], ['pää', 'Kopf'], ['vatsa', 'Bauch'], ['kurkku', 'Hals (innen)'], ['hammas', 'Zahn'],
    ['kipu', 'Schmerz'], ['kipeä', 'weh, schmerzhaft'], ['lääke', 'Medikament'], ['kuume', 'Fieber'],
    ['flunssa', 'Erkältung'], ['väsynyt', 'müde'], ['apua', 'Hilfe!'], ['hätä', 'Notfall, Not'],
    ['ambulanssi', 'Krankenwagen'], ['poliisi', 'Polizei'], ['varovasti', 'vorsichtig'], ['levätä', 'sich ausruhen']
  ],
  s: [
    ['Olen sairas.', 'Ich bin krank.'],
    ['Minulla on päänsärky.', 'Ich habe Kopfschmerzen.'],
    ['Minulla on kuumetta.', 'Ich habe Fieber.'],
    ['Tarvitsen lääkärin.', 'Ich brauche einen Arzt.'],
    ['Missä on lähin apteekki?', 'Wo ist die nächste Apotheke?'],
    ['Voitko auttaa minua?', 'Kannst du mir helfen?'],
    ['Kurkku on kipeä.', 'Der Hals tut weh.']
  ],
  d: { de: 'Du bist erkältet und gehst in die Apotheke.', l: [
    ['j', 'Hei! Olen vähän sairas.', 'Hallo! Ich bin ein bisschen krank.'],
    ['p', 'Voi ei. Mikä sinua vaivaa?', 'Oh nein. Was fehlt dir?'],
    ['j', 'Minulla on päänsärky ja kuumetta.', 'Ich habe Kopfschmerzen und Fieber.'],
    ['p', 'Onko sinulla myös flunssa?', 'Hast du auch eine Erkältung?'],
    ['j', 'Joo, ja kurkku on kipeä.', 'Ja, und der Hals tut weh.'],
    ['p', 'Tässä on lääke. Ota yksi aamulla ja yksi illalla.', 'Hier ist ein Medikament. Nimm eine morgens und eine abends.'],
    ['j', 'Kiitos. Paljonko se maksaa?', 'Danke. Wie viel kostet es?'],
    ['p', 'Seitsemän euroa. Ja muista levätä!', 'Sieben Euro. Und denk daran, dich auszuruhen!']
  ]},
  st: { fi: 'Flunssa', de: 'Die Erkältung', l: [
    ['Johanna on sairas. Hänellä on flunssa.', 'Johanna ist krank. Sie hat eine Erkältung.'],
    ['Hänellä on kuumetta ja kurkku on kipeä.', 'Sie hat Fieber und der Hals tut weh.'],
    ['Hän ei mene kurssille tänään.', 'Sie geht heute nicht zum Kurs.'],
    ['Aino käy apteekissa ja ostaa lääkettä.', 'Aino geht zur Apotheke und kauft Medizin.'],
    ['Johanna juo teetä ja lepää.', 'Johanna trinkt Tee und ruht sich aus.'],
    ['Seuraavana päivänä hän voi jo paremmin.', 'Am nächsten Tag geht es ihr schon besser.'],
    ['Hän sanoo Ainolle: Kiitos avusta!', 'Sie sagt zu Aino: Danke für die Hilfe!']
  ], q: [
    ['Was hat Johanna?', ['Eine Erkältung', 'Zahnschmerzen', 'Hunger'], 0],
    ['Wer geht zur Apotheke?', ['Aino', 'Johanna selbst', 'Der Arzt'], 3],
    ['Was trinkt Johanna?', ['Tee', 'Kaffee', 'Saft'], 4]
  ]}
},
{
  id: 'u12', fi: 'Vapaa-aika ja sauna', de: 'Freizeit & Sauna',
  w: [
    ['sauna', 'Sauna'], ['löyly', 'Aufguss-Dampf'], ['uida', 'schwimmen'], ['kävellä', 'zu Fuß gehen, spazieren'],
    ['juosta', 'rennen, joggen'], ['lukea', 'lesen'], ['katsoa', 'schauen, ansehen'], ['kuunnella', 'zuhören'],
    ['pelata', 'spielen (Spiel, Sport)'], ['elokuva', 'Film'], ['musiikki', 'Musik'], ['kirja', 'Buch'],
    ['mökki', 'Sommerhäuschen'], ['avanto', 'Eisloch zum Baden'], ['pyyhe', 'Handtuch'], ['harrastus', 'Hobby'],
    ['vapaa-aika', 'Freizeit'], ['tykätä', 'mögen'], ['rakastaa', 'lieben'], ['yhdessä', 'zusammen, gemeinsam'],
    ['hiihtää', 'Ski langlaufen'], ['marja', 'Beere']
  ],
  s: [
    ['Mennäänkö saunaan?', 'Gehen wir in die Sauna?'],
    ['Tykkään kävellä metsässä.', 'Ich gehe gern im Wald spazieren.'],
    ['Mitä sinä harrastat?', 'Was sind deine Hobbys?'],
    ['Haluatko lähteä mukaan?', 'Möchtest du mitkommen?'],
    ['Katsotaanko elokuva?', 'Schauen wir einen Film?'],
    ['Lisää löylyä!', 'Mehr Aufguss!'],
    ['Se oli tosi kivaa.', 'Das war echt schön.']
  ],
  d: { de: 'Aino lädt dich in die Sauna ein.', l: [
    ['p', 'Mennäänkö illalla saunaan?', 'Gehen wir heute Abend in die Sauna?'],
    ['j', 'Joo, mielellään! Tykkään saunasta.', 'Ja, gern! Ich mag Sauna.'],
    ['p', 'Hienoa! Ota pyyhe mukaan.', 'Super! Nimm ein Handtuch mit.'],
    ['j', 'Selvä. Mennäänkö sen jälkeen uimaan?', 'Alles klar. Gehen wir danach schwimmen?'],
    ['p', 'Joo, järvi on ihan lähellä.', 'Ja, der See ist ganz in der Nähe.'],
    ['j', 'Onko vesi kylmää?', 'Ist das Wasser kalt?'],
    ['p', 'On, mutta se on ihanaa!', 'Ja, aber es ist herrlich!'],
    ['j', 'Okei, minä kokeilen!', 'Okay, ich probiere es!']
  ]},
  st: { fi: 'Mökillä', de: 'Im Sommerhäuschen', l: [
    ['On kesä. Johanna ja Aino ovat mökillä.', 'Es ist Sommer. Johanna und Aino sind im Sommerhäuschen.'],
    ['Mökki on järven rannalla, metsän keskellä.', 'Das Häuschen liegt am Seeufer, mitten im Wald.'],
    ['Päivällä he uivat ja poimivat marjoja.', 'Tagsüber schwimmen sie und pflücken Beeren.'],
    ['Illalla he menevät saunaan.', 'Abends gehen sie in die Sauna.'],
    ['Saunan jälkeen he hyppäävät järveen.', 'Nach der Sauna springen sie in den See.'],
    ['Vesi on kylmää, mutta se tuntuu ihanalta.', 'Das Wasser ist kalt, aber es fühlt sich herrlich an.'],
    ['Yöllä ei ole pimeää. Aurinko paistaa vielä.', 'Nachts ist es nicht dunkel. Die Sonne scheint noch.']
  ], q: [
    ['Wo liegt das Häuschen?', ['An einem See im Wald', 'Im Stadtzentrum', 'Am Meer'], 1],
    ['Was machen sie nach der Sauna?', ['In den See springen', 'Schlafen gehen', 'Einen Film schauen'], 4],
    ['Wie ist die Nacht?', ['Hell', 'Dunkel', 'Verschneit'], 6]
  ]}
},
{
  id: 'u13', fi: 'Opiskelu ja työ', de: 'Uni, Arbeit & Alltag',
  w: [
    ['työ', 'Arbeit'], ['koulu', 'Schule'], ['yliopisto', 'Universität'], ['kurssi', 'Kurs'],
    ['opettaja', 'Lehrer/in'], ['luento', 'Vorlesung'], ['tehtävä', 'Aufgabe'], ['tauko', 'Pause'],
    ['kokous', 'Besprechung'], ['tietokone', 'Computer'], ['puhelin', 'Handy, Telefon'], ['sähköposti', 'E-Mail'],
    ['kysymys', 'Frage'], ['vastaus', 'Antwort'], ['valmis', 'fertig'], ['helppo', 'einfach, leicht'],
    ['vaikea', 'schwierig'], ['tärkeä', 'wichtig'], ['alkaa', 'anfangen'], ['loppua', 'enden'],
    ['auttaa', 'helfen'], ['kirjasto', 'Bibliothek']
  ],
  s: [
    ['Minulla on kysymys.', 'Ich habe eine Frage.'],
    ['Luento alkaa kello yhdeksän.', 'Die Vorlesung beginnt um neun.'],
    ['Pidetäänkö tauko?', 'Machen wir eine Pause?'],
    ['Tämä on vähän vaikeaa.', 'Das ist ein bisschen schwierig.'],
    ['Olen valmis.', 'Ich bin fertig.'],
    ['Voitko lähettää sen sähköpostilla?', 'Kannst du es per E-Mail schicken?'],
    ['Missä kirjasto on?', 'Wo ist die Bibliothek?']
  ],
  d: { de: 'Du fragst an der Uni nach deinem Kurs.', l: [
    ['j', 'Anteeksi, minulla on kysymys.', 'Entschuldigung, ich habe eine Frage.'],
    ['p', 'Joo, kysy vain!', 'Ja, frag ruhig!'],
    ['j', 'Milloin kurssi alkaa?', 'Wann beginnt der Kurs?'],
    ['p', 'Se alkaa maanantaina kello yhdeksän.', 'Er beginnt am Montag um neun.'],
    ['j', 'Ja missä luento on?', 'Und wo ist die Vorlesung?'],
    ['p', 'Kirjaston vieressä, huoneessa kaksi.', 'Neben der Bibliothek, in Raum zwei.'],
    ['j', 'Onko kurssi vaikea?', 'Ist der Kurs schwierig?'],
    ['p', 'Ei, se on aika helppo. Älä huoli!', 'Nein, er ist ziemlich einfach. Keine Sorge!']
  ]},
  st: { fi: 'Yliopistolla', de: 'An der Uni', l: [
    ['Johannalla on tänään luento yliopistolla.', 'Johanna hat heute eine Vorlesung an der Uni.'],
    ['Luento alkaa kello kymmenen.', 'Die Vorlesung beginnt um zehn.'],
    ['Opettaja puhuu englantia ja vähän suomea.', 'Der Dozent spricht Englisch und ein bisschen Finnisch.'],
    ['Johannalla on yksi kysymys.', 'Johanna hat eine Frage.'],
    ['Hän kysyy sen suomeksi!', 'Sie stellt sie auf Finnisch!'],
    ['Opettaja ymmärtää ja vastaa hitaasti.', 'Der Dozent versteht und antwortet langsam.'],
    ['Tauolla Johanna juo kahvia ja on tosi iloinen.', 'In der Pause trinkt Johanna Kaffee und ist richtig froh.']
  ], q: [
    ['Wann beginnt die Vorlesung?', ['Um zehn', 'Um neun', 'Um acht'], 1],
    ['In welcher Sprache stellt Johanna ihre Frage?', ['Auf Finnisch', 'Auf Englisch', 'Auf Deutsch'], 4],
    ['Was macht sie in der Pause?', ['Kaffee trinken', 'Schlafen', 'Nach Hause gehen'], 6]
  ]}
},
{
  id: 'u14', fi: 'Tunteet ja small talk', de: 'Gefühle & Smalltalk',
  w: [
    ['iloinen', 'fröhlich, froh'], ['surullinen', 'traurig'], ['onnellinen', 'glücklich'], ['nälkä', 'Hunger'],
    ['jano', 'Durst'], ['kiire', 'Eile, Stress'], ['ehkä', 'vielleicht'], ['tietysti', 'natürlich'],
    ['totta kai', 'na klar'], ['hyvä', 'gut'], ['huono', 'schlecht'], ['ihana', 'wunderbar, herrlich'],
    ['outo', 'seltsam'], ['jännittävä', 'spannend, aufregend'], ['ujo', 'schüchtern'], ['rauhallinen', 'ruhig'],
    ['varma', 'sicher'], ['oikeasti', 'echt, wirklich'], ['onnea', 'viel Glück, Glückwunsch'], ['kippis', 'prost'],
    ['odottaa', 'warten'], ['ikävä', 'Sehnsucht, Heimweh']
  ],
  s: [
    ['Minulla on nälkä.', 'Ich habe Hunger.'],
    ['Minulla on jano.', 'Ich habe Durst.'],
    ['Minulla on kiire.', 'Ich bin in Eile.'],
    ['Olen tosi iloinen.', 'Ich bin echt froh.'],
    ['Ei se mitään.', 'Macht nichts.'],
    ['En ole varma.', 'Ich bin nicht sicher.'],
    ['Kuulostaa hyvältä!', 'Klingt gut!']
  ],
  d: { de: 'Aino holt dich zum Essen ab.', l: [
    ['p', 'Moi! Miten menee?', 'Hi! Wie läuft’s?'],
    ['j', 'Ihan hyvin, mutta minulla on nälkä.', 'Ganz gut, aber ich habe Hunger.'],
    ['p', 'Sama täällä! Mennäänkö syömään?', 'Geht mir genauso! Gehen wir essen?'],
    ['j', 'Joo! Odota hetki, otan takin.', 'Ja! Warte kurz, ich hole meine Jacke.'],
    ['p', 'Ei kiirettä.', 'Keine Eile.'],
    ['j', 'Olen valmis. Mihin mennään?', 'Ich bin fertig. Wohin gehen wir?'],
    ['p', 'Tiedän hyvän paikan keskustassa.', 'Ich kenne einen guten Laden im Zentrum.'],
    ['j', 'Kuulostaa hyvältä!', 'Klingt gut!']
  ]},
  st: { fi: 'Hyvä päivä', de: 'Ein guter Tag', l: [
    ['Tänään Johanna on tosi iloinen.', 'Heute ist Johanna richtig froh.'],
    ['Hän puhui kaupassa vain suomea.', 'Sie hat im Laden nur Finnisch gesprochen.'],
    ['Myyjä ymmärsi kaiken.', 'Die Verkäuferin hat alles verstanden.'],
    ['Illalla hänellä on nälkä, ja hän tekee keittoa.', 'Am Abend hat sie Hunger und kocht Suppe.'],
    ['Aino tulee kylään ja he syövät yhdessä.', 'Aino kommt zu Besuch und sie essen zusammen.'],
    ['Aino sanoo: Sinun suomesi on jo tosi hyvää!', 'Aino sagt: Dein Finnisch ist schon richtig gut!'],
    ['Johanna vastaa: Kiitos! Opiskelen joka päivä.', 'Johanna antwortet: Danke! Ich lerne jeden Tag.']
  ], q: [
    ['Warum ist Johanna so froh?', ['Sie hat im Laden nur Finnisch gesprochen', 'Sie hat heute frei', 'Es schneit'], 1],
    ['Was kocht sie am Abend?', ['Suppe', 'Fisch', 'Reis'], 3],
    ['Wie oft lernt Johanna?', ['Jeden Tag', 'Einmal pro Woche', 'Nie'], 6]
  ]}
}
];

/* Aussprache: Regel, Erklärung, Beispiele zum Anhören */
window.PRON = [
  { t: 'Betonung immer auf der ersten Silbe',
    x: 'Egal wie lang das Wort ist, der Druck liegt vorne: SUO-mi, HEL-sin-ki, KII-tos.',
    ex: [['Suomi', 'Finnland'], ['Helsinki', 'Helsinki'], ['kiitos', 'danke'], ['anteeksi', 'Entschuldigung']] },
  { t: 'Du sprichst jeden Buchstaben',
    x: 'Finnisch klingt so, wie es geschrieben wird. Kein stummes h, kein verschlucktes e am Ende.',
    ex: [['kahvi', 'Kaffee'], ['lahti', 'Bucht'], ['kolme', 'drei'], ['perhe', 'Familie']] },
  { t: 'Doppelter Vokal heißt doppelt so lang',
    x: 'Die Länge ändert die Bedeutung. Zieh doppelte Vokale deutlich in die Länge.',
    ex: [['tuli', 'Feuer'], ['tuuli', 'Wind'], ['tapan', 'ich töte'], ['tapaan', 'ich treffe']] },
  { t: 'Doppelter Konsonant heißt kurz anhalten',
    x: 'Bei kk, tt, pp, ll oder ss machst du eine winzige Pause mitten im Laut.',
    ex: [['kuka', 'wer'], ['kukka', 'Blume'], ['mato', 'Wurm'], ['matto', 'Teppich']] },
  { t: 'ä, ö und y',
    x: 'ä ist sehr offen, wie das a im englischen „cat“. ö klingt wie in „hören“. y ist das deutsche ü.',
    ex: [['äiti', 'Mutter'], ['yö', 'Nacht'], ['hyvä', 'gut'], ['pöytä', 'Tisch'], ['yksi', 'eins']] },
  { t: 'r, s, v und j',
    x: 'r wird gerollt. s ist immer scharf, nie weich wie in „Sonne“. v klingt wie deutsches w, j wie deutsches j.',
    ex: [['ravintola', 'Restaurant'], ['sauna', 'Sauna'], ['vesi', 'Wasser'], ['joo', 'ja'], ['raha', 'Geld']] },
  { t: 'Zwei Vokale hintereinander',
    x: 'Bei uo, ie, yö, äi oder öy hörst du beide Vokale. Sie gleiten ineinander.',
    ex: [['Suomi', 'Finnland'], ['tie', 'Weg'], ['työ', 'Arbeit'], ['äiti', 'Mutter'], ['löyly', 'Aufguss-Dampf']] },
  { t: 'So reden Finnen im Alltag',
    x: 'Im Gespräch hörst du oft Kurzformen. Verstehen reicht fürs Erste, sprechen darfst du die lange Form.',
    ex: [['mä oon', 'ich bin (statt minä olen)'], ['sä oot', 'du bist (statt sinä olet)'], ['kiitti', 'danke (locker)'],
         ['mitä sä teet?', 'was machst du?'], ['en mä tiiä', 'ich weiß nicht']] }
];

/* Hörtraining: Wörter, die sich nur in der Länge eines Lauts unterscheiden */
window.PAIRS = [
  [['tuli', 'Feuer'], ['tuuli', 'Wind'], ['tulli', 'Zoll']],
  [['kuka', 'wer'], ['kukka', 'Blume']],
  [['mato', 'Wurm'], ['matto', 'Teppich']],
  [['tapan', 'ich töte'], ['tapaan', 'ich treffe']],
  [['muta', 'Schlamm'], ['mutta', 'aber'], ['muuta', 'anderes']],
  [['kisa', 'Wettkampf'], ['kissa', 'Katze']],
  [['sata', 'hundert'], ['sataa', 'es regnet']],
  [['tili', 'Konto'], ['tiili', 'Ziegel']],
  [['laki', 'Gesetz'], ['lakki', 'Mütze']],
  [['kylä', 'Dorf'], ['kyllä', 'ja']],
  [['sika', 'Schwein'], ['siika', 'Maräne (Fisch)']],
  [['takka', 'Kamin'], ['taakka', 'Last']]
];
