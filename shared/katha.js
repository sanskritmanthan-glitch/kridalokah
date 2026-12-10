// Kathālokaḥ: story index + "today's story" rule, shared by the home banner and /stories.
// From START onward, one story a day in list order; before it, story 1. Add new stories at the end.
window.KATHA={
  start:[2026,12,9],
  list:[
    {id:"s1",h:"पशुपक्षिणः · Animals and birds",sa:"सरमा पणयश्च",en:"Saramā and the Paṇis",src:"Ṛgveda 10.108",moral:"Loyalty that cannot be bought"},
    {id:"s2",h:"वीराङ्गनाः · Women of courage",sa:"सुकन्या च्यवनश्च",en:"Sukanyā and Cyavana",src:"Śatapatha Brāhmaṇa 4.1.5",moral:"Own your mistakes; keep your word"},
    {id:"s3",h:"ऋषयः · Sages",sa:"सयुग्वा रैक्वः",en:"Raikva the cart-man",src:"Chāndogya Upaniṣad 4.1–3",moral:"Wisdom is not bought with wealth"},
    {id:"s4",h:"देवकथाः · When the gods learned",sa:"यक्षं देवाश्च",en:"The Yakṣa and the proud gods",src:"Kena Upaniṣad 3–4",moral:"Pride falls; our strength is borrowed"},
    {id:"s5",h:"देवकथाः · When the gods learned",sa:"द द द",en:"Da, Da, Da",src:"Bṛhadāraṇyaka Upaniṣad 5.2",moral:"Self-control, giving, compassion"},
    {id:"s6",h:"राजर्षयः · Kings of dharma",sa:"रन्तिदेवः",en:"Rantideva",src:"Bhāgavata Purāṇa 9.21",moral:"Compassion for everyone, without distinction"},
    {id:"s7",h:"ब्रह्मवादिन्यः · Women seers",sa:"मदालसायाः उल्लापः",en:"Madālasā's lullaby",src:"Mārkaṇḍeya Purāṇa 25–37",moral:"A mother is the first guru"},
    {id:"s10",h:"बालाः · Brave children",sa:"नचिकेताः",en:"Naciketas",src:"Kaṭha Upaniṣad 1",moral:"Choose the good over the merely pleasant"},
    {id:"s11",h:"भक्ताः · Devotees",sa:"गजेन्द्रमोक्षः",en:"Gajendra, the elephant king",src:"Bhāgavata Purāṇa 8.2–4",moral:"When our own strength fails, surrender finds help"},
    {id:"s12",h:"दानवीराः · Givers and sacrifice",sa:"दधीचिः",en:"Dadhīci",src:"Bhāgavata Purāṇa 6.9–10",moral:"The greatest gift is to give oneself for all"},
    {id:"s14",h:"ब्रह्मवादिन्यः · Women seers",sa:"गार्गी वाचक्नवी",en:"Gārgī's questions",src:"Bṛhadāraṇyaka Upaniṣad 3.6, 3.8",moral:"Ask without fear; accept the truth with grace"},
    {id:"s13",h:"ऋषयः · Sages",sa:"मुद्गलः",en:"Mudgala and the chariot of heaven",src:"Mahābhārata, Vana-parva 246–247",moral:"Give with a glad heart, and seek what never ends"},
    {id:"s15",h:"वीराङ्गनाः · Women of courage",sa:"सावित्री",en:"Sāvitrī and Yama",src:"Mahābhārata, Vana-parva 277–283",moral:"Steady courage and wise words can win even against Death"},
    {id:"s16",h:"राजर्षयः · Kings of dharma",sa:"दिलीपः नन्दिनी च",en:"Dilīpa and Nandinī",src:"Raghuvaṃśa, sarga 2",moral:"Protect those in your care, even at the cost of yourself"},
    {id:"s17",h:"वीराः · Heroes and courage",sa:"उत्तरः राजकुमारः",en:"Prince Uttara",src:"Mahābhārata, Virāṭa-parva 33–41",moral:"Do not boast; conquer your fear and be brave in deed"},
    {id:"s9",h:"वीराः · Heroes and courage",sa:"भीमः हनूमान् च",en:"Bhīma and the old monkey",src:"Mahābhārata, Vana-parva 146–150",moral:"Strength shines only with humility"},
    {id:"s8",h:"शिष्याः · Students and teachers",sa:"आरुणिः",en:"Āruṇi and the broken field bank",src:"Mahābhārata, Ādi-parva 3",moral:"Carry out a task with your whole heart"},
    {id:"s18",h:"शिष्याः · Students and teachers",sa:"सत्यकामः जाबालः",en:"Satyakāma, the boy who told the truth",src:"Chāndogya Upaniṣad 4.4–9",moral:"Speak the truth, even when it is hard"},
    {id:"s19",h:"बालाः · Brave children",sa:"ध्रुवः",en:"Dhruva, the steady star",src:"Viṣṇu Purāṇa 1.11–12",moral:"Win your place by your own steady effort"},
    {id:"s20",h:"भक्ताः · Devotees",sa:"कृष्णस्य दरिद्रः सखा",en:"Kṛṣṇa's poor friend",src:"Bhāgavata Purāṇa 10.80–81",moral:"A small gift given with love is a great gift"},
    {id:"s21",h:"दानवीराः · Givers and sacrifice",sa:"शिबिः कपोतः श्येनश्च",en:"Śibi, the dove and the hawk",src:"Mahābhārata, Vana-parva 130–131",moral:"Never abandon one who comes to you for shelter"},
    {id:"s22",h:"ऋषयः · Sages",sa:"अगस्त्यः वातापिः च",en:"Agastya and the demon in the feast",src:"Mahābhārata, Vana-parva 94–97",moral:"Never take what would hurt others"},
    {id:"s23",h:"ब्रह्मवादिन्यः · Women seers",sa:"मैत्रेयी",en:"Maitreyī's choice",src:"Bṛhadāraṇyaka Upaniṣad 2.4",moral:"Wealth can buy comfort, but not what lasts for ever"},
    {id:"s24",h:"वीराङ्गनाः · Women of courage",sa:"दमयन्ती",en:"Damayantī, who never gave up",src:"Mahābhārata, Vana-parva 50–78",moral:"Patience and a clever mind carry us through the darkest times"},
    {id:"s26",h:"वीराः · Heroes and courage",sa:"किरातार्जुनीयम्",en:"Arjuna and the mysterious hunter",src:"Mahābhārata, Vana-parva 39–41",moral:"Even the strongest must stay humble"},
    {id:"s25",h:"राजर्षयः · Kings of dharma",sa:"भगीरथः",en:"Bhagīratha brings down the Gaṅgā",src:"Rāmāyaṇa, Bāla-kāṇḍa 42–44",moral:"Steady, patient effort can achieve even the impossible"},
    {id:"s27",h:"शिष्याः · Students and teachers",sa:"उपमन्युः",en:"Upamanyu, the hungry student",src:"Mahābhārata, Ādi-parva 3",moral:"Keep your word even when no one is watching"},
    {id:"s28",h:"भक्ताः · Devotees",sa:"प्रह्लादः",en:"Prahlāda, the fearless boy",src:"Bhāgavata Purāṇa 7.4–9",moral:"One who sees the Lord everywhere is afraid of nothing"},
    {id:"s29",h:"भक्ताः · Devotees",sa:"शबरी",en:"Śabarī, who waited",src:"Rāmāyaṇa, Araṇya-kāṇḍa 74",moral:"Patient, faithful waiting is never wasted"},
    {id:"s30",h:"दानवीराः · Givers and sacrifice",sa:"बलिः वामनश्च",en:"Bali and Vāmana",src:"Bhāgavata Purāṇa 8.18–22",moral:"There is no wrong greater than a broken promise"},
    {id:"s31",h:"बालाः · Brave children",sa:"अष्टावक्रः",en:"Aṣṭāvakra, the boy in the king's debate",src:"Mahābhārata, Vana-parva 132–134",moral:"Wisdom, not white hair, makes a person great"}
  ],
  hidden:[],
  dayIndex(){const n=new Date(),a=new Date(n.getFullYear(),n.getMonth(),n.getDate()),[y,m,d]=this.start,b=new Date(y,m-1,d);
    return Math.round((a-b)/864e5);},
  started(){return this.dayIndex()>=0},
  shown(){return this.list.filter(x=>!this.hidden.includes(x.id))},
  today(){const L=this.shown(),i=this.dayIndex();return L[(i<0?0:i)%L.length];}
};
