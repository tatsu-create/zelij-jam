/* content.js — everything the player reads: the journey, the 30 discoveries, the words, the interface.
   Five languages: English, French, Spanish, German, Italian. Facts are sourced in README.md.
   To add a voice later: record a word, save it as voice/<word id>.mp3 and add its id to VOICES. */
(function (root) {
  'use strict';

  /* ── Colour words, taught by the fennecs themselves ── */
  const COLOR_WORDS = {
    b: { id: 'zreq', lat: 'zreq', ar: 'زرق', en: 'blue', fr: 'bleu', es: 'azul', de: 'blau', it: 'blu' },
    g: { id: 'khder', lat: 'khder', ar: 'خضر', en: 'green', fr: 'vert', es: 'verde', de: 'grün', it: 'verde' },
    y: { id: 'sfer', lat: 'sfer', ar: 'صفر', en: 'yellow', fr: 'jaune', es: 'amarillo', de: 'gelb', it: 'giallo' },
    r: { id: 'hmer', lat: 'hmer', ar: 'حمر', en: 'red', fr: 'rouge', es: 'rojo', de: 'rot', it: 'rosso' },
    w: { id: 'byed', lat: 'byed', ar: 'بيض', en: 'white', fr: 'blanc', es: 'blanco', de: 'weiß', it: 'bianco' },
    k: { id: 'khel', lat: 'k’hel', ar: 'كحل', en: 'black', fr: 'noir', es: 'negro', de: 'schwarz', it: 'nero' },
    o: { id: 'tchini', lat: 'tchini', ar: 'تشيني', en: 'orange', fr: 'orange', es: 'naranja', de: 'orange', it: 'arancione' }
  };

  /* ── Little words of the game, said the Algerian way ── */
  const SAY = {
    ayya: { lat: 'Ayya!', ar: 'أيا!', en: 'let’s go', fr: 'allez', es: 'vamos', de: 'los', it: 'andiamo' },
    mlih: { lat: 'Mlih!', ar: 'مليح!', en: 'good', fr: 'bien', es: 'bien', de: 'gut', it: 'bene' },
    chbab: { lat: 'Chbab!', ar: 'شباب!', en: 'lovely', fr: 'très beau', es: 'precioso', de: 'wunderschön', it: 'bellissimo' },
    hayel: { lat: 'Hayel!', ar: 'هايل!', en: 'amazing', fr: 'génial', es: 'genial', de: 'großartig', it: 'fantastico' },
    waer: { lat: 'Waer!', ar: 'واعر!', en: 'awesome', fr: 'trop fort', es: 'increíble', de: 'der Hammer', it: 'fortissimo' },
    zid: { lat: 'Zid!', ar: 'زيد!', en: 'keep going', fr: 'continue', es: 'sigue', de: 'weiter so', it: 'continua' },
    rodbalek: { lat: 'Rod balek!', ar: 'رد بالك!', en: 'watch out', fr: 'attention', es: 'cuidado', de: 'pass auf', it: 'attenzione' },
    maalich: { lat: 'Maalich!', ar: 'معليش!', en: 'never mind', fr: 'c’est pas grave', es: 'no pasa nada', de: 'macht nichts', it: 'non fa niente' },
    essaha: { lat: 'Yaatik essaha!', ar: 'يعطيك الصحة!', en: 'well done', fr: 'bravo', es: 'bravo', de: 'gut gemacht', it: 'bravo' },
    sahit: { lat: 'Sahit!', ar: 'صحيت!', en: 'thanks, well done', fr: 'merci, bien joué', es: 'gracias, bien hecho', de: 'danke, gut gemacht', it: 'grazie, ben fatto' },
    bsahtek: { lat: 'Bsahtek!', ar: 'بصحتك!', en: 'enjoy it', fr: 'profites-en bien', es: 'que lo disfrutes', de: 'viel Freude damit', it: 'goditelo' },
    marhba: { lat: 'Marhba!', ar: 'مرحبا!', en: 'welcome', fr: 'bienvenue', es: 'te damos la bienvenida', de: 'willkommen', it: 'benvenuti' },
    kamel: { lat: 'Kamel!', ar: 'كامل!', en: 'complete', fr: 'complet', es: 'completo', de: 'vollständig', it: 'completo' }
  };

  /* ── The journey ──
     look: sky (top, horizon), floor (base, star, line), plaster, frame, grout, seat (rim, heart), main colour of the stop.
     cards: q question, a [right, wrong], t title, f fact, w word. */
  const STOPS = [
    {
      id: 'algiers', name: { en: 'Algiers', fr: 'Alger', es: 'Argel', de: 'Algier', it: 'Algeri' }, ar: 'الجزائر', x: 52, wear: { en: 'the red chechia', fr: 'la chéchia rouge', es: 'la chechia roja', de: 'die rote Chechia', it: 'la chechia rossa' },
      line: { en: 'The white city above the sea', fr: 'La ville blanche au-dessus de la mer', es: 'La ciudad blanca sobre el mar', de: 'Die weiße Stadt über dem Meer', it: 'La città bianca sopra il mare' },
      look: { sky: ['#4FB9EC', '#D8F4FA'], floor: ['#EFD9AE', '#E5CA96', '#F9EBCD'], plaster: '#F6ECDA', frame: '#FFFFFF', grout: '#E2D3B8', seat: ['#2563EB', '#EAF1FF'], main: '#2563EB' },
      cards: [
        {
          id: 'khatem', w: { id: 'khatem', lat: 'khatem', ar: 'خاتم', en: 'ring, seal', fr: 'bague, sceau', es: 'anillo, sello', de: 'Ring, Siegel', it: 'anello, sigillo' },
          q: { en: 'How do you draw this eight-pointed star?', fr: 'Comment dessine-t-on cette étoile à huit branches ?', es: '¿Cómo se dibuja esta estrella de ocho puntas?', de: 'Wie zeichnet man diesen achtzackigen Stern?', it: 'Come si disegna questa stella a otto punte?' },
          a: [{ en: 'Two squares, one of them turned', fr: 'Deux carrés, dont un tourné', es: 'Dos cuadrados, uno de ellos girado', de: 'Zwei Quadrate, eins davon gedreht', it: 'Due quadrati, uno dei quali ruotato' }, { en: 'Eight triangles in a ring', fr: 'Huit triangles en cercle', es: 'Ocho triángulos en círculo', de: 'Acht Dreiecke im Kreis', it: 'Otto triangoli in cerchio' }],
          t: { en: 'A star made of two squares', fr: 'Une étoile faite de deux carrés', es: 'Una estrella hecha de dos cuadrados', de: 'Ein Stern aus zwei Quadraten', it: 'Una stella fatta di due quadrati' },
          f: { en: 'It is called the khatem, the seal. Turn a square by 45° over its twin and you hold the key to countless zellij patterns.', fr: 'On l’appelle le khatem, le sceau. Tourne un carré de 45° sur son jumeau : tu tiens la clé d’innombrables motifs de zellige.', es: 'Se llama khatem, el sello. Gira un cuadrado 45° sobre su gemelo y tendrás la clave de innumerables motivos de zellige.', de: 'Er heißt Khatem, das Siegel. Dreh ein Quadrat um 45° über seinem Zwilling, und du hast den Schlüssel zu unzähligen Zellij-Mustern.', it: 'Si chiama khatem, il sigillo. Ruota un quadrato di 45° sul suo gemello e avrai la chiave di innumerevoli motivi di zellige.' }
        },
        {
          id: 'casbah', w: { id: 'dar', lat: 'dar', ar: 'دار', en: 'house', fr: 'maison', es: 'casa', de: 'Haus', it: 'casa' },
          q: { en: 'From the street, a house in the Casbah of Algiers looks…', fr: 'Vue de la rue, une maison de la Casbah d’Alger est…', es: 'Vista desde la calle, una casa de la Casba de Argel parece…', de: 'Von der Straße aus wirkt ein Haus in der Kasbah von Algier…', it: 'Vista dalla strada, una casa della Casbah di Algeri è…' },
          a: [{ en: 'Plain, with few windows', fr: 'Toute simple, presque sans fenêtres', es: 'Sencilla, casi sin ventanas', de: 'Schlicht, fast ohne Fenster', it: 'Semplice, quasi senza finestre' }, { en: 'Covered in coloured tiles', fr: 'Couverte de carreaux colorés', es: 'Cubierta de azulejos de colores', de: 'Mit bunten Fliesen bedeckt', it: 'Coperta di piastrelle colorate' }],
          t: { en: 'The beauty is inside', fr: 'La beauté est à l’intérieur', es: 'La belleza está dentro', de: 'Die Schönheit liegt innen', it: 'La bellezza è dentro' },
          f: { en: 'Behind plain walls, the rooms open onto a tiled courtyard. In the palaces of Algiers, tiles came from as far as Delft, Italy and Spain.', fr: 'Derrière des murs simples, les pièces donnent sur une cour carrelée. Dans les palais d’Alger, des carreaux venaient même de Delft, d’Italie et d’Espagne.', es: 'Tras unos muros sencillos, las habitaciones dan a un patio con azulejos. A los palacios de Argel llegaban azulejos incluso de Delft, Italia y España.', de: 'Hinter schlichten Mauern öffnen sich die Zimmer zu einem gefliesten Innenhof. In die Paläste von Algier kamen Fliesen sogar aus Delft, Italien und Spanien.', it: 'Dietro muri semplici, le stanze danno su un cortile piastrellato. Nei palazzi di Algeri arrivavano piastrelle perfino da Delft, dall’Italia e dalla Spagna.' }
        },
        {
          id: 'chaabi', w: { id: 'chaabi', lat: 'chaâbi', ar: 'شعبي', en: 'of the people', fr: 'populaire', es: 'popular, del pueblo', de: 'volkstümlich', it: 'popolare' },
          q: { en: 'Chaâbi is the soul music of the Casbah. Its name means…', fr: 'Le chaâbi est la musique de la Casbah. Son nom veut dire…', es: 'El chaâbi es la música del alma de la Casba. Su nombre significa…', de: 'Chaâbi ist die Seelenmusik der Kasbah. Der Name bedeutet…', it: 'Il chaâbi è la musica dell’anima della Casbah. Il suo nome significa…' },
          a: [{ en: '“Of the people”', fr: '« Du peuple »', es: '«Del pueblo»', de: '„Aus dem Volk“', it: '«Del popolo»' }, { en: '“Of the sea”', fr: '« De la mer »', es: '«Del mar»', de: '„Aus dem Meer“', it: '«Del mare»' }],
          t: { en: 'A song you may already know', fr: 'Une chanson que tu connais peut-être', es: 'Una canción que quizá ya conoces', de: 'Ein Lied, das du vielleicht kennst', it: 'Una canzone che forse conosci già' },
          f: { en: '“Ya Rayah”, a worldwide hit for Rachid Taha in the 1990s, is a chaâbi song about exile, written in 1973 by Dahmane El Harrachi.', fr: '« Ya Rayah », tube mondial de Rachid Taha dans les années 90, est une chanson chaâbi sur l’exil, écrite en 1973 par Dahmane El Harrachi.', es: '«Ya Rayah», éxito mundial de Rachid Taha en los años 90, es una canción chaâbi sobre el exilio, escrita en 1973 por Dahmane El Harrachi.', de: '„Ya Rayah“, in den 1990ern ein Welthit von Rachid Taha, ist ein Chaâbi-Lied über das Exil, 1973 geschrieben von Dahmane El Harrachi.', it: '«Ya Rayah», successo mondiale di Rachid Taha negli anni ’90, è una canzone chaâbi sull’esilio, scritta nel 1973 da Dahmane El Harrachi.' }
        }
      ]
    },
    {
      id: 'oran', name: { en: 'Oran', fr: 'Oran', es: 'Orán', de: 'Oran', it: 'Orano' }, ar: 'وهران', x: 25, wear: { en: 'raï star sunglasses', fr: 'les lunettes de star du raï', es: 'las gafas de sol de estrella del raï', de: 'die Sonnenbrille der Raï-Stars', it: 'gli occhiali da sole da star del raï' },
      line: { en: 'Sunsets, clementines and raï', fr: 'Couchers de soleil, clémentines et raï', es: 'Atardeceres, clementinas y raï', de: 'Sonnenuntergänge, Clementinen und Raï', it: 'Tramonti, clementine e raï' },
      look: { sky: ['#FF8F5C', '#FFE3AE'], floor: ['#F6D0A0', '#EDBC85', '#FFE6C4'], plaster: '#FBEBD6', frame: '#FFFFFF', grout: '#EBD2B2', seat: ['#F0641E', '#FFF0DE'], main: '#F0641E' },
      cards: [
        {
          id: 'clementine', w: { id: 'tchina', lat: 'tchina', ar: 'تشينة', en: 'orange (the fruit)', fr: 'orange (le fruit)', es: 'naranja (la fruta)', de: 'Orange (die Frucht)', it: 'arancia (il frutto)' },
          q: { en: 'Where was the clementine born?', fr: 'Où est née la clémentine ?', es: '¿Dónde nació la clementina?', de: 'Woher kommt die Clementine?', it: 'Dove è nata la clementina?' },
          a: [{ en: 'In an orphanage near Oran', fr: 'Dans un orphelinat près d’Oran', es: 'En un orfanato cerca de Orán', de: 'Aus einem Waisenhaus bei Oran', it: 'In un orfanotrofio vicino a Orano' }, { en: 'In an orchard in Florida', fr: 'Dans un verger de Floride', es: 'En un huerto de Florida', de: 'Aus einem Obstgarten in Florida', it: 'In un frutteto della Florida' }],
          t: { en: 'Brother Clément’s fruit', fr: 'Le fruit du frère Clément', es: 'La fruta del hermano Clément', de: 'Die Frucht von Bruder Clément', it: 'Il frutto di fratel Clément' },
          f: { en: 'It appeared at the orphanage of Misserghin, where Brother Clément grew the trees. In 1902 the new fruit was named after him.', fr: 'Elle est apparue à l’orphelinat de Misserghin, où le frère Clément cultivait les arbres. En 1902, on a donné son nom au nouveau fruit.', es: 'Apareció en el orfanato de Misserghin, donde el hermano Clément cuidaba los árboles. En 1902 dieron su nombre a la nueva fruta.', de: 'Sie tauchte im Waisenhaus von Misserghin auf, wo Bruder Clément die Bäume pflegte. 1902 wurde die neue Frucht nach ihm benannt.', it: 'È apparsa nell’orfanotrofio di Misserghin, dove fratel Clément coltivava gli alberi. Nel 1902 il nuovo frutto prese il suo nome.' }
        },
        {
          id: 'rai', w: { id: 'rai', lat: 'raï', ar: 'راي', en: 'opinion', fr: 'opinion', es: 'opinión', de: 'Meinung', it: 'opinione' },
          q: { en: 'What does “raï” mean?', fr: 'Que veut dire « raï » ?', es: '¿Qué significa «raï»?', de: 'Was bedeutet „Raï“?', it: 'Che cosa vuol dire «raï»?' },
          a: [{ en: 'Opinion', fr: 'Opinion', es: 'Opinión', de: 'Meinung', it: 'Opinione' }, { en: 'Party', fr: 'Fête', es: 'Fiesta', de: 'Feier', it: 'Festa' }],
          t: { en: 'Singing what you think', fr: 'Chanter ce qu’on pense', es: 'Cantar lo que piensas', de: 'Singen, was man denkt', it: 'Cantare ciò che si pensa' },
          f: { en: 'Raï grew up around Oran, with singers who speak their mind. Since 2022 this popular song of Algeria has been on UNESCO’s heritage list.', fr: 'Le raï a grandi autour d’Oran, avec des chanteurs qui disent ce qu’ils pensent. Depuis 2022, ce chant populaire d’Algérie est inscrit à l’UNESCO.', es: 'El raï creció en torno a Orán, con cantantes que dicen lo que piensan. Desde 2022, este canto popular de Argelia está en la lista de la UNESCO.', de: 'Der Raï wuchs rund um Oran heran, mit Stimmen, die sagen, was sie denken. Seit 2022 steht dieser populäre Gesang Algeriens auf der UNESCO-Liste.', it: 'Il raï è cresciuto intorno a Orano, con cantanti che dicono quello che pensano. Dal 2022 questo canto popolare d’Algeria è nella lista dell’UNESCO.' }
        },
        {
          id: 'elkader', w: { id: 'emir', lat: 'emir', ar: 'أمير', en: 'prince, commander', fr: 'prince, commandant', es: 'príncipe, comandante', de: 'Fürst, Befehlshaber', it: 'principe, comandante' },
          q: { en: 'Elkader is a small town in Iowa, USA. Who is it named after?', fr: 'Elkader est une petite ville de l’Iowa, aux États-Unis. D’où vient son nom ?', es: 'Elkader es un pueblo de Iowa, en Estados Unidos. ¿De quién toma su nombre?', de: 'Elkader ist eine Kleinstadt in Iowa, USA. Nach wem ist sie benannt?', it: 'Elkader è una cittadina dell’Iowa, negli Stati Uniti. Da chi prende il nome?' },
          a: [{ en: 'An Algerian hero', fr: 'D’un héros algérien', es: 'De un héroe argelino', de: 'Nach einem algerischen Helden', it: 'Da un eroe algerino' }, { en: 'A French explorer', fr: 'D’un explorateur français', es: 'De un explorador francés', de: 'Nach einem französischen Entdecker', it: 'Da un esploratore francese' }],
          t: { en: 'An Algerian emir in Iowa', fr: 'Un émir algérien dans l’Iowa', es: 'Un emir argelino en Iowa', de: 'Ein algerischer Emir in Iowa', it: 'Un emiro algerino nell’Iowa' },
          f: { en: 'In the 1840s, the founders admired Emir Abdelkader, who resisted the French conquest of Algeria. “Admiral” also comes from the word emir.', fr: 'Dans les années 1840, ses fondateurs admiraient l’émir Abdelkader, qui résistait à la conquête française. Le mot « amiral » vient lui aussi d’émir.', es: 'En la década de 1840, sus fundadores admiraban al emir Abdelkader, que resistía a la conquista francesa. «Almirante» también viene de emir.', de: 'In den 1840ern bewunderten die Gründer Emir Abdelkader, der sich der französischen Eroberung Algeriens widersetzte. Auch „Admiral“ kommt vom Wort Emir.', it: 'Negli anni 1840 i fondatori ammiravano l’emiro Abdelkader, che resisteva alla conquista francese. Anche «ammiraglio» viene dalla parola emiro.' }
        }
      ]
    },
    {
      id: 'tlemcen', name: { en: 'Tlemcen', fr: 'Tlemcen', es: 'Tremecén', de: 'Tlemcen', it: 'Tlemcen' }, ar: 'تلمسان', x: 20, wear: { en: 'the golden wedding cone', fr: 'le cône doré des mariées', es: 'el cono dorado de las novias', de: 'den goldenen Brautkegel', it: 'il cono dorato delle spose' },
      line: { en: 'Palaces, zellij and brides in gold', fr: 'Palais, zellige et mariées en or', es: 'Palacios, zellige y novias de oro', de: 'Paläste, Zellij und Bräute in Gold', it: 'Palazzi, zellige e spose in oro' },
      look: { sky: ['#1FA99B', '#D7F5E4'], floor: ['#E9DDB4', '#D8CB9A', '#F6EFD0'], plaster: '#F4EFDA', frame: '#FFFFFF', grout: '#DDD5B6', seat: ['#0C8A6A', '#E4F8EE'], main: '#0C8A6A' },
      cards: [
        {
          id: 'zellij', w: { id: 'maalem', lat: 'maâlem', ar: 'معلم', en: 'master craftsman', fr: 'maître artisan', es: 'maestro artesano', de: 'Handwerksmeister', it: 'maestro artigiano' },
          q: { en: 'How do zellij tiles get their shape?', fr: 'Comment les carreaux de zellige prennent-ils leur forme ?', es: '¿Cómo se da forma a los azulejos de zellige?', de: 'Wie bekommen Zellij-Fliesen ihre Form?', it: 'Come prendono forma le piastrelle di zellige?' },
          a: [{ en: 'Chipped by hand, one by one', fr: 'Taillés à la main, un par un', es: 'Se tallan a mano, uno a uno', de: 'Von Hand gehauen, eine nach der anderen', it: 'Tagliate a mano, una per una' }, { en: 'Poured into star-shaped moulds', fr: 'Coulés dans des moules en étoile', es: 'Se vierten en moldes de estrella', de: 'In Sternformen gegossen', it: 'Colate in stampi a stella' }],
          t: { en: 'A hammer, a tile, a lot of patience', fr: 'Un marteau, un carreau, de la patience', es: 'Un martillo, un azulejo, mucha paciencia', de: 'Ein Hammer, eine Fliese, viel Geduld', it: 'Un martello, una piastrella, tanta pazienza' },
          f: { en: 'Each piece is chipped out of a glazed square. In the 1300s Tlemcen was a great centre of this art, shared by the whole Maghreb and al-Andalus.', fr: 'Chaque pièce est taillée dans un carré émaillé. Au XIVe siècle, Tlemcen était un grand centre de cet art partagé par tout le Maghreb et al-Andalus.', es: 'Cada pieza se talla en un cuadrado esmaltado. En el siglo XIV, Tremecén era un gran centro de este arte, compartido por todo el Magreb y al-Ándalus.', de: 'Jedes Stück wird aus einem glasierten Quadrat gehauen. Im 14. Jahrhundert war Tlemcen ein großes Zentrum dieser Kunst, die der ganze Maghreb und al-Andalus teilten.', it: 'Ogni pezzo è tagliato da un quadrato smaltato. Nel Trecento Tlemcen era un grande centro di quest’arte, condivisa da tutto il Maghreb e da al-Andalus.' }
        },
        {
          id: 'chedda', w: { id: 'aroussa', lat: 'aroussa', ar: 'عروسة', en: 'bride', fr: 'mariée', es: 'novia', de: 'Braut', it: 'sposa' },
          q: { en: 'What is the chedda of Tlemcen?', fr: 'Qu’est-ce que la chedda de Tlemcen ?', es: '¿Qué es la chedda de Tremecén?', de: 'Was ist die Chedda von Tlemcen?', it: 'Che cos’è la chedda di Tlemcen?' },
          a: [{ en: 'A wedding costume', fr: 'Un costume de mariage', es: 'Un traje de boda', de: 'Eine Hochzeitstracht', it: 'Un costume da sposa' }, { en: 'A festive cake', fr: 'Un gâteau de fête', es: 'Un pastel de fiesta', de: 'Ein Festkuchen', it: 'Un dolce delle feste' }],
          t: { en: 'Dressed like a queen', fr: 'Habillée comme une reine', es: 'Vestida como una reina', de: 'Gekleidet wie eine Königin', it: 'Vestita come una regina' },
          f: { en: 'Golden silk, a tall crown and rows upon rows of pearls: brides of Tlemcen wear one of the most dazzling costumes on UNESCO’s list (2012).', fr: 'Soie dorée, haute coiffe et rangées de perles : les mariées de Tlemcen portent l’un des plus beaux costumes inscrits à l’UNESCO (2012).', es: 'Seda dorada, corona alta e hileras de perlas: las novias de Tremecén llevan uno de los trajes más deslumbrantes de la lista de la UNESCO (2012).', de: 'Goldene Seide, eine hohe Krone und Reihen von Perlen: Bräute in Tlemcen tragen eine der prächtigsten Trachten auf der UNESCO-Liste (2012).', it: 'Seta dorata, un’alta corona e file di perle: le spose di Tlemcen portano uno dei costumi più splendidi della lista UNESCO (2012).' }
        },
        {
          id: 'gharnati', w: { id: 'gharnata', lat: 'Gharnata', ar: 'غرناطة', en: 'Granada', fr: 'Grenade', es: 'Granada', de: 'Granada', it: 'Granada' },
          q: { en: 'The classical music of Tlemcen is called gharnati. Which city hides in this name?', fr: 'La musique savante de Tlemcen s’appelle gharnati. Quelle ville se cache dans ce nom ?', es: 'La música clásica de Tremecén se llama gharnati. ¿Qué ciudad se esconde en ese nombre?', de: 'Die klassische Musik von Tlemcen heißt Gharnati. Welche Stadt steckt in diesem Namen?', it: 'La musica classica di Tlemcen si chiama gharnati. Quale città si nasconde in questo nome?' },
          a: [{ en: 'Granada', fr: 'Grenade', es: 'Granada', de: 'Granada', it: 'Granada' }, { en: 'Genoa', fr: 'Gênes', es: 'Génova', de: 'Genua', it: 'Genova' }],
          t: { en: 'An echo of Granada', fr: 'Un écho de Grenade', es: 'Un eco de Granada', de: 'Ein Echo aus Granada', it: 'Un’eco di Granada' },
          f: { en: 'Gharnata is the Arabic name of Granada. With its lutes and violins, this music keeps the memory of al-Andalus alive on both sides of the sea.', fr: 'Gharnata est le nom arabe de Grenade. Avec ses luths et ses violons, cette musique garde vivante la mémoire d’al-Andalus.', es: 'Gharnata es el nombre árabe de Granada. Con sus laúdes y violines, esta música mantiene viva la memoria de al-Ándalus a ambos lados del mar.', de: 'Gharnata ist der arabische Name von Granada. Mit Lauten und Geigen hält diese Musik die Erinnerung an al-Andalus auf beiden Seiten des Meeres lebendig.', it: 'Gharnata è il nome arabo di Granada. Con liuti e violini, questa musica tiene viva la memoria di al-Andalus sulle due sponde del mare.' }
        }
      ]
    },
    {
      id: 'kabylia', name: { en: 'Kabylia', fr: 'Kabylie', es: 'Cabilia', de: 'Kabylei', it: 'Cabilia' }, ar: 'القبائل', tf: 'ⵍⵇⴱⴰⵢⴻⵍ', x: 72, wear: { en: 'the striped scarf', fr: 'le foulard rayé', es: 'el pañuelo de rayas', de: 'das gestreifte Tuch', it: 'il foulard a righe' },
      line: { en: 'Mountain villages and olive trees', fr: 'Villages de montagne et oliviers', es: 'Pueblos de montaña y olivos', de: 'Bergdörfer und Olivenbäume', it: 'Villaggi di montagna e ulivi' },
      look: { sky: ['#5AA9E6', '#E9F6E4'], floor: ['#CFE0A2', '#BDD289', '#E6F0C6'], plaster: '#F5EEDC', frame: '#FFFFFF', grout: '#DFD5BC', seat: ['#D93A2B', '#FFF1D6'], main: '#D93A2B' },
      cards: [
        {
          id: 'amazigh', w: { id: 'azul', lat: 'azul', tf: 'ⴰⵣⵓⵍ', en: 'hello (in Tamazight)', fr: 'bonjour (en tamazight)', es: 'hola (en tamazight)', de: 'hallo (auf Tamazight)', it: 'ciao (in tamazight)' },
          q: { en: 'The first people of North Africa call themselves Imazighen. It is often translated as…', fr: 'Les premiers habitants d’Afrique du Nord se nomment Imazighen. On traduit souvent ce nom par…', es: 'Los primeros habitantes del norte de África se llaman a sí mismos imazighen. Suele traducirse como…', de: 'Die ersten Bewohner Nordafrikas nennen sich Imazighen. Oft übersetzt man das mit…', it: 'I primi abitanti del Nord Africa chiamano sé stessi Imazighen. Spesso si traduce con…' },
          a: [{ en: '“Free people”', fr: '« Hommes libres »', es: '«Gente libre»', de: '„Freie Menschen“', it: '«Gente libera»' }, { en: '“People of the sand”', fr: '« Gens du sable »', es: '«Gente de la arena»', de: '„Menschen des Sandes“', it: '«Gente della sabbia»' }],
          t: { en: 'The free people', fr: 'Les hommes libres', es: 'La gente libre', de: 'Die freien Menschen', it: 'La gente libera' },
          f: { en: 'You may know them as Berbers. Their language, Tamazight, has its own alphabet and has been an official language of Algeria since 2016.', fr: 'Tu les connais peut-être sous le nom de Berbères. Leur langue, le tamazight, a son propre alphabet et est langue officielle en Algérie depuis 2016.', es: 'Quizá los conozcas como bereberes. Su lengua, el tamazight, tiene su propio alfabeto y es lengua oficial de Argelia desde 2016.', de: 'Vielleicht kennst du sie als Berber. Ihre Sprache, Tamazight, hat ein eigenes Alphabet und ist seit 2016 Amtssprache in Algerien.', it: 'Forse li conosci come berberi. La loro lingua, il tamazight, ha un proprio alfabeto ed è lingua ufficiale dell’Algeria dal 2016.' }
        },
        {
          id: 'couscous', w: { id: 'seksu', lat: 'seksu', tf: 'ⵙⴽⵙⵓ', en: 'couscous', fr: 'couscous', es: 'cuscús', de: 'Couscous', it: 'cuscus' },
          q: { en: 'In 2020, couscous joined UNESCO’s heritage list. Who asked for it?', fr: 'En 2020, le couscous entre au patrimoine de l’UNESCO. Qui l’a demandé ?', es: 'En 2020, el cuscús entró en la lista de la UNESCO. ¿Quién lo pidió?', de: '2020 kam Couscous auf die UNESCO-Liste. Wer hatte das beantragt?', it: 'Nel 2020 il cuscus è entrato nella lista dell’UNESCO. Chi l’ha chiesto?' },
          a: [{ en: 'Four countries together', fr: 'Quatre pays ensemble', es: 'Cuatro países juntos', de: 'Vier Länder zusammen', it: 'Quattro paesi insieme' }, { en: 'One famous chef', fr: 'Un grand chef', es: 'Un chef famoso', de: 'Ein berühmter Koch', it: 'Un famoso chef' }],
          t: { en: 'The dish that unites', fr: 'Le plat qui rassemble', es: 'El plato que une', de: 'Das Gericht, das verbindet', it: 'Il piatto che unisce' },
          f: { en: 'Algeria, Mauritania, Morocco and Tunisia signed together. The word probably comes from Tamazight: seksu.', fr: 'L’Algérie, le Maroc, la Mauritanie et la Tunisie ont signé ensemble. Le mot vient probablement du tamazight : seksu.', es: 'Argelia, Marruecos, Mauritania y Túnez firmaron juntos. La palabra viene probablemente del tamazight: seksu.', de: 'Algerien, Marokko, Mauretanien und Tunesien haben gemeinsam unterschrieben. Das Wort kommt wahrscheinlich aus dem Tamazight: seksu.', it: 'Algeria, Marocco, Mauritania e Tunisia hanno firmato insieme. La parola viene probabilmente dal tamazight: seksu.' }
        },
        {
          id: 'yennayer', w: { id: 'aseggas', lat: 'aseggas ameggaz', tf: 'ⴰⵙⴳⴳⴰⵙ ⴰⵎⴻⴳⴳⴰⵣ', en: 'happy new year', fr: 'bonne année', es: 'feliz año nuevo', de: 'frohes neues Jahr', it: 'buon anno' },
          q: { en: 'In January 2027, which year begins in the Amazigh calendar?', fr: 'En janvier 2027, quelle année commence dans le calendrier amazigh ?', es: 'En enero de 2027, ¿qué año empieza en el calendario amazigh?', de: 'Welches Jahr beginnt im Januar 2027 im amazighischen Kalender?', it: 'A gennaio 2027, quale anno comincia nel calendario amazigh?' },
          a: [{ en: '2977', fr: '2977', es: '2977', de: '2977', it: '2977' }, { en: '1977', fr: '1977', es: '1977', de: '1977', it: '1977' }],
          t: { en: 'Happy new year 2977', fr: 'Bonne année 2977', es: 'Feliz año 2977', de: 'Frohes neues Jahr 2977', it: 'Buon anno 2977' },
          f: { en: 'Yennayer, the Amazigh new year, falls on 12 January: a public holiday in Algeria since 2018. Add 950 to the usual year and you have the date.', fr: 'Yennayer, le nouvel an amazigh, tombe le 12 janvier : c’est férié en Algérie depuis 2018. Ajoute 950 à notre année et tu as la date.', es: 'Yennayer, el año nuevo amazigh, cae el 12 de enero: es festivo en Argelia desde 2018. Suma 950 a nuestro año y tendrás la fecha.', de: 'Yennayer, das amazighische Neujahr, fällt auf den 12. Januar: seit 2018 ein Feiertag in Algerien. Zähl 950 zu unserem Jahr dazu, und du hast das Datum.', it: 'Yennayer, il capodanno amazigh, cade il 12 gennaio: in Algeria è festa nazionale dal 2018. Aggiungi 950 al nostro anno e hai la data.' }
        }
      ]
    },
    {
      id: 'bejaia', name: { en: 'Béjaïa', fr: 'Béjaïa', es: 'Bugía', de: 'Béjaïa', it: 'Béjaïa' }, ar: 'بجاية', tf: 'ⴱⴳⴰⵢⴻⵜ', x: 84, wear: { en: 'a little candle', fr: 'une petite bougie', es: 'una velita', de: 'eine kleine Kerze', it: 'una candelina' },
      line: { en: 'The port of candles and numbers', fr: 'Le port des bougies et des chiffres', es: 'El puerto de las velas y los números', de: 'Der Hafen der Kerzen und Zahlen', it: 'Il porto delle candele e dei numeri' },
      look: { sky: ['#2E8FE8', '#CDEBFB'], floor: ['#BFE3E4', '#A6D3D8', '#DDF3F2'], plaster: '#F0F0E2', frame: '#FFFFFF', grout: '#D3DAD0', seat: ['#1477C9', '#FFF3CF'], main: '#1477C9' },
      cards: [
        {
          id: 'candle', w: { id: 'chemaa', lat: 'chemâa', ar: 'شمعة', en: 'candle', fr: 'bougie', es: 'vela', de: 'Kerze', it: 'candela' },
          q: { en: 'In French, a candle is “une bougie”. Where does the word come from?', fr: 'D’où vient le mot « bougie » ?', es: 'En francés, una vela se llama «bougie». ¿De dónde viene la palabra?', de: 'Auf Französisch heißt die Kerze „bougie“. Woher kommt das Wort?', it: 'In francese la candela si chiama «bougie». Da dove viene la parola?' },
          a: [{ en: 'From a port in Algeria', fr: 'D’un port d’Algérie', es: 'De un puerto de Argelia', de: 'Von einem Hafen in Algerien', it: 'Da un porto dell’Algeria' }, { en: 'From a Mr Bougie', fr: 'D’un certain M. Bougie', es: 'De un tal señor Bougie', de: 'Von einem Herrn Bougie', it: 'Da un certo signor Bougie' }],
          t: { en: 'A city that lit up Europe', fr: 'La ville qui a éclairé l’Europe', es: 'La ciudad que iluminó Europa', de: 'Die Stadt, die Europa erhellte', it: 'La città che ha illuminato l’Europa' },
          f: { en: 'Béjaïa, called Bougie in French, sold fine beeswax across the Mediterranean in the Middle Ages. Its name stuck to the candle.', fr: 'Béjaïa, Bougie en français, vendait au Moyen Âge une cire réputée dans toute la Méditerranée. Son nom est resté à la bougie.', es: 'Bugía, Bougie en francés, vendía en la Edad Media una cera muy apreciada en todo el Mediterráneo. Su nombre se quedó en la vela.', de: 'Béjaïa, auf Französisch Bougie, verkaufte im Mittelalter feines Bienenwachs im ganzen Mittelmeerraum. Der Name blieb an der Kerze haften.', it: 'Béjaïa, Bougie in francese, nel Medioevo vendeva una cera pregiata in tutto il Mediterraneo. Il suo nome è rimasto alla candela.' }
        },
        {
          id: 'fibonacci', w: { id: 'sifr', lat: 'sifr', ar: 'صفر', en: 'zero', fr: 'zéro', es: 'cero', de: 'null', it: 'zero' },
          q: { en: 'Where did young Fibonacci learn the digits we use today?', fr: 'Où le jeune Fibonacci a-t-il appris les chiffres que nous utilisons ?', es: '¿Dónde aprendió el joven Fibonacci las cifras que usamos hoy?', de: 'Wo lernte der junge Fibonacci die Ziffern, die wir heute benutzen?', it: 'Dove imparò il giovane Fibonacci le cifre che usiamo oggi?' },
          a: [{ en: 'In Béjaïa, Algeria', fr: 'À Béjaïa, en Algérie', es: 'En Bugía, Argelia', de: 'In Béjaïa, Algerien', it: 'A Béjaïa, in Algeria' }, { en: 'In Athens, Greece', fr: 'À Athènes, en Grèce', es: 'En Atenas, Grecia', de: 'In Athen, Griechenland', it: 'Ad Atene, in Grecia' }],
          t: { en: 'From 0 to 9, via Béjaïa', fr: 'De 0 à 9, en passant par Béjaïa', es: 'Del 0 al 9, pasando por Bugía', de: 'Von 0 bis 9, über Béjaïa', it: 'Da 0 a 9, passando per Béjaïa' },
          f: { en: 'His father worked at the port. Fibonacci then spread these Hindu-Arabic digits in Europe with a book, in 1202. “Zero” and “cipher” both come from sifr.', fr: 'Son père travaillait au port. En 1202, son livre fait connaître ces chiffres indo-arabes en Europe. « Zéro » et « chiffre » viennent tous deux de sifr.', es: 'Su padre trabajaba en el puerto. En 1202, su libro difundió estas cifras indoarábigas en Europa. «Cero» y «cifra» vienen las dos de sifr.', de: 'Sein Vater arbeitete am Hafen. 1202 machte Fibonaccis Buch diese indisch-arabischen Ziffern in Europa bekannt. Auch das Wort „Ziffer“ kommt von sifr.', it: 'Suo padre lavorava al porto. Nel 1202 il suo libro fece conoscere in Europa queste cifre indo-arabe. «Zero» e «cifra» vengono entrambe da sifr.' }
        },
        {
          id: 'macaque', w: { id: 'chadi', lat: 'chadi', ar: 'شادي', en: 'monkey', fr: 'singe', es: 'mono', de: 'Affe', it: 'scimmia' },
          q: { en: 'Wild monkeys live on Mount Gouraya, above Béjaïa. Where can you meet their cousins in Europe?', fr: 'Des singes sauvages vivent sur le mont Gouraya, au-dessus de Béjaïa. Où croiser leurs cousins en Europe ?', es: 'En el monte Gouraya, sobre Bugía, viven monos salvajes. ¿Dónde están sus primos en Europa?', de: 'Auf dem Berg Gouraya über Béjaïa leben wilde Affen. Wo triffst du ihre Verwandten in Europa?', it: 'Sul monte Gouraya, sopra Béjaïa, vivono scimmie selvatiche. Dove si incontrano le loro cugine in Europa?' },
          a: [{ en: 'On the Rock of Gibraltar', fr: 'Sur le rocher de Gibraltar', es: 'En el peñón de Gibraltar', de: 'Auf dem Felsen von Gibraltar', it: 'Sulla rocca di Gibilterra' }, { en: 'In the Swiss Alps', fr: 'Dans les Alpes suisses', es: 'En los Alpes suizos', de: 'In den Schweizer Alpen', it: 'Sulle Alpi svizzere' }],
          t: { en: 'Cousins across the sea', fr: 'Des cousins de l’autre côté de la mer', es: 'Primos al otro lado del mar', de: 'Verwandte jenseits des Meeres', it: 'Cugine al di là del mare' },
          f: { en: 'They are Barbary macaques. They live in the mountains of Algeria and Morocco, and the group in Gibraltar are the only wild monkeys in Europe.', fr: 'Ce sont des macaques de Barbarie. Ils vivent dans les montagnes d’Algérie et du Maroc, et ceux de Gibraltar sont les seuls singes sauvages d’Europe.', es: 'Son macacos de Berbería. Viven en las montañas de Argelia y Marruecos, y los de Gibraltar son los únicos monos salvajes de Europa.', de: 'Es sind Berberaffen. Sie leben in den Bergen Algeriens und Marokkos, und die Gruppe in Gibraltar sind die einzigen wilden Affen Europas.', it: 'Sono bertucce. Vivono sulle montagne dell’Algeria e del Marocco, e quelle di Gibilterra sono le uniche scimmie selvatiche d’Europa.' }
        }
      ]
    },
    {
      id: 'constantine', name: { en: 'Constantine', fr: 'Constantine', es: 'Constantina', de: 'Constantine', it: 'Costantina' }, ar: 'قسنطينة', x: 80, wear: { en: 'orange blossoms', fr: 'les fleurs d’oranger', es: 'flores de azahar', de: 'Orangenblüten', it: 'i fiori d’arancio' },
      line: { en: 'The city of hanging bridges', fr: 'La ville des ponts suspendus', es: 'La ciudad de los puentes colgantes', de: 'Die Stadt der Hängebrücken', it: 'La città dei ponti sospesi' },
      look: { sky: ['#F58BA5', '#FFEBD9'], floor: ['#EACDB4', '#DDB99B', '#F8E4D2'], plaster: '#FAEEE0', frame: '#FFFFFF', grout: '#E8D3C0', seat: ['#A3214B', '#FFEFF2'], main: '#A3214B' },
      cards: [
        {
          id: 'bridge', w: { id: 'qantra', lat: 'qantra', ar: 'قنطرة', en: 'bridge', fr: 'pont', es: 'puente', de: 'Brücke', it: 'ponte' },
          q: { en: 'When it opened in 1912, the Sidi M’Cid bridge was…', fr: 'À son ouverture en 1912, le pont Sidi M’Cid était…', es: 'Cuando se inauguró en 1912, el puente Sidi M’Cid era…', de: 'Bei ihrer Eröffnung 1912 war die Brücke Sidi M’Cid…', it: 'Quando fu inaugurato nel 1912, il ponte Sidi M’Cid era…' },
          a: [{ en: 'The highest in the world', fr: 'Le plus haut du monde', es: 'El más alto del mundo', de: 'Die höchste der Welt', it: 'Il più alto del mondo' }, { en: 'The longest in the world', fr: 'Le plus long du monde', es: 'El más largo del mundo', de: 'Die längste der Welt', it: 'Il più lungo del mondo' }],
          t: { en: '175 metres above the river', fr: '175 mètres au-dessus de la rivière', es: 'A 175 metros sobre el río', de: '175 Meter über dem Fluss', it: '175 metri sopra il fiume' },
          f: { en: 'It hangs over the gorge of the Rhumel. It kept the record until 1929, when the Royal Gorge Bridge opened in Colorado.', fr: 'Il est suspendu au-dessus des gorges du Rhumel. Il a gardé son record jusqu’en 1929, à l’ouverture du Royal Gorge Bridge dans le Colorado.', es: 'Cuelga sobre las gargantas del Rhumel. Mantuvo el récord hasta 1929, cuando se abrió el Royal Gorge Bridge en Colorado.', de: 'Sie hängt über der Schlucht des Rhumel. Den Rekord hielt sie bis 1929, als in Colorado die Royal Gorge Bridge eröffnet wurde.', it: 'È sospeso sopra le gole del Rhumel. Ha tenuto il record fino al 1929, quando in Colorado aprì il Royal Gorge Bridge.' }
        },
        {
          id: 'gandoura', w: { id: 'gandoura', lat: 'gandoura', ar: 'قندورة', en: 'dress', fr: 'robe', es: 'vestido', de: 'Kleid', it: 'vestito' },
          q: { en: 'The gandoura of Constantine is a festive dress made of…', fr: 'La gandoura de Constantine est une robe de fête faite de…', es: 'La gandoura de Constantina es un vestido de fiesta hecho de…', de: 'Die Gandoura von Constantine ist ein Festkleid aus…', it: 'La gandoura di Costantina è un abito da festa fatto di…' },
          a: [{ en: 'Velvet and gold thread', fr: 'Velours et fil d’or', es: 'Terciopelo e hilo de oro', de: 'Samt und Goldfaden', it: 'Velluto e filo d’oro' }, { en: 'Wool and feathers', fr: 'Laine et plumes', es: 'Lana y plumas', de: 'Wolle und Federn', it: 'Lana e piume' }],
          t: { en: 'Embroidered with gold', fr: 'Brodée d’or', es: 'Bordado en oro', de: 'Mit Gold bestickt', it: 'Ricamata d’oro' },
          f: { en: 'Black or burgundy velvet, covered in golden embroidery. In 2024 the ceremonial costume of eastern Algeria joined UNESCO’s list.', fr: 'Du velours noir ou bordeaux, couvert de broderies dorées. En 2024, le costume de cérémonie de l’Est algérien est entré sur la liste de l’UNESCO.', es: 'Terciopelo negro o burdeos, cubierto de bordados dorados. En 2024, el traje de ceremonia del este de Argelia entró en la lista de la UNESCO.', de: 'Schwarzer oder weinroter Samt, bedeckt mit goldener Stickerei. 2024 kam die Festtracht des algerischen Ostens auf die UNESCO-Liste.', it: 'Velluto nero o bordeaux, coperto di ricami dorati. Nel 2024 il costume da cerimonia dell’Algeria orientale è entrato nella lista dell’UNESCO.' }
        },
        {
          id: 'blossom', w: { id: 'zhar', lat: 'zhar', ar: 'زهر', en: 'blossom, and luck', fr: 'fleur, et chance', es: 'flor, y suerte', de: 'Blüte, und Glück', it: 'fiore, e fortuna' },
          q: { en: 'In Algerian, “zhar” is the orange blossom. It also means…', fr: 'En algérien, « zhar » désigne la fleur d’oranger. Il veut aussi dire…', es: 'En argelino, «zhar» es la flor de azahar. También significa…', de: 'Auf Algerisch ist „zhar“ die Orangenblüte. Es bedeutet auch…', it: 'In algerino «zhar» è il fiore d’arancio. Significa anche…' },
          a: [{ en: 'Luck', fr: 'La chance', es: 'Suerte', de: 'Glück', it: 'Fortuna' }, { en: 'Honey', fr: 'Le miel', es: 'Miel', de: 'Honig', it: 'Miele' }],
          t: { en: 'Luck smells of orange blossom', fr: 'La chance sent la fleur d’oranger', es: 'La suerte huele a azahar', de: 'Glück duftet nach Orangenblüten', it: 'La fortuna profuma di fiori d’arancio' },
          f: { en: 'Every spring, families in Constantine distil orange blossom and roses in copper stills. The word may even have given us “hazard”.', fr: 'Chaque printemps, des familles de Constantine distillent la fleur d’oranger et la rose dans des alambics en cuivre. Le mot a peut-être même donné « hasard ».', es: 'Cada primavera, familias de Constantina destilan azahar y rosas en alambiques de cobre. Puede que la palabra nos haya dado incluso «azar».', de: 'Jeden Frühling destillieren Familien in Constantine Orangenblüten und Rosen in Kupferkesseln. Vielleicht kommt sogar das französische „hasard“, der Zufall, von diesem Wort.', it: 'Ogni primavera, le famiglie di Costantina distillano fiori d’arancio e rose in alambicchi di rame. Forse la parola ci ha dato perfino «azzardo».' }
        }
      ]
    },
    {
      id: 'timgad', name: { en: 'Timgad', fr: 'Timgad', es: 'Timgad', de: 'Timgad', it: 'Timgad' }, ar: 'تيمقاد', x: 62, wear: { en: 'the laurel crown', fr: 'la couronne de laurier', es: 'la corona de laurel', de: 'den Lorbeerkranz', it: 'la corona d’alloro' },
      line: { en: 'A Roman city at the foot of the Aurès', fr: 'Une ville romaine au pied des Aurès', es: 'Una ciudad romana al pie del Aurés', de: 'Eine römische Stadt am Fuß des Aurès', it: 'Una città romana ai piedi dell’Aurès' },
      look: { sky: ['#6FB7E9', '#FBF0D2'], floor: ['#E3D3B0', '#D2BF97', '#F3E8CE'], plaster: '#F5ECD9', frame: '#FFFFFF', grout: '#DDCFB2', seat: ['#8C5A33', '#FBEFD9'], main: '#A35F2A' },
      cards: [
        {
          id: 'timgad', w: { id: 'nelaabou', lat: 'nelaabou', ar: 'نلعبو', en: 'we play', fr: 'on joue', es: 'jugamos', de: 'wir spielen', it: 'giochiamo' },
          q: { en: 'Carved in the forum of Timgad: “To hunt, to bathe, to play, to laugh…” How does it end?', fr: 'Gravé sur le forum de Timgad : « Chasser, se baigner, jouer, rire… » Quelle est la fin ?', es: 'Grabado en el foro de Timgad: «Cazar, bañarse, jugar, reír…» ¿Cómo termina?', de: 'Eingemeißelt auf dem Forum von Timgad: „Jagen, baden, spielen, lachen…“ Wie geht es weiter?', it: 'Inciso nel foro di Timgad: «Cacciare, fare il bagno, giocare, ridere…» Come finisce?' },
          a: [{ en: '“…this is living”', fr: '« … c’est vivre »', es: '«…eso es vivir»', de: '„…das ist Leben“', it: '«…questo è vivere»' }, { en: '“…is forbidden”', fr: '« … est interdit »', es: '«…está prohibido»', de: '„…ist verboten“', it: '«…è vietato»' }],
          t: { en: 'They loved a quick game too', fr: 'Eux aussi aimaient jouer', es: 'A ellos también les gustaba jugar', de: 'Auch sie spielten gern', it: 'Anche a loro piaceva giocare' },
          f: { en: 'The words form a Roman board game, cut into the paving stones. Timgad was founded by Emperor Trajan in the year 100.', fr: 'Ces mots forment un jeu de plateau romain, gravé dans le pavé. Timgad a été fondée par l’empereur Trajan en l’an 100.', es: 'Las palabras forman un juego de mesa romano, grabado en el pavimento. El emperador Trajano fundó Timgad en el año 100.', de: 'Die Worte bilden ein römisches Brettspiel, ins Pflaster gemeißelt. Kaiser Trajan gründete Timgad im Jahr 100.', it: 'Le parole formano un gioco da tavolo romano, inciso nel selciato. Timgad fu fondata dall’imperatore Traiano nell’anno 100.' }
        },
        {
          id: 'donkey', w: { id: 'hmar', lat: 'hmar', ar: 'حمار', en: 'donkey', fr: 'âne', es: 'burro', de: 'Esel', it: 'asino' },
          q: { en: 'The only Latin novel that survives whole was written by a man from Algeria. Its hero is turned into…', fr: 'Le seul roman latin conservé en entier est l’œuvre d’un homme né en Algérie. Son héros est changé en…', es: 'La única novela latina conservada entera la escribió un hombre nacido en Argelia. Su héroe se convierte en…', de: 'Der einzige vollständig erhaltene lateinische Roman stammt von einem Mann aus Algerien. Sein Held wird verwandelt in…', it: 'L’unico romanzo latino arrivato intero fino a noi è di un uomo nato in Algeria. Il suo eroe viene trasformato in…' },
          a: [{ en: 'A donkey', fr: 'Âne', es: 'Un asno', de: 'Einen Esel', it: 'Un asino' }, { en: 'A frog', fr: 'Grenouille', es: 'Una rana', de: 'Einen Frosch', it: 'Una rana' }],
          t: { en: 'The Golden Ass', fr: 'L’Âne d’or', es: 'El asno de oro', de: 'Der goldene Esel', it: 'L’asino d’oro' },
          f: { en: 'Apuleius wrote it in the 2nd century. He was born in Madauros, today M’Daourouch, in eastern Algeria.', fr: 'Apulée l’a écrit au IIe siècle. Il est né à Madaure, aujourd’hui M’Daourouch, dans l’est de l’Algérie.', es: 'Apuleyo la escribió en el siglo II. Nació en Madaura, hoy M’Daourouch, en el este de Argelia.', de: 'Apuleius schrieb ihn im 2. Jahrhundert. Geboren wurde er in Madauros, heute M’Daourouch, im Osten Algeriens.', it: 'Lo scrisse Apuleio nel II secolo. Era nato a Madaura, oggi M’Daourouch, nell’est dell’Algeria.' }
        },
        {
          id: 'augustine', w: { id: 'ktab', lat: 'ktab', ar: 'كتاب', en: 'book', fr: 'livre', es: 'libro', de: 'Buch', it: 'libro' },
          q: { en: 'Saint Augustine is one of the great thinkers of Christianity. Where was he born?', fr: 'Saint Augustin est l’un des grands penseurs du christianisme. Où est-il né ?', es: 'San Agustín es uno de los grandes pensadores del cristianismo. ¿Dónde nació?', de: 'Augustinus ist einer der großen Denker des Christentums. Wo wurde er geboren?', it: 'Sant’Agostino è uno dei grandi pensatori del cristianesimo. Dove nacque?' },
          a: [{ en: 'In today’s Algeria', fr: 'Dans l’Algérie d’aujourd’hui', es: 'En la actual Argelia', de: 'Im heutigen Algerien', it: 'Nell’odierna Algeria' }, { en: 'In Rome', fr: 'À Rome', es: 'En Roma', de: 'In Rom', it: 'A Roma' }],
          t: { en: 'A thinker from Souk Ahras', fr: 'Un penseur de Souk Ahras', es: 'Un pensador de Souk Ahras', de: 'Ein Denker aus Souk Ahras', it: 'Un pensatore di Souk Ahras' },
          f: { en: 'He was born in 354 in Thagaste, today Souk Ahras, and became bishop of Hippo, today Annaba. Pope Leo XIV went there in April 2026.', fr: 'Il est né en 354 à Thagaste, aujourd’hui Souk Ahras, et fut évêque d’Hippone, aujourd’hui Annaba. Le pape Léon XIV s’y est rendu en avril 2026.', es: 'Nació en 354 en Tagaste, hoy Souk Ahras, y fue obispo de Hipona, hoy Annaba. El papa León XIV fue allí en abril de 2026.', de: 'Er wurde 354 in Thagaste geboren, heute Souk Ahras, und wurde Bischof von Hippo, heute Annaba. Papst Leo XIV. war im April 2026 dort.', it: 'Nacque nel 354 a Tagaste, oggi Souk Ahras, e fu vescovo di Ippona, oggi Annaba. Papa Leone XIV ci è andato nell’aprile 2026.' }
        }
      ]
    },
    {
      id: 'ghardaia', name: { en: 'Ghardaïa', fr: 'Ghardaïa', es: 'Ghardaïa', de: 'Ghardaïa', it: 'Ghardaïa' }, ar: 'غرداية', x: 50, wear: { en: 'the wide straw hat', fr: 'le grand chapeau de paille', es: 'el gran sombrero de paja', de: 'den breiten Strohhut', it: 'il grande cappello di paglia' },
      line: { en: 'Five hill towns in the M’Zab valley', fr: 'Cinq villes perchées dans la vallée du M’Zab', es: 'Cinco ciudades en lo alto del valle del M’Zab', de: 'Fünf Bergstädte im Tal des M’Zab', it: 'Cinque città arroccate nella valle del M’Zab' },
      look: { sky: ['#F7B23B', '#FFF0C4'], floor: ['#F2D59B', '#E5C07C', '#FCEBC3'], plaster: '#F8ECD2', frame: '#FFFFFF', grout: '#E5D2A8', seat: ['#C9402B', '#FFF1CC'], main: '#C9402B' },
      cards: [
        {
          id: 'mzab', w: { id: 'ksar', lat: 'ksar', ar: 'قصر', en: 'fortified village', fr: 'village fortifié', es: 'pueblo fortificado', de: 'befestigtes Dorf', it: 'villaggio fortificato' },
          q: { en: 'Which famous modern architect was inspired by the M’Zab valley?', fr: 'Quel grand architecte moderne s’est inspiré de la vallée du M’Zab ?', es: '¿Qué famoso arquitecto moderno se inspiró en el valle del M’Zab?', de: 'Welcher berühmte moderne Architekt ließ sich vom M’Zab-Tal inspirieren?', it: 'Quale famoso architetto moderno si ispirò alla valle del M’Zab?' },
          a: [{ en: 'Le Corbusier', fr: 'Le Corbusier', es: 'Le Corbusier', de: 'Le Corbusier', it: 'Le Corbusier' }, { en: 'Gustave Eiffel', fr: 'Gustave Eiffel', es: 'Gustave Eiffel', de: 'Gustave Eiffel', it: 'Gustave Eiffel' }],
          t: { en: 'Modern for a thousand years', fr: 'Modernes depuis mille ans', es: 'Modernas desde hace mil años', de: 'Seit tausend Jahren modern', it: 'Moderne da mille anni' },
          f: { en: 'Five fortified towns climb their hills around a mosque, with simple shapes and shady streets. The valley has been a World Heritage Site since 1982.', fr: 'Cinq villes fortifiées grimpent sur leur colline autour d’une mosquée, avec des formes simples et des rues à l’ombre. Patrimoine mondial depuis 1982.', es: 'Cinco ciudades fortificadas trepan por su colina en torno a una mezquita, con formas simples y calles a la sombra. El valle es Patrimonio Mundial desde 1982.', de: 'Fünf befestigte Städte ziehen sich um eine Moschee den Hügel hinauf, mit schlichten Formen und schattigen Gassen. Seit 1982 ist das Tal Welterbe.', it: 'Cinque città fortificate salgono sulla collina attorno a una moschea, con forme semplici e strade ombrose. La valle è Patrimonio mondiale dal 1982.' }
        },
        {
          id: 'dates', w: { id: 'nour', lat: 'nour', ar: 'نور', en: 'light', fr: 'lumière', es: 'luz', de: 'Licht', it: 'luce' },
          q: { en: 'Deglet Nour is the queen of dates. Its name is often translated as…', fr: 'La Deglet Nour est la reine des dattes. On traduit souvent son nom par…', es: 'La Deglet Nour es la reina de los dátiles. Su nombre suele traducirse como…', de: 'Deglet Nour ist die Königin der Datteln. Ihr Name wird oft übersetzt mit…', it: 'La Deglet Nour è la regina dei datteri. Il suo nome si traduce spesso con…' },
          a: [{ en: '“Date of light”', fr: '« Datte de lumière »', es: '«Dátil de luz»', de: '„Dattel des Lichts“', it: '«Dattero di luce»' }, { en: '“Finger of honey”', fr: '« Doigt de miel »', es: '«Dedo de miel»', de: '„Finger aus Honig“', it: '«Dito di miele»' }],
          t: { en: 'The date of light', fr: 'La datte de lumière', es: 'El dátil de luz', de: 'Die Dattel des Lichts', it: 'Il dattero di luce' },
          f: { en: 'Hold one up to the sun: it glows like amber. The most famous ones grow around Tolga, in the north of the Sahara.', fr: 'Regarde-la à contre-jour : elle brille comme de l’ambre. Les plus célèbres poussent autour de Tolga, au nord du Sahara.', es: 'Míralo a contraluz: brilla como el ámbar. Los más famosos crecen en torno a Tolga, en el norte del Sáhara.', de: 'Halt eine gegen die Sonne: Sie leuchtet wie Bernstein. Die berühmtesten wachsen rund um Tolga, im Norden der Sahara.', it: 'Guardalo controluce: brilla come l’ambra. I più famosi crescono intorno a Tolga, nel nord del Sahara.' }
        },
        {
          id: 'size', w: { id: 'sahra', lat: 'sahra', ar: 'صحراء', en: 'desert', fr: 'désert', es: 'desierto', de: 'Wüste', it: 'deserto' },
          q: { en: 'How big is Algeria?', fr: 'L’Algérie est grande comme…', es: '¿Cómo de grande es Argelia?', de: 'Wie groß ist Algerien?', it: 'Quanto è grande l’Algeria?' },
          a: [{ en: 'More than three times Texas', fr: 'Plus de quatre fois la France', es: 'Más de cuatro veces España', de: 'Mehr als sechsmal Deutschland', it: 'Più di sette volte l’Italia' }, { en: 'About the size of Florida', fr: 'La Bretagne', es: 'Como Andalucía', de: 'So groß wie Bayern', it: 'Come la Sicilia' }],
          t: { en: 'The largest country in Africa', fr: 'Le plus grand pays d’Afrique', es: 'El país más grande de África', de: 'Das größte Land Afrikas', it: 'Il paese più grande dell’Africa' },
          f: { en: 'It covers 2.38 million km², and the Sahara takes up more than 80% of it. Most people live in the north, near the sea.', fr: 'Elle s’étend sur 2,38 millions de km², dont plus de 80 % de Sahara. La plupart des habitants vivent au nord, près de la mer.', es: 'Ocupa 2,38 millones de km², y más del 80 % es Sáhara. La mayoría de la gente vive en el norte, cerca del mar.', de: 'Es umfasst 2,38 Millionen km², davon über 80 % Sahara. Die meisten Menschen leben im Norden, nah am Meer.', it: 'Copre 2,38 milioni di km², e oltre l’80% è Sahara. La maggior parte della gente vive al nord, vicino al mare.' }
        }
      ]
    },
    {
      id: 'timimoun', name: { en: 'Timimoun', fr: 'Timimoun', es: 'Timimoun', de: 'Timimoun', it: 'Timimoun' }, ar: 'تيميمون', x: 30, wear: { en: 'the light chèche', fr: 'le chèche clair', es: 'el turbante claro', de: 'den hellen Chèche', it: 'il turbante chiaro' },
      line: { en: 'The red oasis', fr: 'L’oasis rouge', es: 'El oasis rojo', de: 'Die rote Oase', it: 'L’oasi rossa' },
      look: { sky: ['#3E3A8C', '#F7A27B'], floor: ['#E59F72', '#D5895C', '#F3BC95'], plaster: '#F7E3D0', frame: '#FFFFFF', grout: '#E3C3A6', seat: ['#B23A1E', '#FFE6D3'], main: '#B23A1E' },
      cards: [
        {
          id: 'foggara', w: { id: 'ma', lat: 'ma', ar: 'ما', en: 'water', fr: 'eau', es: 'agua', de: 'Wasser', it: 'acqua' },
          q: { en: 'In the oasis, the water is shared between the gardens with…', fr: 'Dans l’oasis, l’eau est partagée entre les jardins avec…', es: 'En el oasis, el agua se reparte entre los huertos con…', de: 'In der Oase wird das Wasser auf die Gärten verteilt mit…', it: 'Nell’oasi l’acqua si divide tra i giardini con…' },
          a: [{ en: 'A stone comb', fr: 'Un peigne en pierre', es: 'Un peine de piedra', de: 'Einem Kamm aus Stein', it: 'Un pettine di pietra' }, { en: 'A big bell', fr: 'Une grande cloche', es: 'Una gran campana', de: 'Einer großen Glocke', it: 'Una grande campana' }],
          t: { en: 'The comb that shares water', fr: 'Le peigne qui partage l’eau', es: 'El peine que reparte el agua', de: 'Der Kamm, der das Wasser teilt', it: 'Il pettine che divide l’acqua' },
          f: { en: 'Underground channels, the foggaras, bring the water in. A stone comb splits it so that every garden gets its share. UNESCO lists the water measurers’ know-how.', fr: 'Des galeries souterraines, les foggaras, amènent l’eau. Un peigne en pierre la divise pour que chaque jardin ait sa part. L’UNESCO protège le savoir des mesureurs d’eau.', es: 'Unas galerías subterráneas, las foggaras, traen el agua. Un peine de piedra la divide para que cada huerto tenga su parte. La UNESCO protege el saber de los medidores de agua.', de: 'Unterirdische Kanäle, die Foggaras, bringen das Wasser. Ein Steinkamm teilt es, damit jeder Garten seinen Anteil bekommt. Die UNESCO schützt das Wissen der Wassermesser.', it: 'Gallerie sotterranee, le foggara, portano l’acqua. Un pettine di pietra la divide perché ogni giardino abbia la sua parte. L’UNESCO protegge il sapere dei misuratori d’acqua.' }
        },
        {
          id: 'ahellil', w: { id: 'lila', lat: 'lila', ar: 'ليلة', en: 'night', fr: 'nuit', es: 'noche', de: 'Nacht', it: 'notte' },
          q: { en: 'The ahellil is sung in a circle, shoulder to shoulder. How long can it last?', fr: 'L’ahellil se chante en cercle, épaule contre épaule. Combien de temps peut-il durer ?', es: 'El ahellil se canta en círculo, hombro con hombro. ¿Cuánto puede durar?', de: 'Der Ahellil wird im Kreis gesungen, Schulter an Schulter. Wie lange kann er dauern?', it: 'L’ahellil si canta in cerchio, spalla a spalla. Quanto può durare?' },
          a: [{ en: 'Until dawn', fr: 'Jusqu’à l’aube', es: 'Hasta el alba', de: 'Bis zum Morgengrauen', it: 'Fino all’alba' }, { en: 'Three minutes', fr: 'Trois minutes', es: 'Tres minutos', de: 'Drei Minuten', it: 'Tre minuti' }],
          t: { en: 'A song as long as the night', fr: 'Un chant long comme la nuit', es: 'Un canto largo como la noche', de: 'Ein Gesang, so lang wie die Nacht', it: 'Un canto lungo come la notte' },
          f: { en: 'Poetry, voices, a flute and clapping hands: the people of Gourara sing it at weddings and festivals. It is on UNESCO’s list.', fr: 'De la poésie, des voix, une flûte et des mains qui battent : les gens du Gourara le chantent aux mariages et aux fêtes. Il est inscrit à l’UNESCO.', es: 'Poesía, voces, una flauta y palmas: la gente del Gourara lo canta en bodas y fiestas. Está en la lista de la UNESCO.', de: 'Poesie, Stimmen, eine Flöte und klatschende Hände: Die Menschen im Gourara singen ihn bei Hochzeiten und Festen. Er steht auf der UNESCO-Liste.', it: 'Poesia, voci, un flauto e mani che battono: la gente del Gourara lo canta a matrimoni e feste. È nella lista dell’UNESCO.' }
        },
        {
          id: 'adobe', w: { id: 'toub', lat: 'toub', ar: 'طوب', en: 'mud brick', fr: 'brique de terre', es: 'ladrillo de barro', de: 'Lehmziegel', it: 'mattone di terra' },
          q: { en: 'The adobe houses of New Mexico got their name from…', fr: 'Les maisons en « adobe » du Nouveau-Mexique tirent leur nom…', es: 'Las casas de adobe de Nuevo México deben su nombre a…', de: 'Die Adobe-Häuser in New Mexico haben ihren Namen von…', it: 'Le case di adobe del Nuovo Messico prendono il nome da…' },
          a: [{ en: 'An Arabic word', fr: 'D’un mot arabe', es: 'Una palabra árabe', de: 'Einem arabischen Wort', it: 'Una parola araba' }, { en: 'A Spanish mason', fr: 'D’un maçon espagnol', es: 'Un albañil español', de: 'Einem spanischen Maurer', it: 'Un muratore spagnolo' }],
          t: { en: 'A brick that crossed the ocean', fr: 'Une brique qui a traversé l’océan', es: 'Un ladrillo que cruzó el océano', de: 'Ein Ziegel, der den Ozean überquerte', it: 'Un mattone che ha attraversato l’oceano' },
          f: { en: 'Arabic “toub”, the mud brick, became “adobe” in Spain and sailed to America. In Timimoun, whole streets are built with red earth.', fr: 'L’arabe « toub », la brique de terre, est devenu « adobe » en Espagne, puis a gagné l’Amérique. À Timimoun, des rues entières sont en terre rouge.', es: 'El árabe «toub», ladrillo de barro, se volvió «adobe» en España y viajó a América. En Timimoun, calles enteras son de tierra roja.', de: 'Aus dem arabischen „toub“, dem Lehmziegel, wurde in Spanien „adobe“, und das Wort reiste nach Amerika. In Timimoun sind ganze Straßen aus roter Erde gebaut.', it: 'L’arabo «toub», il mattone di terra, è diventato «adobe» in Spagna e poi è arrivato in America. A Timimoun intere strade sono di terra rossa.' }
        }
      ]
    },
    {
      id: 'djanet', name: { en: 'Djanet', fr: 'Djanet', es: 'Djanet', de: 'Djanet', it: 'Djanet' }, ar: 'جانت', tf: 'ⴶⴰⵏⴻⵜ', x: 76, wear: { en: 'the indigo tagelmust', fr: 'le tagelmust indigo', es: 'el tagelmust índigo', de: 'den indigoblauen Tagelmust', it: 'il tagelmust indaco' },
      line: { en: 'Under the stars of the Tassili', fr: 'Sous les étoiles du Tassili', es: 'Bajo las estrellas del Tassili', de: 'Unter den Sternen des Tassili', it: 'Sotto le stelle del Tassili' },
      look: { sky: ['#141B52', '#8A5AA8'], floor: ['#E3A35E', '#D08C47', '#F2BF84'], plaster: '#F5E2C6', frame: '#FFFFFF', grout: '#DDBF98', seat: ['#2B3A9B', '#E7EAFF'], main: '#2B3A9B' },
      cards: [
        {
          id: 'giraffe', w: { id: 'zerafa', lat: 'zerafa', ar: 'زرافة', en: 'giraffe', fr: 'girafe', es: 'jirafa', de: 'Giraffe', it: 'giraffa' },
          q: { en: 'Thousands of years ago, the Sahara was…', fr: 'Il y a des milliers d’années, le Sahara était…', es: 'Hace miles de años, el Sáhara era…', de: 'Vor Tausenden von Jahren war die Sahara…', it: 'Migliaia di anni fa, il Sahara era…' },
          a: [{ en: 'Green, with giraffes', fr: 'Vert, avec des girafes', es: 'Verde, con jirafas', de: 'Grün, mit Giraffen', it: 'Verde, con le giraffe' }, { en: 'Under ice and snow', fr: 'Sous la glace et la neige', es: 'Un mar de hielo y nieve', de: 'Unter Eis und Schnee', it: 'Sotto il ghiaccio e la neve' }],
          t: { en: 'When the Sahara was green', fr: 'Quand le Sahara était vert', es: 'Cuando el Sáhara era verde', de: 'Als die Sahara grün war', it: 'Quando il Sahara era verde' },
          f: { en: 'The rocks of Tassili n’Ajjer hold more than 15,000 drawings and engravings: giraffes, herds, dancers. The word giraffe itself comes from Arabic.', fr: 'Les rochers du Tassili n’Ajjer portent plus de 15 000 dessins et gravures : girafes, troupeaux, danseurs. Le mot girafe vient lui aussi de l’arabe.', es: 'Las rocas del Tassili n’Ajjer guardan más de 15 000 dibujos y grabados: jirafas, rebaños, bailarines. La palabra jirafa también viene del árabe.', de: 'Die Felsen des Tassili n’Ajjer tragen mehr als 15 000 Zeichnungen und Gravuren: Giraffen, Herden, Tanzende. Auch das Wort Giraffe kommt aus dem Arabischen.', it: 'Le rocce del Tassili n’Ajjer portano più di 15 000 disegni e incisioni: giraffe, mandrie, danzatori. Anche la parola giraffa viene dall’arabo.' }
        },
        {
          id: 'imzad', w: { id: 'imzad', lat: 'imzad', tf: 'ⵉⵎⵣⴰⴷ', en: 'one-string fiddle', fr: 'violon à une corde', es: 'violín de una cuerda', de: 'Geige mit einer Saite', it: 'violino a una corda' },
          q: { en: 'The imzad is the fiddle of the Tuareg. Who plays it?', fr: 'L’imzad est le violon des Touaregs. Qui en joue ?', es: 'El imzad es el violín de los tuareg. ¿Quién lo toca?', de: 'Die Imzad ist die Geige der Tuareg. Wer spielt sie?', it: 'L’imzad è il violino dei tuareg. Chi lo suona?' },
          a: [{ en: 'Women', fr: 'Les femmes', es: 'Las mujeres', de: 'Die Frauen', it: 'Le donne' }, { en: 'Camel drivers', fr: 'Les chameliers', es: 'Los camelleros', de: 'Die Kameltreiber', it: 'I cammellieri' }],
          t: { en: 'One string, one voice', fr: 'Une corde, une voix', es: 'Una cuerda, una voz', de: 'Eine Saite, eine Stimme', it: 'Una corda, una voce' },
          f: { en: 'A gourd, a skin, a single string: women play it while men sing or recite poems. UNESCO listed the art of the imzad in 2013.', fr: 'Une calebasse, une peau, une seule corde : les femmes en jouent, les hommes chantent ou disent des poèmes. Inscrit à l’UNESCO en 2013.', es: 'Una calabaza, una piel, una sola cuerda: las mujeres lo tocan y los hombres cantan o recitan poemas. En la lista de la UNESCO desde 2013.', de: 'Eine Kalebasse, ein Fell, eine einzige Saite: Frauen spielen sie, Männer singen oder tragen Gedichte vor. Seit 2013 auf der UNESCO-Liste.', it: 'Una zucca, una pelle, una sola corda: le donne lo suonano, gli uomini cantano o recitano poesie. Nella lista dell’UNESCO dal 2013.' }
        },
        {
          id: 'fennec', w: { id: 'fanak', lat: 'fanak', ar: 'فنك', en: 'fennec', fr: 'fennec', es: 'fénec', de: 'Fennek', it: 'fennec' },
          q: { en: 'Why does the fennec have such big ears?', fr: 'Pourquoi le fennec a-t-il de si grandes oreilles ?', es: '¿Por qué tiene el fénec unas orejas tan grandes?', de: 'Warum hat der Fennek so große Ohren?', it: 'Perché il fennec ha le orecchie così grandi?' },
          a: [{ en: 'To stay cool', fr: 'Pour rester au frais', es: 'Para no pasar calor', de: 'Um kühl zu bleiben', it: 'Per stare al fresco' }, { en: 'To look taller', fr: 'Pour paraître plus grand', es: 'Para parecer más alto', de: 'Um größer zu wirken', it: 'Per sembrare più alto' }],
          t: { en: 'The smallest fox in the world', fr: 'Le plus petit renard du monde', es: 'El zorro más pequeño del mundo', de: 'Der kleinste Fuchs der Welt', it: 'La volpe più piccola del mondo' },
          f: { en: 'Its ears let the heat out, and hear insects under the sand. “Les Fennecs” is also the nickname of Algeria’s football team. Thank you for playing with them!', fr: 'Ses oreilles évacuent la chaleur et entendent les insectes sous le sable. « Les Fennecs », c’est aussi le surnom de l’équipe d’Algérie. Merci d’avoir joué avec eux !', es: 'Sus orejas sueltan el calor y oyen los insectos bajo la arena. «Les Fennecs» es también el apodo de la selección argelina de fútbol. ¡Gracias por jugar con ellos!', de: 'Seine Ohren geben Wärme ab und hören Insekten unter dem Sand. „Les Fennecs“ ist auch der Spitzname der algerischen Fußballmannschaft. Danke, dass du mit ihnen gespielt hast!', it: 'Le sue orecchie disperdono il calore e sentono gli insetti sotto la sabbia. «Les Fennecs» è anche il soprannome della nazionale algerina di calcio. Grazie per aver giocato con loro!' }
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
    },
    es: {
      title: 'Zelij Jam',
      loading: 'Cortando los azulejos',
      play: 'Jugar',
      level: 'Nivel',
      next: 'Siguiente',
      go: '¡Vamos!',
      back: 'Volver',
      close: 'Cerrar',
      retry: 'Reintentar',
      resume: 'Continuar',
      home: 'Mapa',
      restart: 'Repetir el nivel',
      tapFennec: '¡{n} azulejos! Van solos a los huecos de su color que parpadean. ¡Tócalo!',
      waitFirst: '¿Aún no hay hueco para este color? Espera en una estrella. ¡Tócalo!',
      throws: 'Este abre huecos nuevos. Mira: ¡el que espera sale solo!',
      nice: '¡Eso es todo! Deja siempre una estrella libre. ¡Te toca!',
      waits: 'Aún no hay hueco para este color: espera en una estrella.',
      seats: '¿Sobran azulejos? Espera en una estrella. ¡Deja estrellas libres!',
      wordsTip: '¡Fénecs sin esmaltar! Lee la palabra para saber el color',
      sleepTip: 'Este duerme. Se despierta después de unos azulejos más',
      rowTip: 'Solo puede salir el primero de cada fila',
      full: 'Todas las estrellas están ocupadas',
      failText: 'No quedan estrellas libres y nadie puede poner un azulejo.',
      oneMore: 'Una estrella más',
      free: 'Gratis',
      retryHint: 'Pista: mira los huecos que parpadean. Muestran los colores que puedes poner ahora mismo.',
      guess: '¿Tú qué crees?',
      right: '¡Muy bien!',
      wrong: '¡Buen intento! Ahora ya lo sabes.',
      newWord: 'Palabra nueva',
      passport: 'Pasaporte',
      words: 'Palabras',
      cards: 'Hallazgos',
      stamps: 'Sellos',
      daily: 'Mosaico del día',
      dailyDone: 'Vuelve mañana',
      dailySub: 'Uno nuevo cada día',
      endless: 'Viaje sin fin',
      control: 'Control de pasaporte',
      means: '¿Qué significa?',
      stampOk: '¡Pasaporte sellado!',
      stampText: 'La próxima parada está abierta.',
      welcome: 'Te damos la bienvenida a',
      wearing: 'Aquí los fénecs llevan',
      locked: 'Termina los mosaicos anteriores para llegar aquí',
      settings: 'Ajustes',
      sound: 'Sonidos',
      music: 'Música',
      language: 'Idioma',
      reset: 'Empezar de cero',
      resetSure: '¿Borrar todo tu progreso?',
      yesErase: 'Borrar todo',
      cancel: 'Cancelar',
      credits: 'Datos contrastados con la UNESCO, enciclopedias y museos.',
      seatB: 'Estrella extra',
      shuffleB: 'Mezclar',
      masterB: 'Maâlem',
      seatD: 'Una estrella más para esperar, en este nivel',
      shuffleD: 'Reparte la fila de nuevo, en un orden ganador',
      masterD: 'El maestro pone todos los azulejos de quien espera, en cualquier sitio',
      newHelp: 'Nueva ayuda',
      atLevel: 'Nivel',
      noDates: 'No tienes suficientes dátiles',
      nobody: 'Nadie está esperando',
      dates: 'dátiles',
      share: 'Compartir',
      colours: 'Los colores',
      emptyWords: 'Termina un mosaico para aprender tu primera palabra',
      rank: ['Aprendiz', 'Artesanía', 'Maâlem'],
      finished: 'El viaje está completo',
      finishedText: '30 mosaicos, 10 sellos, 37 palabras. ¡Ya eres maâlem!',
      copied: 'Copiado',
      paused: 'Pausa',
      reviewQ: '¿Te acuerdas?',
      of: 'de',
      noGL: 'Este teléfono o navegador no puede mostrar 3D. Prueba otro navegador para jugar a Zelij Jam.',
      done: 'Listo',
      tapSkip: 'Toca para seguir',
      seeColours: 'Ver las palabras de los colores'
    },
    de: {
      title: 'Zelij Jam',
      loading: 'Die Fliesen werden geschnitten',
      play: 'Spielen',
      level: 'Level',
      next: 'Weiter',
      go: 'Los geht’s',
      back: 'Zurück',
      close: 'Schließen',
      retry: 'Nochmal',
      resume: 'Weiter',
      home: 'Karte',
      restart: 'Level neu starten',
      tapFennec: '{n} Fliesen! Sie fliegen von allein auf die blinkenden Felder ihrer Farbe. Tippe!',
      waitFirst: 'Noch kein Feld für diese Farbe? Dann wartet er auf einem Stern. Tippe ihn an!',
      throws: 'Dieser öffnet neue Felder. Schau: Wer wartet, legt von allein los!',
      nice: 'Das war’s! Halte nur immer einen Stern frei. Du bist dran!',
      waits: 'Noch kein Feld für diese Farbe: Er wartet auf einem Stern.',
      seats: 'Noch Fliesen übrig? Dann wird auf einem Stern gewartet. Halte Sterne frei!',
      wordsTip: 'Fenneks ohne Glasur! Lies das Wort, um die Farbe zu erfahren',
      sleepTip: 'Hier wird geschlafen. Nach ein paar Fliesen geht es weiter',
      rowTip: 'Nur wer ganz vorne steht, kann losgehen',
      full: 'Alle Sterne sind besetzt',
      failText: 'Kein Stern ist frei, und niemand kann eine Fliese legen.',
      oneMore: 'Ein Stern mehr',
      free: 'Gratis',
      retryHint: 'Tipp: Achte auf die blinkenden Felder. Sie zeigen die Farben, die du jetzt legen kannst.',
      guess: 'Was meinst du?',
      right: 'Richtig!',
      wrong: 'Guter Versuch! Jetzt weißt du es.',
      newWord: 'Neues Wort',
      passport: 'Pass',
      words: 'Wörter',
      cards: 'Funde',
      stamps: 'Stempel',
      daily: 'Mosaik des Tages',
      dailyDone: 'Bis morgen',
      dailySub: 'Jeden Tag ein neues',
      endless: 'Endlose Reise',
      control: 'Passkontrolle',
      means: 'Was heißt das?',
      stampOk: 'Pass gestempelt!',
      stampText: 'Der nächste Halt ist offen.',
      welcome: 'Willkommen in',
      wearing: 'Hier tragen die Fenneks',
      locked: 'Vollende erst die Mosaike davor',
      settings: 'Einstellungen',
      sound: 'Töne',
      music: 'Musik',
      language: 'Sprache',
      reset: 'Ganz von vorn beginnen',
      resetSure: 'Deinen ganzen Fortschritt löschen?',
      yesErase: 'Alles löschen',
      cancel: 'Abbrechen',
      credits: 'Fakten geprüft anhand von UNESCO, Lexika und Museen.',
      seatB: 'Extra-Stern',
      shuffleB: 'Mischen',
      masterB: 'Maâlem',
      seatD: 'Ein Stern mehr zum Warten, für dieses Level',
      shuffleD: 'Verteilt die Reihe neu, so dass du gewinnen kannst',
      masterD: 'Der Meister legt alle Fliesen von jemandem, der wartet, egal wo',
      newHelp: 'Neue Hilfe',
      atLevel: 'Level',
      noDates: 'Nicht genug Datteln',
      nobody: 'Niemand wartet',
      dates: 'Datteln',
      share: 'Teilen',
      colours: 'Die Farben',
      emptyWords: 'Vollende ein Mosaik, um dein erstes Wort zu lernen',
      rank: ['Lehrling', 'Geselle', 'Maâlem'],
      finished: 'Die Reise ist vollendet',
      finishedText: '30 Mosaike, 10 Stempel, 37 Wörter. Jetzt darfst du dich Maâlem nennen!',
      copied: 'Kopiert',
      paused: 'Pause',
      reviewQ: 'Weißt du es noch?',
      of: 'von',
      noGL: 'Dieses Handy oder dieser Browser kann kein 3D anzeigen. Versuch es mit einem anderen Browser.',
      done: 'Fertig',
      tapSkip: 'Tippen zum Fortfahren',
      seeColours: 'Farbwörter ansehen'
    },
    it: {
      title: 'Zelij Jam',
      loading: 'Tagliamo le piastrelle',
      play: 'Gioca',
      level: 'Livello',
      next: 'Avanti',
      go: 'Andiamo',
      back: 'Indietro',
      close: 'Chiudi',
      retry: 'Riprova',
      resume: 'Riprendi',
      home: 'Mappa',
      restart: 'Ricomincia il livello',
      tapFennec: '{n} piastrelle! Vanno da sole sugli spazi del loro colore che lampeggiano. Tocca!',
      waitFirst: 'Ancora nessuno spazio per questo colore? Aspetta su una stella. Toccalo!',
      throws: 'Questo apre nuovi spazi. Guarda: chi aspetta parte da solo!',
      nice: 'È tutto! Tieni solo una stella libera. Tocca a te!',
      waits: 'Ancora nessuno spazio per questo colore: aspetta su una stella.',
      seats: 'Avanzano piastrelle? Si aspetta su una stella. Tieni libere delle stelle!',
      wordsTip: 'Fennec senza smalto! Leggi la parola per sapere il colore',
      sleepTip: 'Qui si dorme. Il risveglio arriva dopo qualche piastrella',
      rowTip: 'Può partire solo il primo di ogni fila',
      full: 'Tutte le stelle sono occupate',
      failText: 'Nessuna stella libera, e nessuno può posare una piastrella.',
      oneMore: 'Una stella in più',
      free: 'Gratis',
      retryHint: 'Suggerimento: guarda gli spazi che lampeggiano. Mostrano i colori che puoi posare adesso.',
      guess: 'Secondo te?',
      right: 'Esatto!',
      wrong: 'Bel tentativo! Ora lo sai.',
      newWord: 'Parola nuova',
      passport: 'Passaporto',
      words: 'Parole',
      cards: 'Scoperte',
      stamps: 'Timbri',
      daily: 'Mosaico del giorno',
      dailyDone: 'Torna domani',
      dailySub: 'Uno nuovo ogni giorno',
      endless: 'Viaggio senza fine',
      control: 'Controllo passaporto',
      means: 'Che cosa significa?',
      stampOk: 'Passaporto timbrato!',
      stampText: 'La prossima tappa è aperta.',
      welcome: 'Benvenuti a',
      wearing: 'Qui i fennec portano',
      locked: 'Finisci i mosaici precedenti per arrivare qui',
      settings: 'Impostazioni',
      sound: 'Suoni',
      music: 'Musica',
      language: 'Lingua',
      reset: 'Ricomincia da zero',
      resetSure: 'Cancellare tutti i progressi?',
      yesErase: 'Cancella tutto',
      cancel: 'Annulla',
      credits: 'Fatti verificati con UNESCO, enciclopedie e musei.',
      seatB: 'Stella extra',
      shuffleB: 'Mescola',
      masterB: 'Maâlem',
      seatD: 'Una stella in più per aspettare, in questo livello',
      shuffleD: 'Ridistribuisce la fila in un ordine vincente',
      masterD: 'Il maestro posa tutte le piastrelle di chi aspetta, ovunque',
      newHelp: 'Nuovo aiuto',
      atLevel: 'Livello',
      noDates: 'Non hai abbastanza datteri',
      nobody: 'Nessuno sta aspettando',
      dates: 'datteri',
      share: 'Condividi',
      colours: 'I colori',
      emptyWords: 'Completa un mosaico per imparare la tua prima parola',
      rank: ['Apprendista', 'Artigiano', 'Maâlem'],
      finished: 'Il viaggio è completo',
      finishedText: '30 mosaici, 10 timbri, 37 parole. Ora puoi dirti maâlem!',
      copied: 'Copiato',
      paused: 'Pausa',
      reviewQ: 'Te lo ricordi?',
      of: 'di',
      noGL: 'Questo telefono o browser non può mostrare il 3D. Prova un altro browser per giocare a Zelij Jam.',
      done: 'Fatto',
      tapSkip: 'Tocca per continuare',
      seeColours: 'Vedi le parole dei colori'
    }
  };

  const VOICES = [];
  const CARDS = [].concat(...STOPS.map((s, i) => s.cards.map(c => ({ ...c, stop: i }))));
  root.ZContent = { LANGS: ['en', 'fr', 'es', 'de', 'it'], STOPS, CARDS, COLOR_WORDS, SAY, UI, VOICES };
})(typeof globalThis !== 'undefined' ? globalThis : window);
