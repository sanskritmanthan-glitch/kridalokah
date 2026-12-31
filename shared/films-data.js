// Kalālokaḥ: the films. Used by the pages AND by the streaming service (functions/api/film).
// release: the exact opening moment, e.g. "2027-01-01T18:00:00+05:30".
//   null = locked. While it is null nothing can be played, whatever else is ready.
// day: the date shown on the pages while the time is not fixed.
// ready: true = the film is finished, so its page tells the story. Otherwise the page shows only
//   the title, the direction and "Coming soon".
// sanskrit: "picture" = the Sanskrit subtitles are part of the picture; "caption" = the player draws them, always.
// mins: running time in minutes, with the common opening (1 min 38 s) that stands before every film.
// by, text: the poet and the printed edition; without them, Bhāsa and the Trivandrum edition of 1912.
// SLOT: the hour of the day shown with the date. It only shows the plan; a film opens by its own `release`.
// trailer: true = one śloka of the film, open to all, in /films-trailer/<id>/.
// kind: "movie" (one film) or "series" (episodes). Episode n of a series has the id <series>-<n>;
//   it is prepared, stored and streamed under that id, and may have its own release, chapters and subs.
// The order is the order of the story in the Mahābhārata: the forest years, the thirteenth year, the embassy,
// Abhimanyu's fall, Karṇa's last day, the end of Duryodhana. Home page, films page and "next film" all follow it.
// OPENS: all films open by themselves at this moment (the owner, 29 Dec 2026). The service checks the time itself.
export const OPENS = "2027-01-01T12:00:00+05:30";
// The Full HD films are stored under <id>-hd; nothing stored before under <id> can open.
export const store = id => id + "-hd";
export const SLOT = "12 noon IST";
export const FILMS = [
  { id: "sundarakandam", poet: "valmiki", source: "ram", moods: ["devotion", "envoy", "heroic", "wonder"], kind: "movie", ready: true, trailer: true, sanskrit: "caption", sa: "सुन्दरकाण्डम्", en: "Sundarakāṇḍam", gloss: "Hanumān's Leap to Laṅkā",
    by: "Maharṣi Vālmīki", text: "Śrīmad Vālmīki Rāmāyaṇa, selected ślokas of the Sundarakāṇḍa", mins: 44,
    day: "2027-01-01", release: OPENS, rasa: "वीरः · अद्भुतः · भक्तिः", rasaEn: "Heroic, with wonder and devotion",
    hook: "One leap across the ocean. One ring. One hope for Sītā.",
    line: "जयत्यतिबलो रामो लक्ष्मणश्च महाबलः।", lineEn: "Victory to Rāma of surpassing might, and to mighty Lakṣmaṇa!",
    story: ["Sītā has been carried away, and no one knows where. Hanumān stands on the shore, grows as tall as a mountain, and leaps over the sea to Laṅkā.",
      "By night he searches the golden city, palace after palace, until he comes to a garden of aśoka trees, and to a lady in worn yellow silk who will not look at Rāvaṇa."],
    end: "How does one messenger shake a whole city?",
    cast: [["हनूमान्","Hanumān"],["सीता","Sītā"],["रावणः","Rāvaṇa"],["रामः","Rāma"],["लक्ष्मणः","Lakṣmaṇa"],["विभीषणः","Vibhīṣaṇa"]],
    chapters: [], subs: ["sa", "en", "hi", "te"] },
  { id: "meghadutam", poet: "kalidasa", source: "poem", moods: ["romantic", "envoy"], kind: "movie", ready: true, trailer: true, sanskrit: "caption", sa: "मेघदूतम्", en: "Meghadūtam", gloss: "The Cloud Messenger",
    by: "Mahākavi Kālidāsa", text: "54 selected verses, in the numbering of S. K. De's edition", mins: 34,
    day: "2027-01-01", release: OPENS, rasa: "शृङ्गारः", rasaEn: "Romantic: love in separation",
    hook: "He has no one to carry his letter, so he asks a cloud.",
    line: "आषाढस्य प्रथमदिवसे मेघमाश्लिष्टसानुम्", lineEn: "On the first day of Āṣāḍha he saw a cloud embracing the peak.",
    story: ["A Yakṣa, careless in his duty, is banished for a year from his home and from his wife. On the hill of Rāmagiri the months pass, and the gold bracelet slips from his thin wrist.",
      "Then the first cloud of the rains rests on the peak. He offers it flowers and shows it the road north, over rivers, cities and temples, all the way to Alakā, where she is counting the days."],
    end: "What message would you give a cloud?",
    cast: [["यक्षः","The Yakṣa"],["यक्षपत्नी","The Yakṣa's wife"],["मेघः","The cloud"],["कुबेरः","Kubera"],["शिवः","Śiva"]],
    chapters: [], subs: ["sa", "en", "hi", "te"] },
  { id: "mrcchakatikam", poet: "sudraka", source: "play", moods: ["romantic", "humour", "intrigue"], kind: "movie", ready: true, trailer: true, sanskrit: "caption", sa: "मृच्छकटिकम्", en: "Mṛcchakaṭikam", gloss: "The Little Clay Cart",
    by: "Śūdraka", text: "Nirṇayasāgara Press, ed. Parab, 1936", mins: 78,
    day: "2027-01-01", release: OPENS, rasa: "शृङ्गारः · हास्यः", rasaEn: "Romantic, with laughter",
    hook: "A child cries for a golden cart. The answer nearly costs a man his life.",
    line: "सुखं हि दुःखान्यनुभूय शोभते घनान्धकारेष्विव दीपदर्शनम्।", lineEn: "Joy is beautiful after sorrow, like the sight of a lamp in deep darkness.",
    story: ["In Ujjayinī lives Cārudatta, who has given away all his wealth, and Vasantasenā, who could have anyone and loves only him. The king's foolish brother-in-law wants her for himself.",
      "She leaves her jewels in Cārudatta's care, and a thief breaks in. His little son has only a clay cart to play with, so she fills it with gold. Then, in a garden, everything goes wrong."],
    end: "Who will believe a poor man?",
    cast: [["चारुदत्तः","Cārudatta"],["वसन्तसेना","Vasantasenā"],["मैत्रेयः","Maitreya, his friend"],["शकारः","Śakāra"],["शर्विलकः","Śarvilaka, the thief"],["रोहसेनः","Rohasena, the little son"],["आर्यकः","Āryaka"]],
    chapters: [], subs: ["sa", "en", "hi", "te"] },
  { id: "mudrarakshasam", poet: "visakhadatta", source: "play", moods: ["intrigue", "heroic"], kind: "movie", ready: true, trailer: true, sanskrit: "caption", sa: "मुद्राराक्षसम्", en: "Mudrārākṣasam", gloss: "The Signet Ring of Rākṣasa",
    by: "Viśākhadatta", text: "Bombay Sanskrit Series 27, 1918", mins: 54,
    day: "2027-01-01", release: OPENS, rasa: "वीरः", rasaEn: "Heroic: a battle of minds",
    hook: "No battle is fought. One ring falls into the wrong hands.",
    story: ["Candragupta sits on the throne of the Nandas, and Cāṇakya has put him there. But Rākṣasa, the old king's loyal minister, is still free, and he is planning his return.",
      "Cāṇakya does not want Rākṣasa dead. He wants him for the king. He has a letter, a few spies whom nobody suspects, and a ring with Rākṣasa's name on it."],
    end: "How do you win over a man who cannot be bought?",
    cast: [["चाणक्यः","Cāṇakya"],["राक्षसः","Rākṣasa"],["चन्द्रगुप्तः","Candragupta"],["मलयकेतुः","Malayaketu"],["भागुरायणः","Bhāgurāyaṇa"],["चन्दनदासः","Candanadāsa"],["सिद्धार्थकः","Siddhārthaka"]],
    chapters: [], subs: ["sa", "en", "hi", "te"] },
  { id: "dutangadam", poet: "subhata", source: "ram", moods: ["envoy", "heroic", "wonder"], kind: "movie", ready: true, trailer: true, sanskrit: "caption", sa: "दूताङ्गदम्", en: "Dūtāṅgadam", gloss: "Aṅgada the Envoy, a shadow play",
    by: "Kavi Subhaṭa", mins: 32,
    day: "2027-01-01", release: OPENS, rasa: "वीरः", rasaEn: "Heroic",
    hook: "One young Vānara walks alone into the court of ten heads.",
    line: "उद्योगिनं पुरुषसिंहमुपैति लक्ष्मीः", lineEn: "Fortune comes to the lion among men who strives.",
    story: ["The bridge is built and the army is at the gates of Laṅkā. Before the war, Rāma sends one last envoy: Aṅgada, son of Vālin.",
      "Told with leather puppets on a lamplit screen, in the old way of the shadow theatre. Rāvaṇa has mockery ready, and a trick: a false Sītā."],
    end: "Will the ten heads listen?",
    cast: [["अङ्गदः","Aṅgada"],["रावणः","Rāvaṇa"],["रामः","Rāma"],["लक्ष्मणः","Lakṣmaṇa"],["मन्दोदरी","Mandodarī"],["विभीषणः","Vibhīṣaṇa"]],
    chapters: [], subs: ["sa", "en", "hi", "te"] },
  { id: "kiratarjuniyam", poet: "vatsaraja", source: "mbh", moods: ["heroic", "wonder"], kind: "movie", ready: true, trailer: true, sanskrit: "caption", sa: "किरातार्जुनीयव्यायोगः", en: "Kirātārjunīya-vyāyogaḥ", gloss: "Arjuna and the Hunter",
    by: "Kavi Vatsarāja", text: "Rūpakaṣaṭkam, Gaekwad's Oriental Series 8, ed. Chimanlal D. Dalal, Baroda, 1918", mins: 41,
    day: "2027-01-01", release: OPENS, rasa: "वीरः · अद्भुतः", rasaEn: "Heroic, with wonder",
    hook: "One boar. Two arrows. Two hunters, and neither will step aside.",
    line: "गाण्डीव! तस्य भवतः किटिपाटनार्थमारोपयन्नपि गुणं व्यपरोपयामि॥", lineEn: "Gāṇḍīva, I string you to split a boar. I give you your string and take away your honour.",
    story: ["High in the Himālaya, Arjuna sits in penance with his great bow beside him. Heavenly women, an old sage and Indra himself come to try his resolve. He asks for only one thing: the weapon that will win back his brothers' kingdom.",
      "Then a monstrous boar charges out of the forest, and the sages run. Arjuna strings Gāṇḍīva. But a mountain hunter has raised his bow at the same moment, and he says the boar is his."],
    end: "Who is the hunter?",
    cast: [["अर्जुनः","Arjuna"],["किरातः","The Kirāta"],["सिद्धादेशः","Siddhādeśa"],["महेन्द्रः","Indra"],["शार्दूलः","Śārdūla"],["कण्ठीरवः","Kaṇṭhīrava"]],
    chapters: [], subs: ["sa", "en", "hi", "te"] },
  { id: "saugandhikaharanam", poet: "visvanatha", source: "mbh", moods: ["heroic", "wonder", "romantic"], kind: "movie", ready: true, trailer: true, sanskrit: "caption", sa: "सौगन्धिकाहरणम्", en: "Saugandhikāharaṇam", gloss: "The Quest for the Golden Lotus",
    by: "Kavi Viśvanātha", text: "Kāvyamālā 74, Nirṇayasāgara Press, 1902", mins: 28,
    day: "2027-01-01", release: OPENS, rasa: "वीरः · अद्भुतः", rasaEn: "Heroic, with wonder",
    hook: "She asked for a flower. An old monkey's tail lies across the path.",
    line: "तेजोभिराक्षिपति चाक्षुषमेष धैर्यं त्यक्तोपराग इव तिग्मकरः प्रवीरः॥", lineEn: "His splendour overpowers my sight. This hero is like the sun freed from an eclipse.",
    story: ["The wind brings Draupadī a single golden flower, and she longs for more. Bhīma takes his mace and follows the fragrance into the forests of Gandhamādana.",
      "An old monkey sits by the path with his tail stretched across it, and he will not move. Beyond him, somewhere, is a hidden lake that the Yakṣas guard for Kubera."],
    end: "Who is the old one on the path?",
    cast: [["भीमसेनः","Bhīmasena"],["हनूमान्","Hanumān"],["द्रौपदी","Draupadī"],["कुबेरः","Kubera"],["कञ्चुकी","The chamberlain"],["युधिष्ठिरः","Yudhiṣṭhira"]],
    chapters: [], subs: ["sa", "en", "hi", "te"] },
  { id: "madhyamavyayoga", poet: "bhasa", source: "mbh", moods: ["heroic", "humour", "family"], kind: "movie", ready: true, trailer: true, sanskrit: "caption", sa: "मध्यमव्यायोगः", en: "Madhyamavyāyoga", gloss: "The Middle One", mins: 33,
    day: "2027-01-01", release: OPENS, rasa: "वीरः · अद्भुतः", rasaEn: "Heroic, with wonder and laughter",
    hook: "A giant calls one name into the forest. The wrong man answers.",
    line: "भो भो मध्यम! मध्यम! शीघ्रमागच्छ।", lineEn: "You there, Middle One! Middle One! Come quickly!",
    story: ["A family of five is crossing the forest when a giant steps onto the path. His mother is fasting, he says politely, and he must bring her one human being. The family may choose which.",
      "The father will not part with the eldest. The mother clings to the youngest. The middle son understands, and asks only for a moment to drink some water."],
    end: "Who comes when the giant calls?",
    cast: [["घटोत्कचः","Ghaṭotkaca"],["भीमसेनः","Bhīmasena"],["हिडिम्बा","Hiḍimbā"],["केशवदासः","Keśavadāsa, the father"],["मध्यमः","The middle son"]],
    chapters: [], subs: ["sa", "en", "hi", "te"] },
  { id: "pancaratram", poet: "bhasa", source: "mbh", moods: ["heroic", "intrigue", "family"], kind: "movie", ready: true, trailer: true, sanskrit: "caption", sa: "पञ्चरात्रम्", en: "Pañcarātram", gloss: "Five Nights", mins: 77,
    day: "2027-01-01", release: OPENS, rasa: "वीरः", rasaEn: "Heroic",
    hook: "A teacher asks his fee: half a kingdom. He has five nights to earn it.",
    line: "त्वं पाण्डवानां कुरु संविभागमेषा च भिक्षा मम दक्षिणा च॥", lineEn: "Give the Pāṇḍavas their share. This is my alms, this is my fee.",
    story: ["Duryodhana has finished a great sacrifice, and he asks his teacher Droṇa to name any fee. Droṇa weeps, and asks for one thing: give the exiled Pāṇḍavas their share of the kingdom.",
      "The king agrees on one condition. The five brothers, hidden for a year where no one can find them, must be found within five nights. Then news comes of a strange fighter in the city of Virāṭa."],
    end: "Can five men in hiding be found in five nights?",
    cast: [["दुर्योधनः","Duryodhana"],["द्रोणः","Droṇa"],["भीष्मः","Bhīṣma"],["शकुनिः","Śakuni"],["विराटः","Virāṭa"],["बृहन्नला","Bṛhannalā"],["अभिमन्युः","Abhimanyu"]],
    chapters: [], subs: ["sa", "en", "hi", "te"] },
  { id: "dutavakyam", poet: "bhasa", source: "mbh", moods: ["envoy", "heroic", "intrigue", "wonder"], kind: "movie", ready: true, trailer: true, sanskrit: "caption", sa: "दूतवाक्यम्", en: "Dūtavākyam", gloss: "The Envoy's Words", mins: 40,
    day: "2027-01-01", release: OPENS, rasa: "वीरः · अद्भुतः", rasaEn: "Heroic, with wonder",
    hook: "One envoy. One hundred enemies. Everyone is forbidden to stand.",
    line: "त्वदर्थात् कुरुवंशोऽयमचिरान्नाशमेष्यति॥", lineEn: "Because of you, this house of Kuru will soon be no more.",
    story: ["In the golden hall of Hastināpura, Duryodhana gives an order: when Kṛṣṇa enters, no king shall rise. Whoever stands will be fined.",
      "The doors open. Kṛṣṇa has come alone, with one last offer of peace. The king has ropes ready."],
    end: "Can you tie up the one who holds the world?",
    cast: [["वासुदेवः","Kṛṣṇa"],["दुर्योधनः","Duryodhana"],["धृतराष्ट्रः","Dhṛtarāṣṭra"],["बादरायणः","Bādarāyaṇa, the chamberlain"],["सुदर्शनः","Sudarśana"]],
    chapters: [], subs: ["sa", "en", "hi", "te"] },
  { id: "dutaghatotkacam", poet: "bhasa", source: "mbh", moods: ["tragic", "envoy", "heroic"], kind: "movie", ready: true, trailer: true, sanskrit: "caption", sa: "दूतघटोत्कचम्", en: "Dūtaghaṭotkacam", gloss: "Ghaṭotkaca the Envoy", mins: 37,
    day: "2027-01-01", release: OPENS, rasa: "करुणः · वीरः", rasaEn: "Tragic and heroic",
    hook: "A boy has been killed. The one who brings the answer is not a man.",
    line: "हैडिम्बोऽस्मि घटोत्कचो यदुपतेर्वाक्यं गृहीत्वागतो", lineEn: "I am Hiḍimbā's son, Ghaṭotkaca, and I have come with the word of the lord of the Yadus.",
    story: ["Abhimanyu has fallen, one against many. In the Kaurava camp some rejoice. The blind old king does not: he can already hear what is coming.",
      "Then a messenger walks in from the other side. He is Bhīma's son, half giant, and he carries the words of Kṛṣṇa."],
    end: "Will they let him finish?",
    cast: [["घटोत्कचः","Ghaṭotkaca"],["धृतराष्ट्रः","Dhṛtarāṣṭra"],["गान्धारी","Gāndhārī"],["दुःशला","Duḥśalā"],["दुर्योधनः","Duryodhana"]],
    chapters: [], subs: ["sa", "en", "hi", "te"] },
  { id: "karnabharam", poet: "bhasa", source: "mbh", moods: ["tragic", "heroic"], kind: "movie", ready: true, trailer: true, sanskrit: "caption", sa: "कर्णभारम्", en: "Karṇabhāram", gloss: "The Burden of Karṇa", mins: 25,
    day: "2027-01-01", release: OPENS, rasa: "वीरः · करुणः", rasaEn: "Heroic and tragic",
    hook: "He has never refused a beggar. Today the beggar asks for his life.",
    line: "हुतं च दत्तं च तथैव तिष्ठति।", lineEn: "What is offered, and what is given: that alone endures.",
    story: ["The last great battle is waiting. Karṇa's chariot is ready, the horses are restless, and for the first time in his life the greatest giver on earth is afraid.",
      "He carries a mother's secret, a teacher's curse, and golden armour no weapon can pierce. Then, from the side of the road, an old man's voice calls out for alms."],
    end: "What will he give?",
    cast: [["कर्णः","Karṇa"],["शल्यः","Śalya, his charioteer"],["शक्रः","The old Brāhmaṇa"],["भटः","A soldier"],["देवदूतः","A messenger"]],
    chapters: [], subs: ["sa", "en", "hi", "te"] },
  { id: "urubhangam", poet: "bhasa", source: "mbh", moods: ["tragic", "family"], kind: "movie", ready: true, trailer: true, sanskrit: "caption", sa: "ऊरुभङ्गम्", en: "Ūrubhaṅgam", gloss: "The Broken Thighs", mins: 47,
    day: "2027-01-01", release: OPENS, rasa: "करुणः", rasaEn: "Tragic",
    hook: "He held a kingdom. Now he cannot hold his own little son on his lap.",
    line: "येनैव मानेन समं प्रसूतस्तेनैव मानेन दिवं प्रयामि।", lineEn: "With that same honour with which I was born, I go to heaven.",
    story: ["The war is over but for one last duel. Bhīma and Duryodhana meet with maces, while Kṛṣṇa, Vyāsa and Balarāma look on, and a rule is broken.",
      "Duryodhana lies on the field with his thighs crushed. Across the ruined plain come his blind father, his mother, his queens, and a small boy calling for him."],
    end: "What does a proud man say at the end?",
    cast: [["दुर्योधनः","Duryodhana"],["बलदेवः","Balarāma"],["धृतराष्ट्रः","Dhṛtarāṣṭra"],["गान्धारी","Gāndhārī"],["दुर्जयः","Durjaya, his little son"],["अश्वत्थामा","Aśvatthāman"]],
    chapters: [], subs: ["sa", "en", "hi", "te"] },
  { id: "sivatandavam", poet: "ravana", source: "stotra", moods: ["devotion", "wonder"], kind: "movie", ready: true, trailer: true, sanskrit: "caption", sa: "शिवताण्डवस्तोत्रम्", en: "Śivatāṇḍavastotram", gloss: "The Dance of Śiva",
    by: "Rāvaṇa, by tradition", text: "15 verses", mins: 12,
    day: "2027-01-01", release: OPENS, rasa: "भक्तिः · अद्भुतः", rasaEn: "Devotion, with wonder",
    hook: "The drum sounds, and the whole sky begins to dance.",
    line: "चकार चण्डताण्डवं तनोतु नः शिवः शिवम्॥", lineEn: "He danced the fierce Tāṇḍava. May that Śiva spread good upon us.",
    story: ["Gaṅgā whirls in His matted hair, the young moon is His crest, and fire burns on His forehead. To the sound of the ḍamaru, Śiva begins the Tāṇḍava.",
      "Rāvaṇa, the ten-headed king, sings what he sees, faster and faster, until pride has no place left in the song."],
    end: "When shall I be happy, saying only: Śiva?",
    cast: [["शिवः","Śiva"],["रावणः","Rāvaṇa"]], chapters: [], subs: ["sa", "en", "hi", "te"] },
  { id: "dasavataram", poet: "jayadeva", source: "stotra", moods: ["devotion", "wonder"], kind: "movie", ready: true, trailer: true, sanskrit: "caption", sa: "दशावतारस्तोत्रम्", en: "Daśāvatārastotram", gloss: "The Ten Descents of Viṣṇu",
    by: "Mahākavi Jayadeva", text: "Gītagovinda, the song of the ten avatāras", mins: 10,
    day: "2027-01-01", release: OPENS, rasa: "भक्तिः · अद्भुतः", rasaEn: "Devotion, with wonder",
    hook: "Ten times the world was in danger. Ten times He came.",
    line: "केशव धृतदशविधरूप जय जगदीश हरे॥", lineEn: "O Keśava, who took ten forms, victory to You, Hari, Lord of the world!",
    story: ["A great fish carries the Veda through the waters of the flood. A tortoise bears the earth on His back, and a boar lifts it on the tip of His tusk.",
      "From the pillar comes the man-lion, from the sacrifice the dwarf, and so through ten descents to the rider with the sword. Jayadeva sings them one after another, with one refrain for all."],
    end: "In which form will you know Him?",
    cast: [["केशवः","Keśava, in ten forms"]], chapters: [], subs: ["sa", "en", "hi", "te"] },
  { id: "gajendramoksam", poet: "vyasa", source: "stotra", moods: ["devotion", "wonder"], kind: "movie", ready: true, trailer: true, sanskrit: "caption", sa: "गजेन्द्रमोक्षः", en: "Gajendramokṣaḥ", gloss: "The Freeing of the Elephant King",
    by: "Maharṣi Vyāsa", text: "Śrīmad Bhāgavatam, Book 8", mins: 29,
    day: "2027-01-01", release: OPENS, rasa: "भक्तिः · अद्भुतः", rasaEn: "Devotion, with wonder",
    hook: "The strongest of the herd cannot free one foot.",
    line: "नारायणाखिलगुरो भगवन्नमस्ते॥", lineEn: "Nārāyaṇa, teacher of all, O Lord, salutation to You!",
    story: ["On Mount Trikūṭa, in the ocean of milk, the king of the elephants leads his thirsty herd to a lake of golden lotuses. In the water something is waiting.",
      "The crocodile takes his foot, and neither will let go. The years pass, his strength is failing, his family can do nothing. Then he remembers a prayer from another birth."],
    end: "Who comes when no one else can?",
    cast: [["गजेन्द्रः","Gajendra"],["श्रीहरिः","Śrī Hari"],["गरुडः","Garuḍa"],["ग्राहः","The crocodile"],["अगस्त्यः","Agastya"],["इन्द्रद्युम्नः","Indradyumna"]], chapters: [], subs: ["sa", "en", "hi", "te"] }
];
// The nine Durgās: nine short films, apart from the sixteen. On the films page they stand three by three between the two
// Telugu lines (the owner, 31 Dec 2026). No trailers and no subtitles, by his word. Stored and streamed as navadurga-1 … navadurga-9.
export const NAVADURGA = { id: "navadurga", poet: "", source: "stotra", moods: ["devotion", "wonder"], kind: "series", ready: true, sa: "नवदुर्गा", en: "Nava Durgā", gloss: "The Nine Forms of the Goddess", unit: "Durgā",
  day: "2027-01-01", release: "2027-01-01T00:45:00+05:30", // open before the sixteen, by the owner's word of 1 January 2027
  rasa: "भक्तिः · अद्भुतः", rasaEn: "Devotion, with wonder", hook: "Nine nights, nine forms, one Mother.", cast: [["दुर्गा","Durgā, in nine forms"]], chapters: [], subs: [],
  voice: "Dr. Prachiti Dabir",
  episodes: [{ sa: "शैलपुत्री", en: "Śailaputrī", mins: 2 }, { sa: "ब्रह्मचारिणी", en: "Brahmacāriṇī", mins: 2 }, { sa: "चन्द्रघण्टा", en: "Candraghaṇṭā", mins: 2 }, { sa: "कूष्माण्डा", en: "Kūṣmāṇḍā", mins: 2 }, { sa: "स्कन्दमाता", en: "Skandamātā", mins: 2 }, { sa: "कात्यायनी", en: "Kātyāyanī", mins: 2 }, { sa: "कालरात्रिः", en: "Kālarātri", mins: 2 }, { sa: "महागौरी", en: "Mahāgaurī", mins: 2 }, { sa: "सिद्धिदात्री", en: "Siddhidātrī", mins: 2 }] };
