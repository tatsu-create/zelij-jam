/* content.js — everything the player reads: the journey, the discoveries, the words, the interface.
   Five languages, always in this order: English, French, Spanish, German, Italian. Facts are sourced in README.md.
   To add a voice later: record a word, save it as voice/<word id>.mp3 and add its id to VOICES. */
(function (root) {
  'use strict';
  const LANGS = ['en', 'fr', 'es', 'de', 'it'];
  const T = (...x) => Object.fromEntries(LANGS.map((l, i) => [l, x[i]]));
  const W = (id, lat, ar, ...x) => ({ id, lat, ar, ...T(...x) });

  /* ── Colour words, taught by the objects themselves ── */
  const COLOR_WORDS = {
    b: W('zreq', 'zreq', 'زرق', 'blue', 'bleu', 'azul', 'blau', 'blu'),
    g: W('khder', 'khder', 'خضر', 'green', 'vert', 'verde', 'grün', 'verde'),
    y: W('sfer', 'sfer', 'صفر', 'yellow', 'jaune', 'amarillo', 'gelb', 'giallo'),
    r: W('hmer', 'hmer', 'حمر', 'red', 'rouge', 'rojo', 'rot', 'rosso'),
    w: W('byed', 'byed', 'بيض', 'white', 'blanc', 'blanco', 'weiß', 'bianco'),
    k: W('khel', 'k’hel', 'كحل', 'black', 'noir', 'negro', 'schwarz', 'nero'),
    o: W('tchini', 'tchini', 'تشيني', 'orange', 'orange', 'naranja', 'orange', 'arancione')
  };

  /* ── Little words of the game, said the Algerian way ── */
  const S = (lat, ar, ...x) => ({ lat, ar, ...T(...x) });
  const SAY = {
    ayya: S('Ayya!', 'أيا!', 'let’s go', 'allez', 'vamos', 'los', 'andiamo'),
    mlih: S('Mlih!', 'مليح!', 'good', 'bien', 'bien', 'gut', 'bene'),
    chbab: S('Chbab!', 'شباب!', 'lovely', 'très beau', 'precioso', 'wunderschön', 'bellissimo'),
    hayel: S('Hayel!', 'هايل!', 'amazing', 'génial', 'genial', 'großartig', 'fantastico'),
    waer: S('Waer!', 'واعر!', 'awesome', 'trop fort', 'increíble', 'der Hammer', 'fortissimo'),
    zid: S('Zid!', 'زيد!', 'keep going', 'continue', 'sigue', 'weiter so', 'continua'),
    rodbalek: S('Rod balek!', 'رد بالك!', 'watch out', 'attention', 'cuidado', 'pass auf', 'attenzione'),
    maalich: S('Maalich!', 'معليش!', 'never mind', 'c’est pas grave', 'no pasa nada', 'macht nichts', 'non fa niente'),
    essaha: S('Yaatik essaha!', 'يعطيك الصحة!', 'well done', 'bravo', 'bravo', 'gut gemacht', 'bravo'),
    marhba: S('Marhba!', 'مرحبا!', 'welcome', 'bienvenue', 'te damos la bienvenida', 'willkommen', 'benvenuti')
  };

  /* the music of the game, an original piece written by tools/make-music.py */
  const MUSIC = Object.fromEntries(['horizon', 'guelma', 'jijel', 'setif', 'tipaza', 'mostaganem', 'bechar', 'tamanrasset', 'eloued', 'biskra'].map(k => [k, { src: `music/${k}.mp3`, len: 68.571429, volume: .6 }]));

  /* ── The journey ──
     look: sky (top, horizon), floor (base, star, line), rug (ground, border, diamonds), light (sun, shade, air: shared by
     every object, tile and floor), plaster, frame, grout, seat (rim, heart), main colour of the stop.
     music: { src, len (seconds of the loop), volume, credit if someone else made it }, or null. secrets: what can be found by touching the scenery (see world.js).
     cards: q question, a [right, wrong], t title, f fact, w word. */
  const STOPS = [
    {
      id: 'annaba', name: T('Annaba', 'Annaba', 'Annaba', 'Annaba', 'Annaba'), ar: 'عنابة', wear: T('the fisherman’s cap', 'la casquette de pêcheur', 'la gorra de pescador', 'die Fischermütze', 'il berretto da pescatore'),
      line: T('Sunset over the city of jujubes', 'Coucher de soleil sur la ville des jujubes', 'Atardecer en la ciudad de las azufaifas', 'Sonnenuntergang über der Stadt der Jujuben', 'Tramonto sulla città delle giuggiole'),
      look: { sky: ['#FF7E6B', '#FFD9A0'], floor: ['#2A929A', '#218791', '#8FD0C2'], rug: ['#FFF0D8', '#D9493A', '#13697A'], light: { sun: [1.13, 1.03, .89], shade: [.60, .50, .68], air: [1, .66, .48] },
        plaster: '#F4E4CF', frame: '#D9973A', grout: '#D9C2A2', seat: ['#F2B63D', '#FFF5DC'], main: '#D1452F', petals: ['#FF9EB5', '#FFD27A', '#FFFFFF', '#FF7C70'] },
      music: MUSIC.horizon,
      secrets: {
        chems: S('chems', 'شمس', 'sun', 'soleil', 'sol', 'Sonne', 'sole'),
        shaba: S('s’haba', 'سحابة', 'cloud', 'nuage', 'nube', 'Wolke', 'nuvola'),
        tir: S('tir', 'طير', 'bird', 'oiseau', 'pájaro', 'Vogel', 'uccello'),
        bouna: S('Lalla Bouna', 'لالة بونة', 'the basilica’s nickname', 'le surnom de la basilique', 'el apodo de la basílica', 'Spitzname der Basilika', 'il soprannome della basilica'),
        cap: S('Ras el Hamra', 'راس الحمرا', 'the red cape', 'le cap rouge', 'el cabo rojo', 'das rote Kap', 'il capo rosso'),
        flouka: S('flouka', 'فلوكة', 'boat', 'barque', 'barca', 'Boot', 'barca'),
        bhar: S('b’har', 'بحر', 'sea', 'mer', 'mar', 'Meer', 'mare'),
        houta: S('houta', 'حوتة', 'fish', 'poisson', 'pez', 'Fisch', 'pesce'),
        fnar: S('fnar', 'فنار', 'lantern', 'lanterne', 'farol', 'Laterne', 'lanterna'),
        yasmin: S('yasmin', 'ياسمين', 'jasmine', 'jasmin', 'jazmín', 'Jasmin', 'gelsomino')
      },
      cards: [
        {
          id: 'jujube', w: W('annab', 'annab', 'عناب', 'jujube', 'jujube', 'azufaifa', 'Jujube', 'giuggiola'),
          q: T('Annaba is named after…', 'Annaba doit son nom à…', 'Annaba debe su nombre a…', 'Annaba ist benannt nach…', 'Annaba prende il nome da…'),
          a: [T('A small fruit', 'Un petit fruit', 'Una fruta pequeña', 'Einer kleinen Frucht', 'Un piccolo frutto'), T('A sea queen', 'Une reine des mers', 'Una reina del mar', 'Einer Meereskönigin', 'Una regina del mare')],
          t: T('The city of jujubes', 'La ville des jujubes', 'La ciudad de las azufaifas', 'Die Stadt der Jujuben', 'La città delle giuggiole'),
          f: T('The jujube is sweet, with a taste of apple and date. So many of these trees grew here that people spoke of “the land of jujubes”: balad al-unnab.', 'Le jujube est sucré, entre la pomme et la datte. Il en poussait tant ici qu’on parlait du « pays des jujubes » : balad al-unnab.', 'La azufaifa es dulce, entre manzana y dátil. Crecían tantas aquí que se hablaba del «país de las azufaifas»: balad al-unnab.', 'Die Jujube schmeckt süß, nach Apfel und Dattel. Hier wuchsen so viele, dass man vom „Land der Jujuben“ sprach: balad al-unnab.', 'La giuggiola è dolce, tra mela e dattero. Qui ne crescevano così tante che si parlava del «paese delle giuggiole»: balad al-unnab.')
        },
        {
          id: 'cours', w: W('qahwa', 'qahwa', 'قهوة', 'coffee', 'café', 'café', 'Kaffee', 'caffè'),
          q: T('When the evening cools down, where does Annaba meet?', 'Quand le soir rafraîchit, où se retrouve Annaba ?', 'Cuando refresca la tarde, ¿dónde se reúne Annaba?', 'Wenn der Abend kühl wird: Wo trifft sich Annaba?', 'Quando la sera rinfresca, dove si ritrova Annaba?'),
          a: [T('On the Cours, under the trees', 'Sur le Cours, sous les arbres', 'En el Cours, bajo los árboles', 'Auf dem Cours, unter den Bäumen', 'Sul Cours, sotto gli alberi'), T('In the lighthouse', 'Dans le phare', 'En el faro', 'Im Leuchtturm', 'Nel faro')],
          t: T('The Cours, heart of the city', 'Le Cours, cœur de la ville', 'El Cours, corazón de la ciudad', 'Der Cours, Herz der Stadt', 'Il Cours, cuore della città'),
          f: T('People simply say “the Cours”: the Cours de la Révolution, a long promenade with old trees, arcades and lively cafés. On Ramadan nights, families stroll here after breaking the fast.', 'On dit simplement « le Cours » : le Cours de la Révolution, une longue promenade avec ses vieux arbres, ses arcades et ses cafés animés. Les soirs de ramadan, les familles s’y promènent après la rupture du jeûne.', 'La gente dice simplemente «el Cours»: el Cours de la Révolution, un largo paseo con árboles viejos, arcadas y cafés animados. En las noches de ramadán, las familias pasean por aquí tras romper el ayuno.', 'Man sagt einfach „der Cours“: der Cours de la Révolution, eine lange Promenade mit alten Bäumen, Arkaden und lebhaften Cafés. An Ramadan-Abenden spazieren hier die Familien nach dem Fastenbrechen.', 'Si dice semplicemente «il Cours»: il Cours de la Révolution, un lungo viale con vecchi alberi, portici e caffè animati. Nelle sere di Ramadan le famiglie vi passeggiano dopo la fine del digiuno.')
        },
        {
          id: 'edough', w: W('djbel', 'djbel', 'جبل', 'mountain', 'montagne', 'montaña', 'Berg', 'montagna'),
          q: T('What do the trees of Mount Edough, above the city, give us?', 'Que donnent les arbres du mont Edough, au-dessus de la ville ?', '¿Qué dan los árboles del monte Edough, sobre la ciudad?', 'Was schenken uns die Bäume am Edough, dem Berg über der Stadt?', 'Che cosa danno gli alberi del monte Edough, sopra la città?'),
          a: [T('Cork', 'Du liège', 'Corcho', 'Kork', 'Sughero'), T('Cinnamon', 'De la cannelle', 'Canela', 'Zimt', 'Cannella')],
          t: T('The mountain with its feet in the sea', 'La montagne les pieds dans l’eau', 'La montaña con los pies en el mar', 'Der Berg mit den Füßen im Meer', 'La montagna con i piedi nel mare'),
          f: T('Right behind Annaba, the Edough climbs to about 1,000 metres, covered with cork oaks. The bark is peeled off without cutting the tree, and it slowly grows back.', 'Juste derrière Annaba, l’Edough grimpe à environ 1 000 mètres, couvert de chênes-lièges. On retire l’écorce sans couper l’arbre, et elle repousse lentement.', 'Justo detrás de Annaba, el Edough sube hasta unos 1000 metros, cubierto de alcornoques. Se retira la corteza sin cortar el árbol, y vuelve a crecer despacio.', 'Gleich hinter Annaba steigt der Edough auf rund 1000 Meter an, bedeckt mit Korkeichen. Man schält die Rinde ab, ohne den Baum zu fällen, und sie wächst langsam nach.', 'Proprio dietro Annaba, l’Edough sale fino a circa 1000 metri, coperto di querce da sughero. La corteccia si toglie senza tagliare l’albero, e ricresce lentamente.')
        },
        {
          id: 'hippone', w: W('ktab', 'ktab', 'كتاب', 'book', 'livre', 'libro', 'Buch', 'libro'),
          q: T('Which great thinker lived here 1,600 years ago?', 'Quel grand penseur vivait ici il y a 1 600 ans ?', '¿Qué gran pensador vivía aquí hace 1600 años?', 'Welcher große Denker lebte hier vor 1600 Jahren?', 'Quale grande pensatore viveva qui 1600 anni fa?'),
          a: [T('Augustine', 'Augustin', 'Agustín', 'Augustinus', 'Agostino'), T('Aristotle', 'Aristote', 'Aristóteles', 'Aristoteles', 'Aristotele')],
          t: T('Augustine of Hippo', 'Augustin d’Hippone', 'Agustín de Hipona', 'Augustinus von Hippo', 'Agostino d’Ippona'),
          f: T('Annaba was once called Hippo. Its bishop, Augustine, was born in what is now Algeria, and his “Confessions” are still read all over the world. The basilica on the hill, finished in 1900, bears his name.', 'Annaba s’appelait autrefois Hippone. Son évêque, Augustin, est né dans l’Algérie d’aujourd’hui, et ses « Confessions » se lisent encore partout. La basilique sur la colline, achevée en 1900, porte son nom.', 'Annaba se llamaba antes Hipona. Su obispo, Agustín, nació en la actual Argelia, y sus «Confesiones» aún se leen en todo el mundo. La basílica de la colina, terminada en 1900, lleva su nombre.', 'Annaba hieß einst Hippo. Sein Bischof Augustinus wurde im heutigen Algerien geboren, und seine „Bekenntnisse“ liest man noch auf der ganzen Welt. Die Basilika auf dem Hügel, 1900 vollendet, trägt seinen Namen.', 'Annaba un tempo si chiamava Ippona. Il suo vescovo, Agostino, nacque nell’attuale Algeria, e le sue «Confessioni» si leggono ancora in tutto il mondo. La basilica sulla collina, finita nel 1900, porta il suo nome.')
        },
        {
          id: 'malouf', w: W('oud', 'oud', 'عود', 'lute', 'luth', 'laúd', 'Laute', 'liuto'),
          q: T('Malouf is the classical music of eastern Algeria. Where are its roots?', 'Le malouf est la musique savante de l’Est algérien. D’où vient-il ?', 'El maluf es la música clásica del este de Argelia. ¿Dónde están sus raíces?', 'Malouf ist die klassische Musik Ostalgeriens. Wo liegen seine Wurzeln?', 'Il maluf è la musica classica dell’Algeria orientale. Dove sono le sue radici?'),
          a: [T('In Andalusia', 'En Andalousie', 'En al-Ándalus', 'In Andalusien', 'In Andalusia'), T('In Vienna', 'À Vienne', 'En Viena', 'In Wien', 'A Vienna')],
          t: T('Songs from al-Andalus', 'Les chants d’al-Andalus', 'Cantos de al-Ándalus', 'Lieder aus al-Andalus', 'Canti di al-Andalus'),
          f: T('Tradition links malouf to Seville. Its name suggests something faithful to custom: long suites called noubas, passed on by ear, with oud, violin and drums. Constantine and Annaba keep it alive.', 'La tradition relie le malouf à Séville. Son nom évoque ce qui reste fidèle à la coutume : de longues suites, les noubas, transmises à l’oreille, avec oud, violon et percussions. Constantine et Annaba le font vivre.', 'La tradición une el maluf con Sevilla. Su nombre evoca lo fiel a la costumbre: largas suites, las nubas, transmitidas de oído, con laúd, violín y percusión. Constantina y Annaba lo mantienen vivo.', 'Die Überlieferung verbindet Malouf mit Sevilla. Der Name steht für Treue zum Brauch: lange Suiten, die Noubas, nach Gehör weitergegeben, mit Oud, Geige und Trommeln. Constantine und Annaba halten ihn lebendig.', 'La tradizione lega il maluf a Siviglia. Il nome evoca la fedeltà all’usanza: lunghe suite, le nube, tramandate a orecchio, con oud, violino e percussioni. Costantina e Annaba lo tengono vivo.')
        }
      ]
    }
  ].concat(root.ZStops(T, W, S, MUSIC));
  /* the next stops of the journey, shown on the map */
  const SOON = [];

  /* ── Interface ── */
  const UI = {
    en: {
      title: 'Zelij Jam', loading: 'Cutting the tiles', play: 'Play', level: 'Level', next: 'Next', go: 'Let’s go', back: 'Back', close: 'Close', retry: 'Try again', resume: 'Resume', home: 'Map', restart: 'Restart the level',
      tapFennec: 'Tap the fennec!', throws: 'It throws its tiles next to the ones already laid', nice: 'Now finish the star', seats: 'Tiles left over? It waits on a star. Keep some stars free!',
      wordsTip: 'An unglazed fennec! Read the word to know the colour', sleepTip: 'This one is asleep. It wakes up after a few more tiles',
      rowTip: 'The first of each line goes first', full: 'All the stars are taken', failText: 'No free star left, and nobody can lay a tile.', oneMore: 'One more star', free: 'Free', retryHint: 'Tip: look at the bright spaces. They show the colours you can lay right now.',
      guess: 'Your guess?', right: 'You got it!', wrong: 'Nice try! Now you know.', newWord: 'New word', passport: 'Passport', words: 'Words', cards: 'Discoveries', stamps: 'Stamps', daily: 'Mosaic of the day', dailyDone: 'Come back tomorrow', dailySub: 'A new one every day', endless: 'Endless journey',
      control: 'Passport check', means: 'What does it mean?', stampOk: 'Passport stamped!', stampText: 'Your next stop is open.', welcome: 'Welcome to', wearing: 'Here the fennecs wear', locked: 'Finish the mosaics above to get here', soon: 'Coming soon', found: 'You found', allFound: 'You found everything in {city}!', streak: 'in a row', tapAll: 'Everything here answers your finger. Try the sea!',
      settings: 'Settings', sound: 'Sounds', music: 'Music', language: 'Language', reset: 'Start over from zero', resetSure: 'Erase all your progress?', yesErase: 'Erase everything', cancel: 'Cancel', credits: 'Facts checked against UNESCO, encyclopedias and museum pages.',
      seatB: 'Extra star', shuffleB: 'Shuffle', masterB: 'Maâlem', seatD: 'One more star to wait on, for this level', shuffleD: 'Deals the queue again, in a winning order', masterD: 'The master lays all the tiles of whoever is waiting, anywhere', newHelp: 'New help', atLevel: 'Level', noDates: 'Not enough dates', nobody: 'Nobody is waiting',
      dates: 'dates', share: 'Share', colours: 'Colour words', emptyWords: 'Finish a mosaic to learn your first word', rank: ['Apprentice', 'Craftsperson', 'Maâlem'], finished: 'The notebook is finished!', finishedText: 'Ten cities, fifty mosaics, fifty discoveries. The endless journey is yours, and a new mosaic is waiting every day!', share: 'Share', copied: 'Copied', paused: 'Pause', reviewQ: 'Do you remember?', of: 'of', noGL: 'This phone or browser cannot show 3D. Try another browser to play Zelij Jam.', done: 'Done', tapSkip: 'Tap to continue', seeColours: 'See the colour words'
    },
    fr: {
      title: 'Zelij Jam', loading: 'On taille les carreaux', play: 'Jouer', level: 'Niveau', next: 'Suivant', go: 'C’est parti', back: 'Retour', close: 'Fermer', retry: 'Réessayer', resume: 'Reprendre', home: 'Carte', restart: 'Recommencer le niveau',
      tapFennec: 'Touche le fennec !', throws: 'Il lance ses carreaux à côté de ceux déjà posés', nice: 'À toi de finir l’étoile', seats: 'Il reste des carreaux ? Il attend sur une étoile. Garde des étoiles libres !',
      wordsTip: 'Un fennec sans émail ! Lis le mot pour connaître la couleur', sleepTip: 'Celui-ci dort. Il se réveille après quelques carreaux',
      rowTip: 'Le premier de chaque file part d’abord', full: 'Toutes les étoiles sont prises', failText: 'Plus d’étoile libre, et personne ne peut poser.', oneMore: 'Une étoile de plus', free: 'Gratuit', retryHint: 'Astuce : regarde les cases vives. Elles montrent les couleurs qu’on peut poser tout de suite.',
      guess: 'À ton avis ?', right: 'Bien vu !', wrong: 'Bien essayé ! Maintenant tu sais.', newWord: 'Nouveau mot', passport: 'Passeport', words: 'Mots', cards: 'Découvertes', stamps: 'Tampons', daily: 'Mosaïque du jour', dailyDone: 'Reviens demain', dailySub: 'Une nouvelle chaque jour', endless: 'Voyage sans fin',
      control: 'Contrôle du passeport', means: 'Qu’est-ce que ça veut dire ?', stampOk: 'Passeport tamponné !', stampText: 'L’étape suivante est ouverte.', welcome: 'Bienvenue à', wearing: 'Ici, les fennecs portent', locked: 'Termine les mosaïques d’avant pour arriver ici', soon: 'Bientôt', found: 'Trouvé', allFound: '{city} : tu as tout trouvé !', streak: 'de suite', tapAll: 'Ici, tout répond à ton doigt. Essaie la mer !',
      settings: 'Réglages', sound: 'Sons', music: 'Musique', language: 'Langue', reset: 'Tout recommencer à zéro', resetSure: 'Effacer toute ta progression ?', yesErase: 'Tout effacer', cancel: 'Annuler', credits: 'Faits vérifiés auprès de l’UNESCO, d’encyclopédies et de musées.',
      seatB: 'Étoile en plus', shuffleB: 'Mélanger', masterB: 'Maâlem', seatD: 'Une étoile de plus pour attendre, dans ce niveau', shuffleD: 'Redistribue la file dans un ordre gagnant', masterD: 'Le maître pose tous les carreaux de celui qui attend, n’importe où', newHelp: 'Nouvelle aide', atLevel: 'Niveau', noDates: 'Pas assez de dattes', nobody: 'Personne n’attend',
      dates: 'dattes', share: 'Partager', colours: 'Les couleurs', emptyWords: 'Termine une mosaïque pour apprendre ton premier mot', rank: ['Apprenti', 'Artisan', 'Maâlem'], finished: 'Le carnet est fini !', finishedText: 'Dix villes, cinquante mosaïques, cinquante découvertes. Le voyage sans fin est à toi, et une nouvelle mosaïque t’attend chaque jour !', share: 'Partager', copied: 'Copié', paused: 'Pause', reviewQ: 'Tu t’en souviens ?', of: 'sur', noGL: 'Ce téléphone ou ce navigateur n’affiche pas la 3D. Essaie un autre navigateur pour jouer à Zelij Jam.', done: 'Terminé', tapSkip: 'Touche pour continuer', seeColours: 'Voir les mots des couleurs'
    },
    es: {
      title: 'Zelij Jam', loading: 'Cortando los azulejos', play: 'Jugar', level: 'Nivel', next: 'Siguiente', go: '¡Vamos!', back: 'Volver', close: 'Cerrar', retry: 'Reintentar', resume: 'Continuar', home: 'Mapa', restart: 'Repetir el nivel',
      tapFennec: '¡Toca el fénec!', throws: 'Lanza sus azulejos junto a los que ya están puestos', nice: 'Ahora termina la estrella', seats: '¿Sobran azulejos? Espera en una estrella. ¡Deja estrellas libres!',
      wordsTip: '¡Un fénec sin esmaltar! Lee la palabra para saber el color', sleepTip: 'Este duerme. Se despierta después de unos azulejos más',
      rowTip: 'El primero de cada fila sale primero', full: 'Todas las estrellas están ocupadas', failText: 'No quedan estrellas libres y nadie puede poner un azulejo.', oneMore: 'Una estrella más', free: 'Gratis', retryHint: 'Pista: mira los huecos vivos. Muestran los colores que puedes poner ahora mismo.',
      guess: '¿Tú qué crees?', right: '¡Muy bien!', wrong: '¡Buen intento! Ahora ya lo sabes.', newWord: 'Palabra nueva', passport: 'Pasaporte', words: 'Palabras', cards: 'Hallazgos', stamps: 'Sellos', daily: 'Mosaico del día', dailyDone: 'Vuelve mañana', dailySub: 'Uno nuevo cada día', endless: 'Viaje sin fin',
      control: 'Control de pasaporte', means: '¿Qué significa?', stampOk: '¡Pasaporte sellado!', stampText: 'La próxima parada está abierta.', welcome: 'Te damos la bienvenida a', wearing: 'Aquí los fénecs llevan', locked: 'Termina los mosaicos anteriores para llegar aquí', soon: 'Próximamente', found: 'Encontrado', allFound: '¡Lo has encontrado todo en {city}!', streak: 'seguidos', tapAll: 'Aquí todo responde a tu dedo. ¡Prueba el mar!',
      settings: 'Ajustes', sound: 'Sonidos', music: 'Música', language: 'Idioma', reset: 'Empezar de cero', resetSure: '¿Borrar todo tu progreso?', yesErase: 'Borrar todo', cancel: 'Cancelar', credits: 'Datos contrastados con la UNESCO, enciclopedias y museos.',
      seatB: 'Estrella extra', shuffleB: 'Mezclar', masterB: 'Maâlem', seatD: 'Una estrella más para esperar, en este nivel', shuffleD: 'Reparte la fila de nuevo, en un orden ganador', masterD: 'El maestro pone todos los azulejos de quien espera, en cualquier sitio', newHelp: 'Nueva ayuda', atLevel: 'Nivel', noDates: 'No tienes suficientes dátiles', nobody: 'Nadie está esperando',
      dates: 'dátiles', share: 'Compartir', colours: 'Los colores', emptyWords: 'Termina un mosaico para aprender tu primera palabra', rank: ['Aprendiz', 'Artesanía', 'Maâlem'], finished: '¡El cuaderno está terminado!', finishedText: 'Diez ciudades, cincuenta mosaicos, cincuenta descubrimientos. El viaje sin fin es tuyo, ¡y cada día te espera un mosaico nuevo!', copied: 'Copiado', paused: 'Pausa', reviewQ: '¿Te acuerdas?', of: 'de', noGL: 'Este teléfono o navegador no puede mostrar 3D. Prueba otro navegador para jugar a Zelij Jam.', done: 'Listo', tapSkip: 'Toca para seguir', seeColours: 'Ver las palabras de los colores'
    },
    de: {
      title: 'Zelij Jam', loading: 'Die Fliesen werden geschnitten', play: 'Spielen', level: 'Level', next: 'Weiter', go: 'Los geht’s', back: 'Zurück', close: 'Schließen', retry: 'Nochmal', resume: 'Weiter', home: 'Karte', restart: 'Level neu starten',
      tapFennec: 'Tippe auf den Fennek!', throws: 'Er wirft seine Fliesen neben die schon gelegten', nice: 'Jetzt vollende den Stern', seats: 'Noch Fliesen übrig? Dann wird auf einem Stern gewartet. Halte Sterne frei!',
      wordsTip: 'Ein Fennek ohne Glasur! Lies das Wort, um die Farbe zu erfahren', sleepTip: 'Hier wird geschlafen. Nach ein paar Fliesen geht es weiter',
      rowTip: 'Wer vorne steht, geht zuerst', full: 'Alle Sterne sind besetzt', failText: 'Kein Stern ist frei, und niemand kann eine Fliese legen.', oneMore: 'Ein Stern mehr', free: 'Gratis', retryHint: 'Tipp: Achte auf die leuchtenden Felder. Sie zeigen die Farben, die du jetzt legen kannst.',
      guess: 'Was meinst du?', right: 'Richtig!', wrong: 'Guter Versuch! Jetzt weißt du es.', newWord: 'Neues Wort', passport: 'Pass', words: 'Wörter', cards: 'Funde', stamps: 'Stempel', daily: 'Mosaik des Tages', dailyDone: 'Bis morgen', dailySub: 'Jeden Tag ein neues', endless: 'Endlose Reise',
      control: 'Passkontrolle', means: 'Was heißt das?', stampOk: 'Pass gestempelt!', stampText: 'Der nächste Halt ist offen.', welcome: 'Willkommen in', wearing: 'Hier tragen die Fenneks', locked: 'Vollende erst die Mosaike davor', soon: 'Bald', found: 'Gefunden', allFound: 'Du hast in {city} alles gefunden!', streak: 'in Folge', tapAll: 'Hier antwortet alles auf deinen Finger. Probier das Meer!',
      settings: 'Einstellungen', sound: 'Töne', music: 'Musik', language: 'Sprache', reset: 'Ganz von vorn beginnen', resetSure: 'Deinen ganzen Fortschritt löschen?', yesErase: 'Alles löschen', cancel: 'Abbrechen', credits: 'Fakten geprüft anhand von UNESCO, Lexika und Museen.',
      seatB: 'Extra-Stern', shuffleB: 'Mischen', masterB: 'Maâlem', seatD: 'Ein Stern mehr zum Warten, für dieses Level', shuffleD: 'Verteilt die Reihe neu, so dass du gewinnen kannst', masterD: 'Der Meister legt alle Fliesen von jemandem, der wartet, egal wo', newHelp: 'Neue Hilfe', atLevel: 'Level', noDates: 'Nicht genug Datteln', nobody: 'Niemand wartet',
      dates: 'Datteln', share: 'Teilen', colours: 'Die Farben', emptyWords: 'Vollende ein Mosaik, um dein erstes Wort zu lernen', rank: ['Lehrling', 'Geselle', 'Maâlem'], finished: 'Das Notizbuch ist fertig!', finishedText: 'Zehn Städte, fünfzig Mosaike, fünfzig Entdeckungen. Jetzt gehört dir die endlose Reise, und jeden Tag wartet ein neues Mosaik!', copied: 'Kopiert', paused: 'Pause', reviewQ: 'Weißt du es noch?', of: 'von', noGL: 'Dieses Handy oder dieser Browser kann kein 3D anzeigen. Versuch es mit einem anderen Browser.', done: 'Fertig', tapSkip: 'Tippen zum Fortfahren', seeColours: 'Farbwörter ansehen'
    },
    it: {
      title: 'Zelij Jam', loading: 'Tagliamo le piastrelle', play: 'Gioca', level: 'Livello', next: 'Avanti', go: 'Andiamo', back: 'Indietro', close: 'Chiudi', retry: 'Riprova', resume: 'Riprendi', home: 'Mappa', restart: 'Ricomincia il livello',
      tapFennec: 'Tocca il fennec!', throws: 'Lancia le sue piastrelle accanto a quelle già posate', nice: 'Ora completa la stella', seats: 'Avanzano piastrelle? Si aspetta su una stella. Tieni libere delle stelle!',
      wordsTip: 'Un fennec senza smalto! Leggi la parola per sapere il colore', sleepTip: 'Qui si dorme. Il risveglio arriva dopo qualche piastrella',
      rowTip: 'Il primo di ogni fila parte per primo', full: 'Tutte le stelle sono occupate', failText: 'Nessuna stella libera, e nessuno può posare una piastrella.', oneMore: 'Una stella in più', free: 'Gratis', retryHint: 'Suggerimento: guarda gli spazi accesi. Mostrano i colori che puoi posare adesso.',
      guess: 'Secondo te?', right: 'Esatto!', wrong: 'Bel tentativo! Ora lo sai.', newWord: 'Parola nuova', passport: 'Passaporto', words: 'Parole', cards: 'Scoperte', stamps: 'Timbri', daily: 'Mosaico del giorno', dailyDone: 'Torna domani', dailySub: 'Uno nuovo ogni giorno', endless: 'Viaggio senza fine',
      control: 'Controllo passaporto', means: 'Che cosa significa?', stampOk: 'Passaporto timbrato!', stampText: 'La prossima tappa è aperta.', welcome: 'Benvenuti a', wearing: 'Qui i fennec portano', locked: 'Finisci i mosaici precedenti per arrivare qui', soon: 'Prossimamente', found: 'Trovato', allFound: '{city}: hai trovato tutto!', streak: 'di fila', tapAll: 'Qui tutto risponde al tuo dito. Prova il mare!',
      settings: 'Impostazioni', sound: 'Suoni', music: 'Musica', language: 'Lingua', reset: 'Ricomincia da zero', resetSure: 'Cancellare tutti i progressi?', yesErase: 'Cancella tutto', cancel: 'Annulla', credits: 'Fatti verificati con UNESCO, enciclopedie e musei.',
      seatB: 'Stella extra', shuffleB: 'Mescola', masterB: 'Maâlem', seatD: 'Una stella in più per aspettare, in questo livello', shuffleD: 'Ridistribuisce la fila in un ordine vincente', masterD: 'Il maestro posa tutte le piastrelle di chi aspetta, ovunque', newHelp: 'Nuovo aiuto', atLevel: 'Livello', noDates: 'Non hai abbastanza datteri', nobody: 'Nessuno sta aspettando',
      dates: 'datteri', share: 'Condividi', colours: 'I colori', emptyWords: 'Completa un mosaico per imparare la tua prima parola', rank: ['Apprendista', 'Artigiano', 'Maâlem'], finished: 'Il quaderno è finito!', finishedText: 'Dieci città, cinquanta mosaici, cinquanta scoperte. Il viaggio senza fine è tuo, e ogni giorno ti aspetta un nuovo mosaico!', copied: 'Copiato', paused: 'Pausa', reviewQ: 'Te lo ricordi?', of: 'di', noGL: 'Questo telefono o browser non può mostrare il 3D. Prova un altro browser per giocare a Zelij Jam.', done: 'Fatto', tapSkip: 'Tocca per continuare', seeColours: 'Vedi le parole dei colori'
    }
  };

  const VOICES = [];
  const CARDS = [].concat(...STOPS.map((s, i) => s.cards.map(c => ({ ...c, stop: i }))));
  root.ZContent = { LANGS, SOON, STOPS, CARDS, MUSIC, COLOR_WORDS, SAY, UI, VOICES };
})(typeof globalThis !== 'undefined' ? globalThis : window);
