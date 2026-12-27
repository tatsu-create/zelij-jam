/* content.js — everything the player reads: the journey, the 30 discoveries, the words, the interface.
   Two languages, English and French. Facts are sourced in README.md.
   To add a voice later: record a word, save it as voice/<word id>.mp3 and add its id to VOICES. */
(function (root) {
  'use strict';

  /* ── Colour words, taught by the fennecs themselves ── */
  const COLOR_WORDS = {
    b: { id: 'zreq', lat: 'zreq', ar: 'زرق', en: 'blue', fr: 'bleu' },
    g: { id: 'khder', lat: 'khder', ar: 'خضر', en: 'green', fr: 'vert' },
    y: { id: 'sfer', lat: 'sfer', ar: 'صفر', en: 'yellow', fr: 'jaune' },
    r: { id: 'hmer', lat: 'hmer', ar: 'حمر', en: 'red', fr: 'rouge' },
    w: { id: 'byed', lat: 'byed', ar: 'بيض', en: 'white', fr: 'blanc' },
    k: { id: 'khel', lat: 'k’hel', ar: 'كحل', en: 'black', fr: 'noir' },
    o: { id: 'tchini', lat: 'tchini', ar: 'تشيني', en: 'orange', fr: 'orange' }
  };

  /* ── Little words of the game, said the Algerian way ── */
  const SAY = {
    ayya: { lat: 'Ayya!', ar: 'أيا!', en: 'let’s go', fr: 'allez' },
    mlih: { lat: 'Mlih!', ar: 'مليح!', en: 'good', fr: 'bien' },
    chbab: { lat: 'Chbab!', ar: 'شباب!', en: 'lovely', fr: 'très beau' },
    hayel: { lat: 'Hayel!', ar: 'هايل!', en: 'amazing', fr: 'génial' },
    waer: { lat: 'Waer!', ar: 'واعر!', en: 'awesome', fr: 'trop fort' },
    zid: { lat: 'Zid!', ar: 'زيد!', en: 'keep going', fr: 'continue' },
    rodbalek: { lat: 'Rod balek!', ar: 'رد بالك!', en: 'watch out', fr: 'attention' },
    maalich: { lat: 'Maalich!', ar: 'معليش!', en: 'never mind', fr: 'c’est pas grave' },
    essaha: { lat: 'Yaatik essaha!', ar: 'يعطيك الصحة!', en: 'well done', fr: 'bravo' },
    sahit: { lat: 'Sahit!', ar: 'صحيت!', en: 'thanks, well done', fr: 'merci, bien joué' },
    bsahtek: { lat: 'Bsahtek!', ar: 'بصحتك!', en: 'enjoy it', fr: 'profites-en bien' },
    marhba: { lat: 'Marhba!', ar: 'مرحبا!', en: 'welcome', fr: 'bienvenue' },
    kamel: { lat: 'Kamel!', ar: 'كامل!', en: 'complete', fr: 'complet' }
  };

  /* ── The journey ──
     look: sky (top, horizon), floor (base, star, line), plaster, frame, grout, seat (rim, heart), main colour of the stop.
     cards: q question, a [right, wrong], t title, f fact, w word. */
  const STOPS = [
    {
      id: 'algiers', name: { en: 'Algiers', fr: 'Alger' }, ar: 'الجزائر', x: 52, wear: { en: 'the red chechia', fr: 'la chéchia rouge' },
      line: { en: 'The white city above the sea', fr: 'La ville blanche au-dessus de la mer' },
      look: { sky: ['#4FB9EC', '#D8F4FA'], floor: ['#EFD9AE', '#E5CA96', '#F9EBCD'], plaster: '#F6ECDA', frame: '#FFFFFF', grout: '#E2D3B8', seat: ['#2563EB', '#EAF1FF'], main: '#2563EB' },
      cards: [
        {
          id: 'khatem', w: { id: 'khatem', lat: 'khatem', ar: 'خاتم', en: 'ring, seal', fr: 'bague, sceau' },
          q: { en: 'How do you draw this eight-pointed star?', fr: 'Comment dessine-t-on cette étoile à huit branches ?' },
          a: [{ en: 'Two squares, one of them turned', fr: 'Deux carrés, dont un tourné' }, { en: 'Eight triangles in a ring', fr: 'Huit triangles en cercle' }],
          t: { en: 'A star made of two squares', fr: 'Une étoile faite de deux carrés' },
          f: { en: 'It is called the khatem, the seal. Turn a square by 45° over its twin and you hold the key to countless zellij patterns.', fr: 'On l’appelle le khatem, le sceau. Tourne un carré de 45° sur son jumeau : tu tiens la clé d’innombrables motifs de zellige.' }
        },
        {
          id: 'casbah', w: { id: 'dar', lat: 'dar', ar: 'دار', en: 'house', fr: 'maison' },
          q: { en: 'From the street, a house in the Casbah of Algiers looks…', fr: 'Vue de la rue, une maison de la Casbah d’Alger est…' },
          a: [{ en: 'Plain, with few windows', fr: 'Toute simple, presque sans fenêtres' }, { en: 'Covered in coloured tiles', fr: 'Couverte de carreaux colorés' }],
          t: { en: 'The beauty is inside', fr: 'La beauté est à l’intérieur' },
          f: { en: 'Behind plain walls, the rooms open onto a tiled courtyard. In the palaces of Algiers, tiles came from as far as Delft, Italy and Spain.', fr: 'Derrière des murs simples, les pièces donnent sur une cour carrelée. Dans les palais d’Alger, des carreaux venaient même de Delft, d’Italie et d’Espagne.' }
        },
        {
          id: 'chaabi', w: { id: 'chaabi', lat: 'chaâbi', ar: 'شعبي', en: 'of the people', fr: 'populaire' },
          q: { en: 'Chaâbi is the soul music of the Casbah. Its name means…', fr: 'Le chaâbi est la musique de la Casbah. Son nom veut dire…' },
          a: [{ en: '“Of the people”', fr: '« Du peuple »' }, { en: '“Of the sea”', fr: '« De la mer »' }],
          t: { en: 'A song you may already know', fr: 'Une chanson que tu connais peut-être' },
          f: { en: '“Ya Rayah”, a worldwide hit for Rachid Taha in the 1990s, is a chaâbi song about exile, written in 1973 by Dahmane El Harrachi.', fr: '« Ya Rayah », tube mondial de Rachid Taha dans les années 90, est une chanson chaâbi sur l’exil, écrite en 1973 par Dahmane El Harrachi.' }
        }
      ]
    },
    {
      id: 'oran', name: { en: 'Oran', fr: 'Oran' }, ar: 'وهران', x: 25, wear: { en: 'raï star sunglasses', fr: 'les lunettes de star du raï' },
      line: { en: 'Sunsets, clementines and raï', fr: 'Couchers de soleil, clémentines et raï' },
      look: { sky: ['#FF8F5C', '#FFE3AE'], floor: ['#F6D0A0', '#EDBC85', '#FFE6C4'], plaster: '#FBEBD6', frame: '#FFFFFF', grout: '#EBD2B2', seat: ['#F0641E', '#FFF0DE'], main: '#F0641E' },
      cards: [
        {
          id: 'clementine', w: { id: 'tchina', lat: 'tchina', ar: 'تشينة', en: 'orange (the fruit)', fr: 'orange (le fruit)' },
          q: { en: 'Where was the clementine born?', fr: 'Où est née la clémentine ?' },
          a: [{ en: 'In an orphanage near Oran', fr: 'Dans un orphelinat près d’Oran' }, { en: 'In an orchard in Florida', fr: 'Dans un verger de Floride' }],
          t: { en: 'Brother Clément’s fruit', fr: 'Le fruit du frère Clément' },
          f: { en: 'It appeared at the orphanage of Misserghin, where Brother Clément grew the trees. In 1902 the new fruit was named after him.', fr: 'Elle est apparue à l’orphelinat de Misserghin, où le frère Clément cultivait les arbres. En 1902, on a donné son nom au nouveau fruit.' }
        },
        {
          id: 'rai', w: { id: 'rai', lat: 'raï', ar: 'راي', en: 'opinion', fr: 'opinion' },
          q: { en: 'What does “raï” mean?', fr: 'Que veut dire « raï » ?' },
          a: [{ en: 'Opinion', fr: 'Opinion' }, { en: 'Party', fr: 'Fête' }],
          t: { en: 'Singing what you think', fr: 'Chanter ce qu’on pense' },
          f: { en: 'Raï grew up around Oran, with singers who speak their mind. Since 2022 this popular song of Algeria has been on UNESCO’s heritage list.', fr: 'Le raï a grandi autour d’Oran, avec des chanteurs qui disent ce qu’ils pensent. Depuis 2022, ce chant populaire d’Algérie est inscrit à l’UNESCO.' }
        },
        {
          id: 'elkader', w: { id: 'emir', lat: 'emir', ar: 'أمير', en: 'prince, commander', fr: 'prince, commandant' },
          q: { en: 'Elkader is a small town in Iowa, USA. Who is it named after?', fr: 'Elkader est une petite ville de l’Iowa, aux États-Unis. D’où vient son nom ?' },
          a: [{ en: 'An Algerian hero', fr: 'D’un héros algérien' }, { en: 'A French explorer', fr: 'D’un explorateur français' }],
          t: { en: 'An Algerian emir in Iowa', fr: 'Un émir algérien dans l’Iowa' },
          f: { en: 'In the 1840s, the founders admired Emir Abdelkader, who resisted the French conquest of Algeria. “Admiral” also comes from the word emir.', fr: 'Dans les années 1840, ses fondateurs admiraient l’émir Abdelkader, qui résistait à la conquête française. Le mot « amiral » vient lui aussi d’émir.' }
        }
      ]
    },
    {
      id: 'tlemcen', name: { en: 'Tlemcen', fr: 'Tlemcen' }, ar: 'تلمسان', x: 20, wear: { en: 'the golden wedding cone', fr: 'le cône doré des mariées' },
      line: { en: 'Palaces, zellij and brides in gold', fr: 'Palais, zellige et mariées en or' },
      look: { sky: ['#1FA99B', '#D7F5E4'], floor: ['#E9DDB4', '#D8CB9A', '#F6EFD0'], plaster: '#F4EFDA', frame: '#FFFFFF', grout: '#DDD5B6', seat: ['#0C8A6A', '#E4F8EE'], main: '#0C8A6A' },
      cards: [
        {
          id: 'zellij', w: { id: 'maalem', lat: 'maâlem', ar: 'معلم', en: 'master craftsman', fr: 'maître artisan' },
          q: { en: 'How do zellij tiles get their shape?', fr: 'Comment les carreaux de zellige prennent-ils leur forme ?' },
          a: [{ en: 'Chipped by hand, one by one', fr: 'Taillés à la main, un par un' }, { en: 'Poured into star-shaped moulds', fr: 'Coulés dans des moules en étoile' }],
          t: { en: 'A hammer, a tile, a lot of patience', fr: 'Un marteau, un carreau, de la patience' },
          f: { en: 'Each piece is chipped out of a glazed square. In the 1300s Tlemcen was a great centre of this art, shared by the whole Maghreb and al-Andalus.', fr: 'Chaque pièce est taillée dans un carré émaillé. Au XIVe siècle, Tlemcen était un grand centre de cet art partagé par tout le Maghreb et al-Andalus.' }
        },
        {
          id: 'chedda', w: { id: 'aroussa', lat: 'aroussa', ar: 'عروسة', en: 'bride', fr: 'mariée' },
          q: { en: 'What is the chedda of Tlemcen?', fr: 'Qu’est-ce que la chedda de Tlemcen ?' },
          a: [{ en: 'A wedding costume', fr: 'Un costume de mariage' }, { en: 'A festive cake', fr: 'Un gâteau de fête' }],
          t: { en: 'Dressed like a queen', fr: 'Habillée comme une reine' },
          f: { en: 'Golden silk, a tall crown and rows upon rows of pearls: brides of Tlemcen wear one of the most dazzling costumes on UNESCO’s list (2012).', fr: 'Soie dorée, haute coiffe et rangées de perles : les mariées de Tlemcen portent l’un des plus beaux costumes inscrits à l’UNESCO (2012).' }
        },
        {
          id: 'gharnati', w: { id: 'gharnata', lat: 'Gharnata', ar: 'غرناطة', en: 'Granada', fr: 'Grenade' },
          q: { en: 'The classical music of Tlemcen is called gharnati. Which city hides in this name?', fr: 'La musique savante de Tlemcen s’appelle gharnati. Quelle ville se cache dans ce nom ?' },
          a: [{ en: 'Granada', fr: 'Grenade' }, { en: 'Genoa', fr: 'Gênes' }],
          t: { en: 'An echo of Granada', fr: 'Un écho de Grenade' },
          f: { en: 'Gharnata is the Arabic name of Granada. With its lutes and violins, this music keeps the memory of al-Andalus alive on both sides of the sea.', fr: 'Gharnata est le nom arabe de Grenade. Avec ses luths et ses violons, cette musique garde vivante la mémoire d’al-Andalus.' }
        }
      ]
    },
    {
      id: 'kabylia', name: { en: 'Kabylia', fr: 'Kabylie' }, ar: 'القبائل', tf: 'ⵍⵇⴱⴰⵢⴻⵍ', x: 72, wear: { en: 'the striped scarf', fr: 'le foulard rayé' },
      line: { en: 'Mountain villages and olive trees', fr: 'Villages de montagne et oliviers' },
      look: { sky: ['#5AA9E6', '#E9F6E4'], floor: ['#CFE0A2', '#BDD289', '#E6F0C6'], plaster: '#F5EEDC', frame: '#FFFFFF', grout: '#DFD5BC', seat: ['#D93A2B', '#FFF1D6'], main: '#D93A2B' },
      cards: [
        {
          id: 'amazigh', w: { id: 'azul', lat: 'azul', tf: 'ⴰⵣⵓⵍ', en: 'hello (in Tamazight)', fr: 'bonjour (en tamazight)' },
          q: { en: 'The first people of North Africa call themselves Imazighen. It is often translated as…', fr: 'Les premiers habitants d’Afrique du Nord se nomment Imazighen. On traduit souvent ce nom par…' },
          a: [{ en: '“Free people”', fr: '« Hommes libres »' }, { en: '“People of the sand”', fr: '« Gens du sable »' }],
          t: { en: 'The free people', fr: 'Les hommes libres' },
          f: { en: 'You may know them as Berbers. Their language, Tamazight, has its own alphabet and has been an official language of Algeria since 2016.', fr: 'Tu les connais peut-être sous le nom de Berbères. Leur langue, le tamazight, a son propre alphabet et est langue officielle en Algérie depuis 2016.' }
        },
        {
          id: 'couscous', w: { id: 'seksu', lat: 'seksu', tf: 'ⵙⴽⵙⵓ', en: 'couscous', fr: 'couscous' },
          q: { en: 'In 2020, couscous joined UNESCO’s heritage list. Who asked for it?', fr: 'En 2020, le couscous entre au patrimoine de l’UNESCO. Qui l’a demandé ?' },
          a: [{ en: 'Four countries together', fr: 'Quatre pays ensemble' }, { en: 'One famous chef', fr: 'Un grand chef' }],
          t: { en: 'The dish that unites', fr: 'Le plat qui rassemble' },
          f: { en: 'Algeria, Mauritania, Morocco and Tunisia signed together. The word probably comes from Tamazight: seksu.', fr: 'L’Algérie, le Maroc, la Mauritanie et la Tunisie ont signé ensemble. Le mot vient probablement du tamazight : seksu.' }
        },
        {
          id: 'yennayer', w: { id: 'aseggas', lat: 'aseggas ameggaz', tf: 'ⴰⵙⴳⴳⴰⵙ ⴰⵎⴻⴳⴳⴰⵣ', en: 'happy new year', fr: 'bonne année' },
          q: { en: 'In January 2027, which year begins in the Amazigh calendar?', fr: 'En janvier 2027, quelle année commence dans le calendrier amazigh ?' },
          a: [{ en: '2977', fr: '2977' }, { en: '1977', fr: '1977' }],
          t: { en: 'Happy new year 2977', fr: 'Bonne année 2977' },
          f: { en: 'Yennayer, the Amazigh new year, falls on 12 January: a public holiday in Algeria since 2018. Add 950 to the usual year and you have the date.', fr: 'Yennayer, le nouvel an amazigh, tombe le 12 janvier : c’est férié en Algérie depuis 2018. Ajoute 950 à notre année et tu as la date.' }
        }
      ]
    },
    {
      id: 'bejaia', name: { en: 'Béjaïa', fr: 'Béjaïa' }, ar: 'بجاية', tf: 'ⴱⴳⴰⵢⴻⵜ', x: 84, wear: { en: 'a little candle', fr: 'une petite bougie' },
      line: { en: 'The port of candles and numbers', fr: 'Le port des bougies et des chiffres' },
      look: { sky: ['#2E8FE8', '#CDEBFB'], floor: ['#BFE3E4', '#A6D3D8', '#DDF3F2'], plaster: '#F0F0E2', frame: '#FFFFFF', grout: '#D3DAD0', seat: ['#1477C9', '#FFF3CF'], main: '#1477C9' },
      cards: [
        {
          id: 'candle', w: { id: 'chemaa', lat: 'chemâa', ar: 'شمعة', en: 'candle', fr: 'bougie' },
          q: { en: 'In French, a candle is “une bougie”. Where does the word come from?', fr: 'D’où vient le mot « bougie » ?' },
          a: [{ en: 'From a port in Algeria', fr: 'D’un port d’Algérie' }, { en: 'From a Mr Bougie', fr: 'D’un certain M. Bougie' }],
          t: { en: 'A city that lit up Europe', fr: 'La ville qui a éclairé l’Europe' },
          f: { en: 'Béjaïa, called Bougie in French, sold fine beeswax across the Mediterranean in the Middle Ages. Its name stuck to the candle.', fr: 'Béjaïa, Bougie en français, vendait au Moyen Âge une cire réputée dans toute la Méditerranée. Son nom est resté à la bougie.' }
        },
        {
          id: 'fibonacci', w: { id: 'sifr', lat: 'sifr', ar: 'صفر', en: 'zero', fr: 'zéro' },
          q: { en: 'Where did young Fibonacci learn the digits we use today?', fr: 'Où le jeune Fibonacci a-t-il appris les chiffres que nous utilisons ?' },
          a: [{ en: 'In Béjaïa, Algeria', fr: 'À Béjaïa, en Algérie' }, { en: 'In Athens, Greece', fr: 'À Athènes, en Grèce' }],
          t: { en: 'From 0 to 9, via Béjaïa', fr: 'De 0 à 9, en passant par Béjaïa' },
          f: { en: 'His father worked at the port. Fibonacci then spread these Hindu-Arabic digits in Europe with a book, in 1202. “Zero” and “cipher” both come from sifr.', fr: 'Son père travaillait au port. En 1202, son livre fait connaître ces chiffres indo-arabes en Europe. « Zéro » et « chiffre » viennent tous deux de sifr.' }
        },
        {
          id: 'macaque', w: { id: 'chadi', lat: 'chadi', ar: 'شادي', en: 'monkey', fr: 'singe' },
          q: { en: 'Wild monkeys live on Mount Gouraya, above Béjaïa. Where can you meet their cousins in Europe?', fr: 'Des singes sauvages vivent sur le mont Gouraya, au-dessus de Béjaïa. Où croiser leurs cousins en Europe ?' },
          a: [{ en: 'On the Rock of Gibraltar', fr: 'Sur le rocher de Gibraltar' }, { en: 'In the Swiss Alps', fr: 'Dans les Alpes suisses' }],
          t: { en: 'Cousins across the sea', fr: 'Des cousins de l’autre côté de la mer' },
          f: { en: 'They are Barbary macaques. They live in the mountains of Algeria and Morocco, and the group in Gibraltar are the only wild monkeys in Europe.', fr: 'Ce sont des macaques de Barbarie. Ils vivent dans les montagnes d’Algérie et du Maroc, et ceux de Gibraltar sont les seuls singes sauvages d’Europe.' }
        }
      ]
    },
    {
      id: 'constantine', name: { en: 'Constantine', fr: 'Constantine' }, ar: 'قسنطينة', x: 80, wear: { en: 'orange blossoms', fr: 'les fleurs d’oranger' },
      line: { en: 'The city of hanging bridges', fr: 'La ville des ponts suspendus' },
      look: { sky: ['#F58BA5', '#FFEBD9'], floor: ['#EACDB4', '#DDB99B', '#F8E4D2'], plaster: '#FAEEE0', frame: '#FFFFFF', grout: '#E8D3C0', seat: ['#A3214B', '#FFEFF2'], main: '#A3214B' },
      cards: [
        {
          id: 'bridge', w: { id: 'qantra', lat: 'qantra', ar: 'قنطرة', en: 'bridge', fr: 'pont' },
          q: { en: 'When it opened in 1912, the Sidi M’Cid bridge was…', fr: 'À son ouverture en 1912, le pont Sidi M’Cid était…' },
          a: [{ en: 'The highest in the world', fr: 'Le plus haut du monde' }, { en: 'The longest in the world', fr: 'Le plus long du monde' }],
          t: { en: '175 metres above the river', fr: '175 mètres au-dessus de la rivière' },
          f: { en: 'It hangs over the gorge of the Rhumel. It kept the record until 1929, when the Royal Gorge Bridge opened in Colorado.', fr: 'Il est suspendu au-dessus des gorges du Rhumel. Il a gardé son record jusqu’en 1929, à l’ouverture du Royal Gorge Bridge dans le Colorado.' }
        },
        {
          id: 'gandoura', w: { id: 'gandoura', lat: 'gandoura', ar: 'قندورة', en: 'dress', fr: 'robe' },
          q: { en: 'The gandoura of Constantine is a festive dress made of…', fr: 'La gandoura de Constantine est une robe de fête faite de…' },
          a: [{ en: 'Velvet and gold thread', fr: 'Velours et fil d’or' }, { en: 'Wool and feathers', fr: 'Laine et plumes' }],
          t: { en: 'Embroidered with gold', fr: 'Brodée d’or' },
          f: { en: 'Black or burgundy velvet, covered in golden embroidery. In 2024 the ceremonial costume of eastern Algeria joined UNESCO’s list.', fr: 'Du velours noir ou bordeaux, couvert de broderies dorées. En 2024, le costume de cérémonie de l’Est algérien est entré sur la liste de l’UNESCO.' }
        },
        {
          id: 'blossom', w: { id: 'zhar', lat: 'zhar', ar: 'زهر', en: 'blossom, and luck', fr: 'fleur, et chance' },
          q: { en: 'In Algerian, “zhar” is the orange blossom. It also means…', fr: 'En algérien, « zhar » désigne la fleur d’oranger. Il veut aussi dire…' },
          a: [{ en: 'Luck', fr: 'La chance' }, { en: 'Honey', fr: 'Le miel' }],
          t: { en: 'Luck smells of orange blossom', fr: 'La chance sent la fleur d’oranger' },
          f: { en: 'Every spring, families in Constantine distil orange blossom and roses in copper stills. The word may even have given us “hazard”.', fr: 'Chaque printemps, des familles de Constantine distillent la fleur d’oranger et la rose dans des alambics en cuivre. Le mot a peut-être même donné « hasard ».' }
        }
      ]
    },
    {
      id: 'timgad', name: { en: 'Timgad', fr: 'Timgad' }, ar: 'تيمقاد', x: 62, wear: { en: 'the laurel crown', fr: 'la couronne de laurier' },
      line: { en: 'A Roman city at the foot of the Aurès', fr: 'Une ville romaine au pied des Aurès' },
      look: { sky: ['#6FB7E9', '#FBF0D2'], floor: ['#E3D3B0', '#D2BF97', '#F3E8CE'], plaster: '#F5ECD9', frame: '#FFFFFF', grout: '#DDCFB2', seat: ['#8C5A33', '#FBEFD9'], main: '#A35F2A' },
      cards: [
        {
          id: 'timgad', w: { id: 'nelaabou', lat: 'nelaabou', ar: 'نلعبو', en: 'we play', fr: 'on joue' },
          q: { en: 'Carved in the forum of Timgad: “To hunt, to bathe, to play, to laugh…” How does it end?', fr: 'Gravé sur le forum de Timgad : « Chasser, se baigner, jouer, rire… » Quelle est la fin ?' },
          a: [{ en: '“…this is living”', fr: '« … c’est vivre »' }, { en: '“…is forbidden”', fr: '« … est interdit »' }],
          t: { en: 'They loved a quick game too', fr: 'Eux aussi aimaient jouer' },
          f: { en: 'The words form a Roman board game, cut into the paving stones. Timgad was founded by Emperor Trajan in the year 100.', fr: 'Ces mots forment un jeu de plateau romain, gravé dans le pavé. Timgad a été fondée par l’empereur Trajan en l’an 100.' }
        },
        {
          id: 'donkey', w: { id: 'hmar', lat: 'hmar', ar: 'حمار', en: 'donkey', fr: 'âne' },
          q: { en: 'The only Latin novel that survives whole was written by a man from Algeria. Its hero is turned into…', fr: 'Le seul roman latin conservé en entier est l’œuvre d’un homme né en Algérie. Son héros est changé en…' },
          a: [{ en: 'A donkey', fr: 'Âne' }, { en: 'A frog', fr: 'Grenouille' }],
          t: { en: 'The Golden Ass', fr: 'L’Âne d’or' },
          f: { en: 'Apuleius wrote it in the 2nd century. He was born in Madauros, today M’Daourouch, in eastern Algeria.', fr: 'Apulée l’a écrit au IIe siècle. Il est né à Madaure, aujourd’hui M’Daourouch, dans l’est de l’Algérie.' }
        },
        {
          id: 'augustine', w: { id: 'ktab', lat: 'ktab', ar: 'كتاب', en: 'book', fr: 'livre' },
          q: { en: 'Saint Augustine is one of the great thinkers of Christianity. Where was he born?', fr: 'Saint Augustin est l’un des grands penseurs du christianisme. Où est-il né ?' },
          a: [{ en: 'In today’s Algeria', fr: 'Dans l’Algérie d’aujourd’hui' }, { en: 'In Rome', fr: 'À Rome' }],
          t: { en: 'A thinker from Souk Ahras', fr: 'Un penseur de Souk Ahras' },
          f: { en: 'He was born in 354 in Thagaste, today Souk Ahras, and became bishop of Hippo, today Annaba. Pope Leo XIV went there in April 2026.', fr: 'Il est né en 354 à Thagaste, aujourd’hui Souk Ahras, et fut évêque d’Hippone, aujourd’hui Annaba. Le pape Léon XIV s’y est rendu en avril 2026.' }
        }
      ]
    },
    {
      id: 'ghardaia', name: { en: 'Ghardaïa', fr: 'Ghardaïa' }, ar: 'غرداية', x: 50, wear: { en: 'the wide straw hat', fr: 'le grand chapeau de paille' },
      line: { en: 'Five hill towns in the M’Zab valley', fr: 'Cinq villes perchées dans la vallée du M’Zab' },
      look: { sky: ['#F7B23B', '#FFF0C4'], floor: ['#F2D59B', '#E5C07C', '#FCEBC3'], plaster: '#F8ECD2', frame: '#FFFFFF', grout: '#E5D2A8', seat: ['#C9402B', '#FFF1CC'], main: '#C9402B' },
      cards: [
        {
          id: 'mzab', w: { id: 'ksar', lat: 'ksar', ar: 'قصر', en: 'fortified village', fr: 'village fortifié' },
          q: { en: 'Which famous modern architect was inspired by the M’Zab valley?', fr: 'Quel grand architecte moderne s’est inspiré de la vallée du M’Zab ?' },
          a: [{ en: 'Le Corbusier', fr: 'Le Corbusier' }, { en: 'Gustave Eiffel', fr: 'Gustave Eiffel' }],
          t: { en: 'Modern for a thousand years', fr: 'Modernes depuis mille ans' },
          f: { en: 'Five fortified towns climb their hills around a mosque, with simple shapes and shady streets. The valley has been a World Heritage Site since 1982.', fr: 'Cinq villes fortifiées grimpent sur leur colline autour d’une mosquée, avec des formes simples et des rues à l’ombre. Patrimoine mondial depuis 1982.' }
        },
        {
          id: 'dates', w: { id: 'nour', lat: 'nour', ar: 'نور', en: 'light', fr: 'lumière' },
          q: { en: 'Deglet Nour is the queen of dates. Its name is often translated as…', fr: 'La Deglet Nour est la reine des dattes. On traduit souvent son nom par…' },
          a: [{ en: '“Date of light”', fr: '« Datte de lumière »' }, { en: '“Finger of honey”', fr: '« Doigt de miel »' }],
          t: { en: 'The date of light', fr: 'La datte de lumière' },
          f: { en: 'Hold one up to the sun: it glows like amber. The most famous ones grow around Tolga, in the north of the Sahara.', fr: 'Regarde-la à contre-jour : elle brille comme de l’ambre. Les plus célèbres poussent autour de Tolga, au nord du Sahara.' }
        },
        {
          id: 'size', w: { id: 'sahra', lat: 'sahra', ar: 'صحراء', en: 'desert', fr: 'désert' },
          q: { en: 'How big is Algeria?', fr: 'L’Algérie est grande comme…' },
          a: [{ en: 'More than three times Texas', fr: 'Plus de quatre fois la France' }, { en: 'About the size of Florida', fr: 'La Bretagne' }],
          t: { en: 'The largest country in Africa', fr: 'Le plus grand pays d’Afrique' },
          f: { en: 'It covers 2.38 million km², and the Sahara takes up more than 80% of it. Most people live in the north, near the sea.', fr: 'Elle s’étend sur 2,38 millions de km², dont plus de 80 % de Sahara. La plupart des habitants vivent au nord, près de la mer.' }
        }
      ]
    },
    {
      id: 'timimoun', name: { en: 'Timimoun', fr: 'Timimoun' }, ar: 'تيميمون', x: 30, wear: { en: 'the light chèche', fr: 'le chèche clair' },
      line: { en: 'The red oasis', fr: 'L’oasis rouge' },
      look: { sky: ['#3E3A8C', '#F7A27B'], floor: ['#E59F72', '#D5895C', '#F3BC95'], plaster: '#F7E3D0', frame: '#FFFFFF', grout: '#E3C3A6', seat: ['#B23A1E', '#FFE6D3'], main: '#B23A1E' },
      cards: [
        {
          id: 'foggara', w: { id: 'ma', lat: 'ma', ar: 'ما', en: 'water', fr: 'eau' },
          q: { en: 'In the oasis, the water is shared between the gardens with…', fr: 'Dans l’oasis, l’eau est partagée entre les jardins avec…' },
          a: [{ en: 'A stone comb', fr: 'Un peigne en pierre' }, { en: 'A big bell', fr: 'Une grande cloche' }],
          t: { en: 'The comb that shares water', fr: 'Le peigne qui partage l’eau' },
          f: { en: 'Underground channels, the foggaras, bring the water in. A stone comb splits it so that every garden gets its share. UNESCO lists the water measurers’ know-how.', fr: 'Des galeries souterraines, les foggaras, amènent l’eau. Un peigne en pierre la divise pour que chaque jardin ait sa part. L’UNESCO protège le savoir des mesureurs d’eau.' }
        },
        {
          id: 'ahellil', w: { id: 'lila', lat: 'lila', ar: 'ليلة', en: 'night', fr: 'nuit' },
          q: { en: 'The ahellil is sung in a circle, shoulder to shoulder. How long can it last?', fr: 'L’ahellil se chante en cercle, épaule contre épaule. Combien de temps peut-il durer ?' },
          a: [{ en: 'Until dawn', fr: 'Jusqu’à l’aube' }, { en: 'Three minutes', fr: 'Trois minutes' }],
          t: { en: 'A song as long as the night', fr: 'Un chant long comme la nuit' },
          f: { en: 'Poetry, voices, a flute and clapping hands: the people of Gourara sing it at weddings and festivals. It is on UNESCO’s list.', fr: 'De la poésie, des voix, une flûte et des mains qui battent : les gens du Gourara le chantent aux mariages et aux fêtes. Il est inscrit à l’UNESCO.' }
        },
        {
          id: 'adobe', w: { id: 'toub', lat: 'toub', ar: 'طوب', en: 'mud brick', fr: 'brique de terre' },
          q: { en: 'The adobe houses of New Mexico got their name from…', fr: 'Les maisons en « adobe » du Nouveau-Mexique tirent leur nom…' },
          a: [{ en: 'An Arabic word', fr: 'D’un mot arabe' }, { en: 'A Spanish mason', fr: 'D’un maçon espagnol' }],
          t: { en: 'A brick that crossed the ocean', fr: 'Une brique qui a traversé l’océan' },
          f: { en: 'Arabic “toub”, the mud brick, became “adobe” in Spain and sailed to America. In Timimoun, whole streets are built with red earth.', fr: 'L’arabe « toub », la brique de terre, est devenu « adobe » en Espagne, puis a gagné l’Amérique. À Timimoun, des rues entières sont en terre rouge.' }
        }
      ]
    },
    {
      id: 'djanet', name: { en: 'Djanet', fr: 'Djanet' }, ar: 'جانت', tf: 'ⴶⴰⵏⴻⵜ', x: 76, wear: { en: 'the indigo tagelmust', fr: 'le tagelmust indigo' },
      line: { en: 'Under the stars of the Tassili', fr: 'Sous les étoiles du Tassili' },
      look: { sky: ['#141B52', '#8A5AA8'], floor: ['#E3A35E', '#D08C47', '#F2BF84'], plaster: '#F5E2C6', frame: '#FFFFFF', grout: '#DDBF98', seat: ['#2B3A9B', '#E7EAFF'], main: '#2B3A9B' },
      cards: [
        {
          id: 'giraffe', w: { id: 'zerafa', lat: 'zerafa', ar: 'زرافة', en: 'giraffe', fr: 'girafe' },
          q: { en: 'Thousands of years ago, the Sahara was…', fr: 'Il y a des milliers d’années, le Sahara était…' },
          a: [{ en: 'Green, with giraffes', fr: 'Vert, avec des girafes' }, { en: 'Under ice and snow', fr: 'Sous la glace et la neige' }],
          t: { en: 'When the Sahara was green', fr: 'Quand le Sahara était vert' },
          f: { en: 'The rocks of Tassili n’Ajjer hold more than 15,000 drawings and engravings: giraffes, herds, dancers. The word giraffe itself comes from Arabic.', fr: 'Les rochers du Tassili n’Ajjer portent plus de 15 000 dessins et gravures : girafes, troupeaux, danseurs. Le mot girafe vient lui aussi de l’arabe.' }
        },
        {
          id: 'imzad', w: { id: 'imzad', lat: 'imzad', tf: 'ⵉⵎⵣⴰⴷ', en: 'one-string fiddle', fr: 'violon à une corde' },
          q: { en: 'The imzad is the fiddle of the Tuareg. Who plays it?', fr: 'L’imzad est le violon des Touaregs. Qui en joue ?' },
          a: [{ en: 'Women', fr: 'Les femmes' }, { en: 'Camel drivers', fr: 'Les chameliers' }],
          t: { en: 'One string, one voice', fr: 'Une corde, une voix' },
          f: { en: 'A gourd, a skin, a single string: women play it while men sing or recite poems. UNESCO listed the art of the imzad in 2013.', fr: 'Une calebasse, une peau, une seule corde : les femmes en jouent, les hommes chantent ou disent des poèmes. Inscrit à l’UNESCO en 2013.' }
        },
        {
          id: 'fennec', w: { id: 'fanak', lat: 'fanak', ar: 'فنك', en: 'fennec', fr: 'fennec' },
          q: { en: 'Why does the fennec have such big ears?', fr: 'Pourquoi le fennec a-t-il de si grandes oreilles ?' },
          a: [{ en: 'To stay cool', fr: 'Pour rester au frais' }, { en: 'To look taller', fr: 'Pour paraître plus grand' }],
          t: { en: 'The smallest fox in the world', fr: 'Le plus petit renard du monde' },
          f: { en: 'Its ears let the heat out, and hear insects under the sand. “Les Fennecs” is also the nickname of Algeria’s football team. Thank you for playing with them!', fr: 'Ses oreilles évacuent la chaleur et entendent les insectes sous le sable. « Les Fennecs », c’est aussi le surnom de l’équipe d’Algérie. Merci d’avoir joué avec eux !' }
        }
      ]
    }
  ];

  /* ── Interface ── */
  const UI = {
    en: {
      title: 'Zelij Jam', loading: 'Cutting the tiles', play: 'Play', level: 'Level', next: 'Next', go: 'Let’s go', back: 'Back', close: 'Close', retry: 'Try again', resume: 'Resume', home: 'Map', restart: 'Restart the level',
      tapFennec: '{n} tiles! They fly to the flashing spaces of the same colour. Tap!', waitFirst: 'No space for this colour yet? It waits on a star. Tap it!', throws: 'This one opens new spaces. Watch: the one waiting goes by itself!', nice: 'That’s all! Just keep one star free. Your turn!', waits: 'No space for this colour yet: it waits on a star.', seats: 'Tiles left over? The fennec waits on a star. Keep some stars free!',
      wordsTip: 'Unglazed fennecs! Read the word to know the colour', sleepTip: 'This one is asleep. It wakes up after a few more tiles',
      rowTip: 'Only the first fennec of each line can go', full: 'All the stars are taken', failText: 'No free star left, and nobody can lay a tile.', oneMore: 'One more star', free: 'Free', retryHint: 'Tip: look at the flashing spaces. They show the colours you can lay right now.',
      guess: 'Your guess?', right: 'You got it!', wrong: 'Nice try! Now you know.', newWord: 'New word', passport: 'Passport', words: 'Words', cards: 'Discoveries', stamps: 'Stamps', daily: 'Mosaic of the day', dailyDone: 'Come back tomorrow', dailySub: 'A new one every day', endless: 'Endless journey',
      control: 'Passport check', means: 'What does it mean?', stampOk: 'Passport stamped!', stampText: 'Your next stop is open.', welcome: 'Welcome to', wearing: 'Here the fennecs wear', locked: 'Finish the mosaics above to get here',
      settings: 'Settings', sound: 'Sounds', music: 'Music', language: 'Language', reset: 'Start over from zero', resetSure: 'Erase all your progress?', yesErase: 'Erase everything', cancel: 'Cancel', credits: 'Facts checked against UNESCO, encyclopedias and museum pages.',
      seatB: 'Extra star', shuffleB: 'Shuffle', masterB: 'Maâlem', seatD: 'One more star to wait on, for this level', shuffleD: 'Deals the queue again, in a winning order', masterD: 'The master lays all the tiles of a waiting fennec, anywhere', newHelp: 'New help', atLevel: 'Level', noDates: 'Not enough dates', nobody: 'No fennec is waiting',
      dates: 'dates', share: 'Share', colours: 'Colour words', emptyWords: 'Finish a mosaic to learn your first word', rank: ['Apprentice', 'Craftsperson', 'Maâlem'], finished: 'The journey is complete', finishedText: '30 mosaics, 10 stamps, 37 words. You can call yourself a maâlem!', share: 'Share', copied: 'Copied', paused: 'Pause', reviewQ: 'Do you remember?', of: 'of', noGL: 'This phone or browser cannot show 3D. Try another browser to play Zelij Jam.', done: 'Done', tapSkip: 'Tap to continue', seeColours: 'See the colour words'
    },
    fr: {
      title: 'Zelij Jam', loading: 'On taille les carreaux', play: 'Jouer', level: 'Niveau', next: 'Suivant', go: 'C’est parti', back: 'Retour', close: 'Fermer', retry: 'Réessayer', resume: 'Reprendre', home: 'Carte', restart: 'Recommencer le niveau',
      tapFennec: '{n} carreaux ! Ils vont tout seuls sur les cases de sa couleur qui clignotent. Touche-le !', waitFirst: 'Pas encore de case pour cette couleur ? Il attend sur une étoile. Touche-le !', throws: 'Celui-ci ouvre de nouvelles cases. Regarde : celui qui attend part tout seul !', nice: 'C’est tout ! Garde juste une étoile libre. À toi !', waits: 'Pas encore de case pour cette couleur : il attend sur une étoile.', seats: 'Il reste des carreaux ? Le fennec attend sur une étoile. Garde des étoiles libres !',
      wordsTip: 'Des fennecs sans émail ! Lis le mot pour connaître la couleur', sleepTip: 'Celui-ci dort. Il se réveille après quelques carreaux',
      rowTip: 'Seul le premier de chaque file peut partir', full: 'Toutes les étoiles sont prises', failText: 'Plus d’étoile libre, et personne ne peut poser.', oneMore: 'Une étoile de plus', free: 'Gratuit', retryHint: 'Astuce : regarde les cases qui clignotent. Elles montrent les couleurs qu’on peut poser tout de suite.',
      guess: 'À ton avis ?', right: 'Bien vu !', wrong: 'Bien essayé ! Maintenant tu sais.', newWord: 'Nouveau mot', passport: 'Passeport', words: 'Mots', cards: 'Découvertes', stamps: 'Tampons', daily: 'Mosaïque du jour', dailyDone: 'Reviens demain', dailySub: 'Une nouvelle chaque jour', endless: 'Voyage sans fin',
      control: 'Contrôle du passeport', means: 'Qu’est-ce que ça veut dire ?', stampOk: 'Passeport tamponné !', stampText: 'L’étape suivante est ouverte.', welcome: 'Bienvenue à', wearing: 'Ici, les fennecs portent', locked: 'Termine les mosaïques d’avant pour arriver ici',
      settings: 'Réglages', sound: 'Sons', music: 'Musique', language: 'Langue', reset: 'Tout recommencer à zéro', resetSure: 'Effacer toute ta progression ?', yesErase: 'Tout effacer', cancel: 'Annuler', credits: 'Faits vérifiés auprès de l’UNESCO, d’encyclopédies et de musées.',
      seatB: 'Étoile en plus', shuffleB: 'Mélanger', masterB: 'Maâlem', seatD: 'Une étoile de plus pour attendre, dans ce niveau', shuffleD: 'Redistribue la file dans un ordre gagnant', masterD: 'Le maître pose tous les carreaux d’un fennec qui attend, n’importe où', newHelp: 'Nouvelle aide', atLevel: 'Niveau', noDates: 'Pas assez de dattes', nobody: 'Aucun fennec n’attend',
      dates: 'dattes', share: 'Partager', colours: 'Les couleurs', emptyWords: 'Termine une mosaïque pour apprendre ton premier mot', rank: ['Apprenti', 'Artisan', 'Maâlem'], finished: 'Le voyage est complet', finishedText: '30 mosaïques, 10 tampons, 37 mots. Te voilà maâlem !', share: 'Partager', copied: 'Copié', paused: 'Pause', reviewQ: 'Tu t’en souviens ?', of: 'sur', noGL: 'Ce téléphone ou ce navigateur n’affiche pas la 3D. Essaie un autre navigateur pour jouer à Zelij Jam.', done: 'Terminé', tapSkip: 'Touche pour continuer', seeColours: 'Voir les mots des couleurs'
    }
  };

  const VOICES = [];
  const CARDS = [].concat(...STOPS.map((s, i) => s.cards.map(c => ({ ...c, stop: i }))));
  root.ZContent = { STOPS, CARDS, COLOR_WORDS, SAY, UI, VOICES };
})(typeof globalThis !== 'undefined' ? globalThis : window);