// The two rows of buttons on the films page, each in alphabetical order (the owner, 31 Dec 2026): every film has its poet and
// at least one genre here, and every genre has at least two films. Give a new film both.
export const POETS = {
  bhasa: ["भासः", "Bhāsa"], jayadeva: ["जयदेवः", "Jayadeva"], kalidasa: ["कालिदासः", "Kālidāsa"], ravana: ["रावणः", "Rāvaṇa"], subhata: ["सुभटः", "Subhaṭa"],
  sudraka: ["शूद्रकः", "Śūdraka"], valmiki: ["वाल्मीकिः", "Vālmīki"], vatsaraja: ["वत्सराजः", "Vatsarāja"], visakhadatta: ["विशाखदत्तः", "Viśākhadatta"],
  visvanatha: ["विश्वनाथः", "Viśvanātha"], vyasa: ["व्यासः", "Vyāsa"]
};
export const SOURCES = { mbh: ["महाभारतम्", "Mahābhārata"], ram: ["रामायणम्", "Rāmāyaṇa"], play: ["नाटकम्", "Classical play"], poem: ["काव्यम्", "Poem"], stotra: ["स्तोत्रम्", "Hymn stotra"] };
export const MOODS = {
  devotion: ["भक्तिः", "Devotion"], envoy: ["दौत्यम्", "Envoys"], family: ["कुटुम्बम्", "Family"], heroic: ["वीरः", "Heroic"], humour: ["हास्यः", "Humour"],
  intrigue: ["नीतिः", "Intrigue"], romantic: ["शृङ्गारः", "Romantic"], tragic: ["करुणः", "Tragic"], wonder: ["अद्भुतः", "Wonder"]
};
export const MOVIES = FILMS.filter(f => f.kind === "movie"), SERIES = FILMS.filter(f => f.kind === "series");
// one episode as a playable film: what it does not say itself comes from the series
export const episode = (f, n) => f?.episodes?.[n - 1] && { ...f, episodes: undefined, ...f.episodes[n - 1], id: `${f.id}-${n}`, art: f.id, series: f.id, n };
const title = id => FILMS.find(f => f.id === id) || (id === NAVADURGA.id ? NAVADURGA : undefined);
export const film = id => title(id) || (m => m && episode(title(m[1]), +m[2]))(/^([a-z]+)-([1-9]\d?)$/.exec(id || ""));
export const isOpen = (f, now = Date.now()) => !!(f && f.release && Date.parse(f.release) <= now);
export const SUB_NAMES = { sa: "संस्कृतम्", en: "English", hi: "हिन्दी", te: "తెలుగు",
  kn: "ಕನ್ನಡ", ta: "தமிழ்", ml: "മലയാളം", mr: "मराठी", bn: "বাংলা", gu: "ગુજરાતી", or: "ଓଡ଼ିଆ", pa: "ਪੰਜਾਬੀ", de: "Deutsch", fr: "Français", es: "Español", ja: "日本語" };
// Further subtitle languages. A film (or its trailer) is listed here only when all these files are in their place;
// until then the player offers the languages in its own "subs" alone.
const MORE = ["kn", "ta", "ml", "mr", "bn", "gu", "or", "pa", "de", "fr", "es", "ja"];
const MORE_FILM = FILMS.map(f => f.id), MORE_TRAILER = FILMS.map(f => f.id);
export const subsOf = (f, trailer) => (trailer ? MORE_TRAILER : MORE_FILM).includes(f.id) ? [...f.subs, ...MORE] : f.subs;

// Exact length of each trailer in seconds, measured from its own files (1 January 2027).
export const TRAILER_SECS = { dasavataram: 73, dutaghatotkacam: 73, dutangadam: 71, dutavakyam: 78, gajendramoksam: 81, karnabharam: 69, kiratarjuniyam: 78, madhyamavyayoga: 81, meghadutam: 89, mrcchakatikam: 117, mudrarakshasam: 99, pancaratram: 122, saugandhikaharanam: 68, sivatandavam: 77, sundarakandam: 93, urubhangam: 81 };
