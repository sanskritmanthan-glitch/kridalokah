// Kalālokaḥ: the films. Used by the pages AND by the streaming service (functions/api/film).
// release: the exact opening moment, e.g. "2027-01-01T18:00:00+05:30".
//   null = locked. While it is null nothing can be played, whatever else is ready.
// day: the date shown on the pages while the time is not fixed.
// ready: true = the film is finished, so its page tells the story. Otherwise the page shows only
//   the title, the direction and "Coming soon".
// sanskrit: "picture" = the Sanskrit subtitles are part of the picture; "caption" = the player draws them, always.
// trailer: true = one śloka of the film, open to all, in /films-trailer/<id>/.
// kind: "movie" (one film) or "series" (episodes). Episode n of a series has the id <series>-<n>;
//   it is prepared, stored and streamed under that id, and may have its own release, chapters and subs.
// The order is the order of the story in the Mahābhārata: the forest years, the thirteenth year, the embassy,
// Abhimanyu's fall, Karṇa's last day, the end of Duryodhana. Home page, films page and "next film" all follow it.
export const FILMS = [
  { id: "madhyamavyayoga", kind: "movie", ready: true, trailer: true, sanskrit: "caption", sa: "मध्यमव्यायोगः", en: "Madhyamavyāyoga", gloss: "The Middle One",
    day: "2027-01-01", release: null, rasa: "वीरः · अद्भुतः", rasaEn: "Heroic, with wonder and laughter",
    hook: "A giant calls one name into the forest. The wrong man answers.",
    line: "भो भो मध्यम! मध्यम! शीघ्रमागच्छ।", lineEn: "You there, Middle One! Middle One! Come quickly!",
    story: ["A family of five is crossing the forest when a giant steps onto the path. His mother is fasting, he says politely, and he must bring her one human being. The family may choose which.",
      "The father will not part with the eldest. The mother clings to the youngest. The middle son understands, and asks only for a moment to drink some water."],
    end: "Who comes when the giant calls?",
    cast: [["घटोत्कचः","Ghaṭotkaca"],["भीमसेनः","Bhīmasena"],["हिडिम्बा","Hiḍimbā"],["केशवदासः","Keśavadāsa, the father"],["मध्यमः","The middle son"]],
    chapters: [], subs: ["en", "hi", "te"] },
  { id: "pancaratram", kind: "series", ready: false, sa: "पञ्चरात्रम्", en: "Pañcarātram", gloss: "Five Nights",
    day: null, release: null, chapters: [], subs: [],
    episodes: [
      { sa: "गुरुदक्षिणा", en: "The Teacher's Fee" },
      { sa: "गोग्रहणम्", en: "The Cattle Raid" },
      { sa: "पञ्चरात्रोऽपि वर्तते", en: "The Five Nights Are Not Yet Over" }
    ] },
  { id: "dutavakyam", kind: "movie", ready: true, trailer: true, sanskrit: "picture", sa: "दूतवाक्यम्", en: "Dūtavākyam", gloss: "The Envoy's Words",
    day: "2027-01-01", release: null, rasa: "वीरः · अद्भुतः", rasaEn: "Heroic, with wonder",
    hook: "One envoy. One hundred enemies. Everyone is forbidden to stand.",
    line: "त्वदर्थात् कुरुवंशोऽयमचिरान्नाशमेष्यति॥", lineEn: "Because of you, this house of Kuru will soon be no more.",
    story: ["In the golden hall of Hastināpura, Duryodhana gives an order: when Kṛṣṇa enters, no king shall rise. Whoever stands will be fined.",
      "The doors open. Kṛṣṇa has come alone, with one last offer of peace. The king has ropes ready."],
    end: "Can you tie up the one who holds the world?",
    cast: [["वासुदेवः","Kṛṣṇa"],["दुर्योधनः","Duryodhana"],["धृतराष्ट्रः","Dhṛtarāṣṭra"],["बादरायणः","Bādarāyaṇa, the chamberlain"],["सुदर्शनः","Sudarśana"]],
    chapters: [], subs: ["en", "hi", "te"] },
  { id: "dutaghatotkacam", kind: "movie", ready: true, trailer: true, sanskrit: "caption", sa: "दूतघटोत्कचम्", en: "Dūtaghaṭotkacam", gloss: "Ghaṭotkaca the Envoy",
    day: "2027-01-01", release: null, rasa: "करुणः · वीरः", rasaEn: "Tragic and heroic",
    hook: "A boy has been killed. The one who brings the answer is not a man.",
    line: "हैडिम्बोऽस्मि घटोत्कचो यदुपतेर्वाक्यं गृहीत्वागतो", lineEn: "I am Hiḍimbā's son, Ghaṭotkaca, and I have come with the word of the lord of the Yadus.",
    story: ["Abhimanyu has fallen, one against many. In the Kaurava camp some rejoice. The blind old king does not: he can already hear what is coming.",
      "Then a messenger walks in from the other side. He is Bhīma's son, half giant, and he carries the words of Kṛṣṇa."],
    end: "Will they let him finish?",
    cast: [["घटोत्कचः","Ghaṭotkaca"],["धृतराष्ट्रः","Dhṛtarāṣṭra"],["गान्धारी","Gāndhārī"],["दुःशला","Duḥśalā"],["दुर्योधनः","Duryodhana"]],
    chapters: [], subs: ["en", "hi", "te"] },
  { id: "karnabharam", kind: "movie", ready: true, trailer: true, sanskrit: "picture", sa: "कर्णभारम्", en: "Karṇabhāram", gloss: "The Burden of Karṇa",
    day: "2027-01-01", release: null, rasa: "वीरः · करुणः", rasaEn: "Heroic and tragic",
    hook: "He has never refused a beggar. Today the beggar asks for his life.",
    line: "हुतं च दत्तं च तथैव तिष्ठति।", lineEn: "What is offered, and what is given: that alone endures.",
    story: ["The last great battle is waiting. Karṇa's chariot is ready, the horses are restless, and for the first time in his life the greatest giver on earth is afraid.",
      "He carries a mother's secret, a teacher's curse, and golden armour no weapon can pierce. Then, from the side of the road, an old man's voice calls out for alms."],
    end: "What will he give?",
    cast: [["कर्णः","Karṇa"],["शल्यः","Śalya, his charioteer"],["शक्रः","The old Brāhmaṇa"],["भटः","A soldier"],["देवदूतः","A messenger"]],
    chapters: [], subs: ["en", "hi", "te"] },
  { id: "urubhangam", kind: "movie", ready: true, trailer: true, sanskrit: "caption", sa: "ऊरुभङ्गम्", en: "Ūrubhaṅgam", gloss: "The Broken Thighs",
    day: "2027-01-01", release: null, rasa: "करुणः", rasaEn: "Tragic",
    hook: "He held a kingdom. Now he cannot hold his own little son on his lap.",
    line: "येनैव मानेन समं प्रसूतस्तेनैव मानेन दिवं प्रयामि।", lineEn: "With that same honour with which I was born, I go to heaven.",
    story: ["The war is over but for one last duel. Bhīma and Duryodhana meet with maces, while Kṛṣṇa, Vyāsa and Balarāma look on, and a rule is broken.",
      "Duryodhana lies on the field with his thighs crushed. Across the ruined plain come his blind father, his mother, his queens, and a small boy calling for him."],
    end: "What does a proud man say at the end?",
    cast: [["दुर्योधनः","Duryodhana"],["बलदेवः","Balarāma"],["धृतराष्ट्रः","Dhṛtarāṣṭra"],["गान्धारी","Gāndhārī"],["दुर्जयः","Durjaya, his little son"],["अश्वत्थामा","Aśvatthāman"]],
    chapters: [], subs: ["en", "hi", "te"] }
];
export const MOVIES = FILMS.filter(f => f.kind === "movie"), SERIES = FILMS.filter(f => f.kind === "series");
// one episode as a playable film: what it does not say itself comes from the series
export const episode = (f, n) => f?.episodes?.[n - 1] && { ...f, episodes: undefined, ...f.episodes[n - 1], id: `${f.id}-${n}`, art: f.id, series: f.id, n };
export const film = id => FILMS.find(f => f.id === id) || (m => m && episode(FILMS.find(f => f.id === m[1]), +m[2]))(/^([a-z]+)-([1-9]\d?)$/.exec(id || ""));
export const isOpen = (f, now = Date.now()) => !!(f && f.release && Date.parse(f.release) <= now);
export const SUB_NAMES = { sa: "संस्कृतम्", en: "English", hi: "हिन्दी", te: "తెలుగు" };
