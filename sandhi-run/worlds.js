"use strict";
// Sandhi Run · the five worlds. Each world has its own painted scene, runner and obstacle,
// and its own levels. Add or change levels here; the engine needs no change.
const vowelLevels = [
  {a:"अ",b:"इ",out:"ए",ex:["देव","इन्द्रः","देवेन्द्रः"],rule:"गुणः · Guṇa",sutra:"6.1.87",sutraText:"आद्गुणः",pick:-1,lane:1},
  {a:"अ",b:"उ",out:"ओ",ex:["सूर्य","उदयः","सूर्योदयः"],rule:"गुणः · Guṇa",sutra:"6.1.87",sutraText:"आद्गुणः",pick:-1,lane:1},
  {a:"अ",b:"अ",out:"आ",ex:["हिम","अलयः","हिमालयः"],rule:"सवर्णदीर्घः · Savarṇa-dīrgha",sutra:"6.1.101",sutraText:"अकः सवर्णे दीर्घः",pick:1,lane:0},
  {a:"इ",b:"इ",out:"ई",ex:["रवि","इन्द्रः","रवीन्द्रः"],rule:"सवर्णदीर्घः · Savarṇa-dīrgha",sutra:"6.1.101",sutraText:"अकः सवर्णे दीर्घः",pick:0,lane:-1},
  {a:"उ",b:"उ",out:"ऊ",ex:["गुरु","उपदेशः","गुरूपदेशः"],rule:"सवर्णदीर्घः · Savarṇa-dīrgha",sutra:"6.1.101",sutraText:"अकः सवर्णे दीर्घः",pick:-1,lane:1},
  {a:"अ",b:"ऋ",out:"अर्",ex:["देव","ऋषिः","देवर्षिः"],rule:"गुणः + रपरः · Guṇa with r",sutra:"6.1.87 · 1.1.51",sutraText:"आद्गुणः · उरण् रपरः",pick:1,lane:-1},
  {a:"अ",b:"ए",out:"ऐ",ex:["अद्य","एव","अद्यैव"],rule:"वृद्धिः · Vṛddhi",sutra:"6.1.88",sutraText:"वृद्धिरेचि",pick:0,
    choices:[["इ","ए"],["ए","ऐ"],["अ","आ"]]},
  {a:"अ",b:"ओ",out:"औ",ex:["वन","ओषधिः","वनौषधिः"],rule:"वृद्धिः · Vṛddhi",sutra:"6.1.88",sutraText:"वृद्धिरेचि",pick:-1,
    choices:[["उ","ओ"],["ए","ऐ"],["ओ","औ"]]},
  {a:"इ",b:"आ",out:"या",ex:["इति","आदि","इत्यादि"],rule:"यण् · Yaṇ",sutra:"6.1.77",sutraText:"इको यणचि",pick:1,lane:0},
  {a:"उ",b:"आ",out:"वा",ex:["सु","आगतम्","स्वागतम्"],rule:"यण् · Yaṇ",sutra:"6.1.77",sutraText:"इको यणचि",pick:0,
    choices:[["आ","वा"],["उ","ऊ"],["ए","वे"]]},
  {a:"ए",b:"अ",out:"अय",ex:["ने","अनम्","नयनम्"],rule:"अयादिः · Ayādi",sutra:"6.1.78",sutraText:"एचोऽयवायावः",pick:-1,lane:0},
  {a:"औ",b:"अ",out:"आव",ex:["पौ","अकः","पावकः"],rule:"अयादिः · Ayādi",sutra:"6.1.78",sutraText:"एचोऽयवायावः",pick:1,
    choices:[["इ","आवि"],["उ","आवु"],["अ","आव"]]},
  {a:"ए",b:"अ",out:"एऽ",ex:["वने","अस्मिन्","वनेऽस्मिन्"],rule:"पूर्वरूपम् · Pūrvarūpa",sutra:"6.1.109",sutraText:"एङः पदान्तादति",pick:0,lane:1,
    note:"At a word's end, ए before अ absorbs the अ (written ऽ). Inside a word it becomes अय."},
  {a:"अ",b:"ए",out:"ए",ex:["प्र","एजते","प्रेजते"],rule:"पररूपम् · Pararūpa",sutra:"6.1.94",sutraText:"एङि पररूपम्",pick:-1,
    note:"After an upasarga ending in अ, a dhātu's initial ए stays ए, not ऐ.",
    choices:[["ऐ","ऐ"],["अ","आ"],["ए","ए"]]}
];
// World 2 · the River Ghāṭ: consonant sandhi (हल्सन्धिः). Optional (वा) rules are noted with both forms.
const consonantLevels = [
  {a:"त्",b:"च",out:"च्च",ex:["सत्","चित्","सच्चित्"],rule:"श्चुत्वम् · Ścutva",sutra:"8.4.40",sutraText:"स्तोः श्चुना श्चुः",pick:-1,lane:1},
  {a:"त्",b:"ट",out:"ट्ट",ex:["तत्","टीका","तट्टीका"],rule:"ष्टुत्वम् · Ṣṭutva",sutra:"8.4.41",sutraText:"ष्टुना ष्टुः",pick:1,lane:0},
  {a:"क्",b:"ई",out:"गी",ex:["वाक्","ईशः","वागीशः"],rule:"जश्त्वम् · Jaśtva",sutra:"8.2.39",sutraText:"झलां जशोऽन्ते",pick:0,lane:-1},
  {a:"त्",b:"ई",out:"दी",ex:["जगत्","ईशः","जगदीशः"],rule:"जश्त्वम् · Jaśtva",sutra:"8.2.39",sutraText:"झलां जशोऽन्ते",pick:-1,lane:1},
  {a:"क्",b:"म",out:"ङ्म",ex:["वाक्","मयम्","वाङ्मयम्"],rule:"अनुनासिकः · Anunāsika",sutra:"8.4.45",sutraText:"यरोऽनुनासिकेऽनुनासिको वा",pick:1,lane:-1,
    note:"Optional (वा): वाग्मयम् is also correct."},
  {a:"द्",b:"प",out:"त्प",ex:["उद्","पन्नः","उत्पन्नः"],rule:"चर्त्वम् · Cartva",sutra:"8.4.55",sutraText:"खरि च",pick:0,lane:1},
  {a:"म्",b:"व",out:"◌ं व",ex:["हरिम्","वन्दे","हरिं वन्दे"],rule:"अनुस्वारः · Anusvāra",sutra:"8.3.23",sutraText:"मोऽनुस्वारः",pick:-1,lane:0},
  {a:"म्",b:"क",out:"ङ्क",ex:["त्वम्","करोषि","त्वङ्करोषि"],rule:"परसवर्णः · Parasavarṇa",sutra:"8.3.23 · 8.4.59",sutraText:"मोऽनुस्वारः · वा पदान्तस्य",pick:1,lane:-1,
    note:"Optional at a word's end (वा): त्वं करोषि is also correct."},
  {a:"त्",b:"ल",out:"ल्ल",ex:["तत्","लयः","तल्लयः"],rule:"परसवर्णः लकारे · Assimilation to ल",sutra:"8.4.60",sutraText:"तोर्लि",pick:0,lane:1},
  {a:"न्",b:"अ",out:"न्न",ex:["सन्","अच्युतः","सन्नच्युतः"],rule:"ङमुट् · Ṅamuṭ",sutra:"8.3.32",sutraText:"ङमो ह्रस्वादचि ङमुण्नित्यम्",pick:-1,lane:0},
  {a:"त्",b:"श",out:"च्छ",ex:["तत्","शिवः","तच्छिवः"],rule:"छत्वम् · Chatva",sutra:"8.4.40 · 8.4.63",sutraText:"स्तोः श्चुना श्चुः · शश्छोऽटि",pick:1,lane:0,
    note:"Optional (8.4.63): तच्शिवः is also correct."},
  {a:"त्",b:"च",out:"च्च",ex:["सत्","चित्","सच्चित्"],rule:"श्चुत्वम् · Ścutva",sutra:"8.4.40",sutraText:"स्तोः श्चुना श्चुः",pick:0,
    choices:[["ट","ट्ट"],["च","च्च"],["ल","ल्ल"]]},
  {a:"क्",b:"ई",out:"गी",ex:["वाक्","ईशः","वागीशः"],rule:"जश्त्वम् · Jaśtva",sutra:"8.2.39",sutraText:"झलां जशोऽन्ते",pick:-1,
    choices:[["म","ङ्म"],["त","क्त"],["ई","गी"]]}
];
// World 3 · the Forest Gurukula: visarga sandhi (विसर्गसन्धिः). The sound is carried with its vowel (अः, इः, उः).
const visargaLevels = [
  {a:"अः",b:"त",out:"अस्त",ex:["नमः","ते","नमस्ते"],rule:"सत्वम् · Visarga to s",sutra:"8.3.34",sutraText:"विसर्जनीयस्य सः",pick:-1,lane:1},
  {a:"अः",b:"च",out:"अश्च",ex:["रामः","च","रामश्च"],rule:"सत्वम् + श्चुत्वम्",sutra:"8.3.34 · 8.4.40",sutraText:"विसर्जनीयस्य सः · स्तोः श्चुना श्चुः",pick:1,lane:0},
  {a:"उः",b:"ट",out:"उष्ट",ex:["धनुः","टङ्कारः","धनुष्टङ्कारः"],rule:"सत्वम् + ष्टुत्वम्",sutra:"8.3.34 · 8.4.41",sutraText:"विसर्जनीयस्य सः · ष्टुना ष्टुः",pick:0,lane:-1},
  {a:"इः",b:"श",out:"इः श",ex:["हरिः","शेते","हरिः शेते"],rule:"विसर्गः शरि · Before श ष स",sutra:"8.3.36",sutraText:"वा शरि",pick:-1,lane:1,
    note:"Optional (वा): हरिश्शेते is also correct."},
  {a:"अः",b:"अ",out:"ओऽ",ex:["रामः","अत्र","रामोऽत्र"],rule:"उत्वम् · Visarga to u",sutra:"6.1.113 · 6.1.87 · 6.1.109",sutraText:"अतो रोरप्लुतादप्लुते · आद्गुणः · एङः पदान्तादति",pick:1,lane:-1},
  {a:"अः",b:"ग",out:"ओ ग",ex:["रामः","गच्छति","रामो गच्छति"],rule:"उत्वम् हशि · Before a voiced consonant",sutra:"6.1.114 · 6.1.87",sutraText:"हशि च · आद्गुणः",pick:0,lane:1},
  {a:"आः",b:"इ",out:"आ इ",ex:["देवाः","इह","देवा इह"],rule:"यत्वम्, लोपः · After आ",sutra:"8.3.17 · 8.3.19",sutraText:"भोभगोअघोअपूर्वस्य योऽशि · लोपः शाकल्यस्य",pick:-1,lane:0,
    note:"Optional (8.3.19): देवायिह is also correct."},
  {a:"इः",b:"अ",out:"इर",ex:["हरिः","अत्र","हरिरत्र"],rule:"रुत्वम् · Visarga stays r",sutra:"8.2.66",sutraText:"ससजुषो रुः",pick:1,lane:0},
  {a:"इः",b:"र",out:"ई र",ex:["हरिः","रम्यः","हरी रम्यः"],rule:"रो रि · r before r drops, vowel lengthens",sutra:"8.3.14 · 6.3.111",sutraText:"रो रि · ढ्रलोपे पूर्वस्य दीर्घोऽणः",pick:0,lane:-1},
  {a:"सः",b:"ग",out:"स ग",ex:["सः","गच्छति","स गच्छति"],rule:"सुलोपः · सः and एषः",sutra:"6.1.132",sutraText:"एतत्तदोः सुलोपोऽकोरनञ्समासे हलि",pick:-1,lane:1},
  {a:"अः",b:"अ",out:"ओऽ",ex:["रामः","अत्र","रामोऽत्र"],rule:"उत्वम् · Visarga to u",sutra:"6.1.113 · 6.1.87 · 6.1.109",sutraText:"अतो रोरप्लुतादप्लुते · आद्गुणः · एङः पदान्तादति",pick:0,
    choices:[["त","अस्त"],["अ","ओऽ"],["ग","ओ ग"]]},
  {a:"अः",b:"च",out:"अश्च",ex:["रामः","च","रामश्च"],rule:"सत्वम् + श्चुत्वम्",sutra:"8.3.34 · 8.4.40",sutraText:"विसर्जनीयस्य सः · स्तोः श्चुना श्चुः",pick:1,
    choices:[["च","अश्च"],["त","अस्त"],["ट","अष्ट"]]}
];
// World 4 · the Himālaya Path: all sandhi mixed. Every level offers three inscriptions governed by different rules;
// every result shown, right or wrong, is a correct form.
const mixedLevels = [
  {a:"अ",b:"ई",out:"ए",ex:["गण","ईशः","गणेशः"],rule:"गुणः · Guṇa",sutra:"6.1.87",sutraText:"आद्गुणः",pick:-1,
    choices:[["आ","आ"],["ई","ए"],["औ","औ"]]},
  {a:"त्",b:"ज",out:"ज्ज",ex:["सत्","जनः","सज्जनः"],rule:"जश्त्वम् + श्चुत्वम्",sutra:"8.2.39 · 8.4.40",sutraText:"झलां जशोऽन्ते · स्तोः श्चुना श्चुः",pick:1,
    choices:[["ज","ज्ज"],["म","न्म"],["ल","ल्ल"]]},
  {a:"अः",b:"र",out:"ओर",ex:["मनः","रथः","मनोरथः"],rule:"उत्वम् हशि · Visarga to o",sutra:"6.1.114 · 6.1.87",sutraText:"हशि च · आद्गुणः",pick:0,
    choices:[["त","अस्त"],["श","अः श"],["र","ओर"]]},
  {a:"इ",b:"अ",out:"य",ex:["यदि","अपि","यद्यपि"],rule:"यण् · Yaṇ",sutra:"6.1.77",sutraText:"इको यणचि",pick:-1,
    choices:[["अ","य"],["इ","ई"],["उ","यु"]]},
  {a:"उ",b:"अ",out:"व",ex:["अनु","अयः","अन्वयः"],rule:"यण् · Yaṇ",sutra:"6.1.77",sutraText:"इको यणचि",pick:1,
    choices:[["उ","ऊ"],["अ","व"],["इ","वि"]]},
  {a:"ए",b:"अ",out:"अय",ex:["शे","अनम्","शयनम्"],rule:"अयादिः · Ayādi",sutra:"6.1.78",sutraText:"एचोऽयवायावः",pick:0,
    choices:[["इ","अयि"],["ए","ऐ"],["अ","अय"]]},
  {a:"क्",b:"अ",out:"ग",ex:["दिक्","अम्बरः","दिगम्बरः"],rule:"जश्त्वम् · Jaśtva",sutra:"8.2.39",sutraText:"झलां जशोऽन्ते",pick:-1,
    choices:[["अ","ग"],["म","ङ्म"],["त","क्त"]]},
  {a:"अः",b:"द",out:"ओ द",ex:["रामः","ददाति","रामो ददाति"],rule:"उत्वम् हशि",sutra:"6.1.114 · 6.1.87",sutraText:"हशि च · आद्गुणः",pick:1,
    choices:[["ट","अष्ट"],["अ","ओऽ"],["द","ओ द"]]},
  {a:"त्",b:"ग",out:"द्ग",ex:["उत्","गमः","उद्गमः"],rule:"जश्त्वम् · Jaśtva",sutra:"8.2.39",sutraText:"झलां जशोऽन्ते",pick:0,
    choices:[["च","च्च"],["ग","द्ग"],["न","न्न"]]},
  {a:"उः",b:"अ",out:"उर",ex:["गुरुः","अयम्","गुरुरयम्"],rule:"रुत्वम् · Visarga stays r",sutra:"8.2.66",sutraText:"ससजुषो रुः",pick:-1,
    choices:[["र","ऊ र"],["त","उस्त"],["अ","उर"]]},
  {a:"ओ",b:"अ",out:"अव",ex:["पो","अनः","पवनः"],rule:"अयादिः · Ayādi",sutra:"6.1.78",sutraText:"एचोऽयवायावः",pick:1,
    choices:[["अ","अव"],["ए","औ"],["इ","अवि"]]},
  {a:"अ",b:"आ",out:"आ",ex:["देव","आलयः","देवालयः"],rule:"सवर्णदीर्घः · Savarṇa-dīrgha",sutra:"6.1.101",sutraText:"अकः सवर्णे दीर्घः",pick:0,
    choices:[["ए","ऐ"],["ऋ","अर्"],["आ","आ"]]}
];
// World 5 · the Royal Library: real lines. Each join is taken from the verse named in its note (standard readings).
const verseLevels = [
  {a:"इ",b:"ए",out:"ये",ex:["कर्मणि","एव","कर्मण्येव"],rule:"यण् · Yaṇ",sutra:"6.1.77",sutraText:"इको यणचि",pick:-1,lane:1,note:"भगवद्गीता 2.47 · कर्मण्येवाधिकारस्ते"},
  {a:"अः",b:"त",out:"अस्त",ex:["अधिकारः","ते","अधिकारस्ते"],rule:"सत्वम् · Visarga to s",sutra:"8.3.34",sutraText:"विसर्जनीयस्य सः",pick:1,lane:0,note:"भगवद्गीता 2.47 · कर्मण्येवाधिकारस्ते"},
  {a:"उः",b:"भ",out:"उर्भ",ex:["हेतुः","भूः","हेतुर्भूः"],rule:"रुत्वम् · Visarga stays r",sutra:"8.2.66",sutraText:"ससजुषो रुः",pick:0,lane:-1,note:"भगवद्गीता 2.47 · मा कर्मफलहेतुर्भूः"},
  {a:"उ",b:"अ",out:"व",ex:["अस्तु","अकर्मणि","अस्त्वकर्मणि"],rule:"यण् · Yaṇ",sutra:"6.1.77",sutraText:"इको यणचि",pick:-1,lane:1,note:"भगवद्गीता 2.47 · मा ते सङ्गोऽस्त्वकर्मणि"},
  {a:"अः",b:"अ",out:"ओऽ",ex:["देहिनः","अस्मिन्","देहिनोऽस्मिन्"],rule:"उत्वम् · Visarga to o",sutra:"6.1.113 · 6.1.87 · 6.1.109",sutraText:"अतो रोरप्लुतादप्लुते · आद्गुणः · एङः पदान्तादति",pick:1,lane:-1,note:"भगवद्गीता 2.13 · देहिनोऽस्मिन्यथा देहे"},
  {a:"अ",b:"अ",out:"आ",ex:["न","अयम्","नायम्"],rule:"सवर्णदीर्घः · Savarṇa-dīrgha",sutra:"6.1.101",sutraText:"अकः सवर्णे दीर्घः",pick:0,lane:1,note:"भगवद्गीता 2.20 · नायं भूत्वा भविता वा न भूयः"},
  {a:"अ",b:"ए",out:"ऐ",ex:["च","एव","चैव"],rule:"वृद्धिः · Vṛddhi",sutra:"6.1.88",sutraText:"वृद्धिरेचि",pick:-1,lane:0,note:"भगवद्गीता 1.1 · मामकाः पाण्डवाश्चैव"},
  {a:"आः",b:"य",out:"आ य",ex:["समवेताः","युयुत्सवः","समवेता युयुत्सवः"],rule:"यत्वम्, लोपः · After आ, before a consonant",sutra:"8.3.17 · 8.3.22",sutraText:"भोभगोअघोअपूर्वस्य योऽशि · हलि सर्वेषाम्",pick:1,lane:1,note:"भगवद्गीता 1.1 · समवेता युयुत्सवः"},
  {a:"अः",b:"म",out:"ओ म",ex:["पापेभ्यः","मोक्षयिष्यामि","पापेभ्यो मोक्षयिष्यामि"],rule:"उत्वम् हशि",sutra:"6.1.114 · 6.1.87",sutraText:"हशि च · आद्गुणः",pick:0,lane:-1,note:"भगवद्गीता 18.66 · अहं त्वा सर्वपापेभ्यो मोक्षयिष्यामि"},
  {a:"क्",b:"व",out:"ग्व",ex:["वाक्","विदाम्","वाग्विदाम्"],rule:"जश्त्वम् · Jaśtva",sutra:"8.2.39",sutraText:"झलां जशोऽन्ते",pick:-1,lane:0,note:"वाल्मीकिरामायणम् 1.1.1 · तपस्वी वाग्विदां वरम्"},
  {a:"इः",b:"म",out:"इर्म",ex:["वाल्मीकिः","मुनिपुङ्गवम्","वाल्मीकिर्मुनिपुङ्गवम्"],rule:"रुत्वम् · Visarga stays r",sutra:"8.2.66",sutraText:"ससजुषो रुः",pick:1,lane:1,note:"वाल्मीकिरामायणम् 1.1.1 · नारदं परिपप्रच्छ वाल्मीकिर्मुनिपुङ्गवम्"},
  {a:"औ",b:"इ",out:"आवि",ex:["वागर्थौ","इव","वागर्थाविव"],rule:"अयादिः · Ayādi",sutra:"6.1.78",sutraText:"एचोऽयवायावः",pick:0,note:"रघुवंशम् 1.1 · वागर्थाविव सम्पृक्तौ",
    choices:[["अ","आव"],["इ","आवि"],["ए","आवे"]]}
];
// Scene preview levels for worlds whose Sanskrit is still being written: a short sample run.
const previewLevels = [1,2,6].map(i=>Object.assign({},vowelLevels[i]));
const worlds = [
  {key:"temple", raga:"bhupali", bpm:84,  name:"The Temple Causeway", sa:"स्वरसन्धिः", topic:"Vowel sandhi", vy:.53, rubbleKind:"stones",
   blurb:"Fourteen seals of vowel sandhi lead to the temple. Learn to jump, steer and cast in the first. Each later seal teaches one join by its Pāṇinian sūtra. In the gold seals, choose the inscription that forms the required sound.",
   levels:vowelLevels},
  {key:"ghat", raga:"malkauns", bpm:78,    name:"The River Ghāṭ", sa:"हल्सन्धिः", topic:"Consonant sandhi", vy:.52,
   blurb:"Along the moonlit river, consonants meet. Thirteen seals: ścutva, ṣṭutva, jaśtva, anunāsika, cartva, anusvāra, parasavarṇa, ṅamuṭ and chatva, each with its sūtra. Where Pāṇini allows two forms, both are shown.",levels:consonantLevels},
  {key:"forest", raga:"durga", bpm:88,  name:"The Forest Gurukula", sa:"विसर्गसन्धिः", topic:"Visarga sandhi", vy:.535,
   blurb:"By the sacred fire of the āśrama, the visarga changes. Twelve seals: to s, ś and ṣ, to o, to r, its loss after आ and in सः, and र् before र्. Each with its sūtra; optional forms shown.",levels:visargaLevels},
  {key:"himalaya", raga:"hamsadhvani", bpm:96,name:"The Himālaya Path", sa:"मिश्रसन्धिः", topic:"All sandhi, mixed", vy:.54,
   blurb:"The last climb before the library. Twelve seals mixing vowel, consonant and visarga sandhi: each gate shows three inscriptions governed by different rules, and only one makes the sound required.",levels:mixedLevels},
  {key:"palace", raga:"yaman", bpm:92,  name:"The Royal Library", sa:"पदसन्धिः", topic:"Real verses", vy:.56,
   blurb:"In the palace library, the joins come from real lines: the Bhagavadgītā, Vālmīki's Rāmāyaṇa (1.1.1) and Kālidāsa's Raghuvaṃśa (1.1). Twelve seals, each with its verse reference.",levels:verseLevels}
];
