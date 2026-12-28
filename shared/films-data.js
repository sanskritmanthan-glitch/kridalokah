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
export const SLOT = "10:00 AM IST";
export const FILMS = [
  { id: "kiratarjuniyam", kind: "movie", ready: true, trailer: true, sanskrit: "caption", sa: "किरातार्जुनीयव्यायोगः", en: "Kirātārjunīya-vyāyogaḥ", gloss: "Arjuna and the Hunter",
    by: "Kavi Vatsarāja", text: "Rūpakaṣaṭkam, Gaekwad's Oriental Series 8, ed. Chimanlal D. Dalal, Baroda, 1918", mins: 41,
    day: "2027-01-01", release: null, rasa: "वीरः · अद्भुतः", rasaEn: "Heroic, with wonder",
    hook: "One boar. Two arrows. Two hunters, and neither will step aside.",
    line: "गाण्डीव! तस्य भवतः किटिपाटनार्थमारोपयन्नपि गुणं व्यपरोपयामि॥", lineEn: "Gāṇḍīva, I string you to split a boar. I give you your string and take away your honour.",
    story: ["High in the Himālaya, Arjuna sits in penance with his great bow beside him. Heavenly women, an old sage and Indra himself come to try his resolve. He asks for only one thing: the weapon that will win back his brothers' kingdom.",
      "Then a monstrous boar charges out of the forest, and the sages run. Arjuna strings Gāṇḍīva. But a mountain hunter has raised his bow at the same moment, and he says the boar is his."],
    end: "Who is the hunter?",
    cast: [["अर्जुनः","Arjuna"],["किरातः","The Kirāta"],["सिद्धादेशः","Siddhādeśa"],["महेन्द्रः","Indra"],["शार्दूलः","Śārdūla"],["कण्ठीरवः","Kaṇṭhīrava"]],
    chapters: [], subs: ["en", "hi", "te"] },
  { id: "saugandhikaharanam", kind: "movie", ready: true, trailer: true, sanskrit: "caption", sa: "सौगन्धिकाहरणम्", en: "Saugandhikāharaṇam", gloss: "The Quest for the Golden Lotus",
    by: "Kavi Viśvanātha", text: "Kāvyamālā 74, Nirṇayasāgara Press, 1902", mins: 28,
    day: "2027-01-01", release: null, rasa: "वीरः · अद्भुतः", rasaEn: "Heroic, with wonder",
    hook: "She asked for a flower. An old monkey's tail lies across the path.",
    line: "तेजोभिराक्षिपति चाक्षुषमेष धैर्यं त्यक्तोपराग इव तिग्मकरः प्रवीरः॥", lineEn: "His splendour overpowers my sight. This hero is like the sun freed from an eclipse.",
    story: ["The wind brings Draupadī a single golden flower, and she longs for more. Bhīma takes his mace and follows the fragrance into the forests of Gandhamādana.",
      "An old monkey sits by the path with his tail stretched across it, and he will not move. Beyond him, somewhere, is a hidden lake that the Yakṣas guard for Kubera."],
    end: "Who is the old one on the path?",
    cast: [["भीमसेनः","Bhīmasena"],["हनूमान्","Hanumān"],["द्रौपदी","Draupadī"],["कुबेरः","Kubera"],["कञ्चुकी","The chamberlain"],["युधिष्ठिरः","Yudhiṣṭhira"]],
    chapters: [], subs: ["en", "hi", "te"] },
  { id: "madhyamavyayoga", kind: "movie", ready: true, trailer: true, sanskrit: "caption", sa: "मध्यमव्यायोगः", en: "Madhyamavyāyoga", gloss: "The Middle One", mins: 33,
    day: "2027-01-01", release: null, rasa: "वीरः · अद्भुतः", rasaEn: "Heroic, with wonder and laughter",
    hook: "A giant calls one name into the forest. The wrong man answers.",
    line: "भो भो मध्यम! मध्यम! शीघ्रमागच्छ।", lineEn: "You there, Middle One! Middle One! Come quickly!",
    story: ["A family of five is crossing the forest when a giant steps onto the path. His mother is fasting, he says politely, and he must bring her one human being. The family may choose which.",
      "The father will not part with the eldest. The mother clings to the youngest. The middle son understands, and asks only for a moment to drink some water."],
    end: "Who comes when the giant calls?",
    cast: [["घटोत्कचः","Ghaṭotkaca"],["भीमसेनः","Bhīmasena"],["हिडिम्बा","Hiḍimbā"],["केशवदासः","Keśavadāsa, the father"],["मध्यमः","The middle son"]],
    chapters: [], subs: ["en", "hi", "te"] },
  { id: "pancaratram", kind: "series", ready: true, trailer: true, sanskrit: "caption", sa: "पञ्चरात्रम्", en: "Pañcarātram", gloss: "Five Nights", mins: 84,
    day: "2027-01-01", release: null, rasa: "वीरः", rasaEn: "Heroic",
    hook: "A teacher asks his fee: half a kingdom. He has five nights to earn it.",
    line: "त्वं पाण्डवानां कुरु संविभागमेषा च भिक्षा मम दक्षिणा च॥", lineEn: "Give the Pāṇḍavas their share. This is my alms, this is my fee.",
    story: ["Duryodhana has finished a great sacrifice, and he asks his teacher Droṇa to name any fee. Droṇa weeps, and asks for one thing: give the exiled Pāṇḍavas their share of the kingdom.",
      "The king agrees on one condition. The five brothers, hidden for a year where no one can find them, must be found within five nights. Then news comes of a strange fighter in the city of Virāṭa."],
    end: "Can five men in hiding be found in five nights?",
    cast: [["दुर्योधनः","Duryodhana"],["द्रोणः","Droṇa"],["भीष्मः","Bhīṣma"],["शकुनिः","Śakuni"],["विराटः","Virāṭa"],["बृहन्नला","Bṛhannalā"],["अभिमन्युः","Abhimanyu"]],
    chapters: [], subs: ["en", "hi", "te"],
    episodes: [
      { sa: "गुरुदक्षिणा", en: "The Teacher's Fee", mins: 32 },
      { sa: "गोग्रहणम्", en: "The Cattle Raid", mins: 38 },
      { sa: "पञ्चरात्रोऽपि वर्तते", en: "The Five Nights Are Not Yet Over", mins: 14 }
    ] },
  { id: "dutavakyam", kind: "movie", ready: true, trailer: true, sanskrit: "picture", sa: "दूतवाक्यम्", en: "Dūtavākyam", gloss: "The Envoy's Words", mins: 40,
    day: "2027-01-01", release: null, rasa: "वीरः · अद्भुतः", rasaEn: "Heroic, with wonder",
    hook: "One envoy. One hundred enemies. Everyone is forbidden to stand.",
    line: "त्वदर्थात् कुरुवंशोऽयमचिरान्नाशमेष्यति॥", lineEn: "Because of you, this house of Kuru will soon be no more.",
    story: ["In the golden hall of Hastināpura, Duryodhana gives an order: when Kṛṣṇa enters, no king shall rise. Whoever stands will be fined.",
      "The doors open. Kṛṣṇa has come alone, with one last offer of peace. The king has ropes ready."],
    end: "Can you tie up the one who holds the world?",
    cast: [["वासुदेवः","Kṛṣṇa"],["दुर्योधनः","Duryodhana"],["धृतराष्ट्रः","Dhṛtarāṣṭra"],["बादरायणः","Bādarāyaṇa, the chamberlain"],["सुदर्शनः","Sudarśana"]],
    chapters: [], subs: ["en", "hi", "te"] },
  { id: "dutaghatotkacam", kind: "movie", ready: true, trailer: true, sanskrit: "caption", sa: "दूतघटोत्कचम्", en: "Dūtaghaṭotkacam", gloss: "Ghaṭotkaca the Envoy", mins: 37,
    day: "2027-01-01", release: null, rasa: "करुणः · वीरः", rasaEn: "Tragic and heroic",
    hook: "A boy has been killed. The one who brings the answer is not a man.",
    line: "हैडिम्बोऽस्मि घटोत्कचो यदुपतेर्वाक्यं गृहीत्वागतो", lineEn: "I am Hiḍimbā's son, Ghaṭotkaca, and I have come with the word of the lord of the Yadus.",
    story: ["Abhimanyu has fallen, one against many. In the Kaurava camp some rejoice. The blind old king does not: he can already hear what is coming.",
      "Then a messenger walks in from the other side. He is Bhīma's son, half giant, and he carries the words of Kṛṣṇa."],
    end: "Will they let him finish?",
    cast: [["घटोत्कचः","Ghaṭotkaca"],["धृतराष्ट्रः","Dhṛtarāṣṭra"],["गान्धारी","Gāndhārī"],["दुःशला","Duḥśalā"],["दुर्योधनः","Duryodhana"]],
    chapters: [], subs: ["en", "hi", "te"] },
  { id: "karnabharam", kind: "movie", ready: true, trailer: true, sanskrit: "picture", sa: "कर्णभारम्", en: "Karṇabhāram", gloss: "The Burden of Karṇa", mins: 25,
    day: "2027-01-01", release: null, rasa: "वीरः · करुणः", rasaEn: "Heroic and tragic",
    hook: "He has never refused a beggar. Today the beggar asks for his life.",
    line: "हुतं च दत्तं च तथैव तिष्ठति।", lineEn: "What is offered, and what is given: that alone endures.",
    story: ["The last great battle is waiting. Karṇa's chariot is ready, the horses are restless, and for the first time in his life the greatest giver on earth is afraid.",
      "He carries a mother's secret, a teacher's curse, and golden armour no weapon can pierce. Then, from the side of the road, an old man's voice calls out for alms."],
    end: "What will he give?",
    cast: [["कर्णः","Karṇa"],["शल्यः","Śalya, his charioteer"],["शक्रः","The old Brāhmaṇa"],["भटः","A soldier"],["देवदूतः","A messenger"]],
    chapters: [], subs: ["en", "hi", "te"] },
  { id: "urubhangam", kind: "movie", ready: true, trailer: true, sanskrit: "caption", sa: "ऊरुभङ्गम्", en: "Ūrubhaṅgam", gloss: "The Broken Thighs", mins: 47,
    day: "2027-01-01", release: null, rasa: "करुणः", rasaEn: "Tragic",
    hook: "He held a kingdom. Now he cannot hold his own little son on his lap.",
    line: "येनैव मानेन समं प्रसूतस्तेनैव मानेन दिवं प्रयामि।", lineEn: "With that same honour with which I was born, I go to heaven.",
    story: ["The war is over but for one last duel. Bhīma and Duryodhana meet with maces, while Kṛṣṇa, Vyāsa and Balarāma look on, and a rule is broken.",
      "Duryodhana lies on the field with his thighs crushed. Across the ruined plain come his blind father, his mother, his queens, and a small boy calling for him."],
    end: "What does a proud man say at the end?",
    cast: [["दुर्योधनः","Duryodhana"],["बलदेवः","Balarāma"],["धृतराष्ट्रः","Dhṛtarāṣṭra"],["गान्धारी","Gāndhārī"],["दुर्जयः","Durjaya, his little son"],["अश्वत्थामा","Aśvatthāman"]],
    chapters: [], subs: ["en", "hi", "te"] }
];
// The great picture in the middle of the films page: a title in the making, not yet a film with a page of its own.
// slides: pictures shown in turn (one picture = it stands still). When its trailer is ready, move it into FILMS above.
export const NEXT = { id: "sundarakandam", sa: "सुन्दरकाण्डम्", en: "Sundarakāṇḍam", gloss: "from the Rāmāyaṇa of Maharṣi Vālmīki", slides: ["/films-art/sundarakandam-square.webp"] };
// The other titles in the making: on the films page they show only the name, the direction and "Coming soon".
// color: the ground of the card until the title has a picture. When one is finished, move it into FILMS.
export const SOON = [
  { id: "dutangadam", sa: "दूताङ्गदम्", en: "Dūtāṅgadam", color: "#6b1f3a,#1a0a16" },
  { id: "mudrarakshasam", sa: "मुद्राराक्षसम्", en: "Mudrārākṣasam", color: "#5a1020,#1c0610" },
  { id: "mrcchakatikam", sa: "मृच्छकटिकम्", en: "Mṛcchakaṭikam", color: "#7a3d12,#241006" },
  { id: "meghadutam", sa: "मेघदूतम्", en: "Meghadūtam", color: "#1f4266,#0a1524" }
];
export const MOVIES = FILMS.filter(f => f.kind === "movie"), SERIES = FILMS.filter(f => f.kind === "series");
// one episode as a playable film: what it does not say itself comes from the series
export const episode = (f, n) => f?.episodes?.[n - 1] && { ...f, episodes: undefined, ...f.episodes[n - 1], id: `${f.id}-${n}`, art: f.id, series: f.id, n };
export const film = id => FILMS.find(f => f.id === id) || (m => m && episode(FILMS.find(f => f.id === m[1]), +m[2]))(/^([a-z]+)-([1-9]\d?)$/.exec(id || ""));
export const isOpen = (f, now = Date.now()) => !!(f && f.release && Date.parse(f.release) <= now);
export const SUB_NAMES = { sa: "संस्कृतम्", en: "English", hi: "हिन्दी", te: "తెలుగు" };
