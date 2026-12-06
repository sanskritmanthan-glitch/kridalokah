/* Concept, design and content (c) Dr. Mantha Srinivasu, sanskritmanthan.in. Derivation engine: Vidyut (MIT licence). Sutra data: ashtadhyayi.com. */
/* पाणिनिलोकः · मार्गदर्शिका: the guide book, read in the page, in Sanskrit, English, Hindi and Telugu */
'use strict';
(function(){
const LANGS=[['sa','संस्कृतम्'],['en','English'],['hi','हिन्दी'],['te','తెలుగు']];
const UI={
 sa:{t:'मार्गदर्शिका',c:'विषयसूची',p:'← पूर्वम्',n:'अग्रे →',of:'अध्यायः',u:'विषयाः',note:'अयं संस्कृतपाठः विदुषा शोधनीयः।'},
 en:{t:'The Guide',c:'Contents',p:'← Back',n:'Next →',of:'Chapter',u:'Topics',note:''},
 hi:{t:'मार्गदर्शिका',c:'विषय-सूची',p:'← पीछे',n:'आगे →',of:'अध्याय',u:'विषय',note:''},
 te:{t:'మార్గదర్శిని',c:'విషయసూచిక',p:'← వెనుకకు',n:'ముందుకు →',of:'అధ్యాయం',u:'విషయాలు',note:'ఈ తెలుగు పాఠాన్ని పండితులు సరిచూడవలసి ఉంది.'}
};
/* each chapter: [title, [paragraphs]]; a paragraph that starts with "• " is a list item, with "## " a small heading; "@units" inserts the list of the 19 topics */
const B={};
B.en=[
['What Pāṇinilokaḥ is',[
'Pāṇinilokaḥ is a map of Pāṇini\'s Aṣṭādhyāyī drawn as a transport network. Every sūtra is a station. Every word is a train. When a word is formed, its train runs from station to station, and at each station where it halts one sūtra does its work and the word changes.',
'The idea is simple: a Sanskrit word is not memorised here, it is watched being made. भवति starts as the root भू, takes the suffix लट्, loses its marker letters, receives तिप् and शप्, takes guṇa, and arrives as भवति. Each of those steps is one halt at one sūtra.',
'Around the map there are three more things: lessons that teach the grammar topic by topic, games that test it, and this guide. All of it follows the order and the method of the Aṣṭādhyāyī itself.']],
['The Aṣṭādhyāyī in brief',[
'Pāṇini composed the Aṣṭādhyāyī around the 5th or 4th century BCE. It is a complete description of the Sanskrit of his time in about 4,000 very short rules (this map carries 3,983). The rules are arranged in eight chapters (adhyāya), each of four quarters (pāda), so 32 quarters in all.',
'It does not stand alone. It works together with the fourteen Śivasūtras (the sound list), the Dhātupāṭha (about 2,000 verbal roots), and the Gaṇapāṭha (lists of nominal stems).',
'## What each chapter mainly holds',
'• Chapter 1: technical terms, rules of interpretation, marker letters, ātmanepada and parasmaipada, the kārakas.',
'• Chapter 2: compounds, and which case ending a noun takes.',
'• Chapter 3: suffixes added to roots: tense and mood, verbal endings, kṛt suffixes.',
'• Chapters 4 and 5: suffixes added to nominal stems: case endings, feminine suffixes, taddhita suffixes.',
'• Chapter 6: doubling, vowel sandhi, accent, changes to the stem.',
'• Chapter 7: changes caused by suffixes: guṇa, vṛddhi, replacements.',
'• Chapter 8: doubling of words, and the last three quarters (the Tripādī) with the final sound changes.',
'So a single word usually needs rules from several chapters. That is why its train travels across the whole map.']],
['Why Pāṇini\'s arrangement is called scientific',[
'The word "scientific" is used here in a precise sense: the grammar is explicit, complete for its purpose, economical, and mechanical. Given a root and a meaning, a reader who follows the rules exactly, without using intuition, arrives at the correct word. The following devices make that possible.',
'## 1. A designed sound list',
'The fourteen Śivasūtras order the sounds so that any group needed by a rule can be named with two letters. अच् means all vowels, हल् all consonants, इक् means इ उ ऋ ऌ. These short names are called pratyāhāras. About forty of them replace long lists throughout the grammar.',
'## 2. Marker letters',
'Roots and suffixes carry extra letters called इत्. They are never pronounced in the finished word; they are instructions. The श् of शप् says "treat me as sārvadhātuka"; the प् says "I do not block guṇa". After the instruction is read, the marker is deleted by 1.3.9 तस्य लोपः. This is why a train often returns to that one station.',
'## 3. Defined terms and rules about rules',
'Saṃjñā sūtras define terms (वृद्धि, गुण, धातु, पद). Paribhāṣā sūtras say how to read the other rules: for instance a word in the sixth case means "in place of" (1.1.49), and a word in the seventh case means "when this follows" (1.1.66). The cases of ordinary Sanskrit are reused as an exact notation.',
'## 4. Headings and carrying forward',
'An adhikāra sūtra is a heading that governs all the rules after it (प्रत्ययः 3.1.1, धातोः 3.1.91, अङ्गस्य 6.4.1). By anuvṛtti, a word stated once is silently carried into the following rules. This is how 4,000 rules stay so short: each one states only what is new.',
'## 5. General rule and exception',
'A general rule (utsarga) is stated once, and a narrower rule (apavāda) overrides it where it applies. The reader never has to be told the order of preference case by case.',
'## 6. What happens when two rules compete',
'When two rules of equal strength apply, the later one in the text wins (1.4.2 विप्रतिषेधे परं कार्यम्). And from 8.2.1 onward each rule is treated as "not having happened" for the rules before it (पूर्वत्रासिद्धम्), which fixes the order of the final sound changes. The position of a rule in the text is therefore part of its meaning.',
'## 7. Replacement as the basic operation',
'Almost every rule has the form "in place of A, put B, when C follows or precedes". Modern linguistics calls this a context-sensitive rewriting rule.',
'## 8. Economy',
'The tradition says a grammarian rejoices over saving half a short vowel as over the birth of a son. Economy (lāghava) is a design goal, and every device above serves it.']],
['How modern science sees it',[
'Three things can be said with confidence.',
'• Linguistics. The American linguist Leonard Bloomfield called the grammar "one of the greatest monuments of human intelligence" (Language, 1933). Ideas now standard in linguistics, such as the root, the zero element, the rewriting rule and ordered rules, are found fully worked out in Pāṇini.',
'• Formal languages. In 1959 John Backus introduced a notation for defining programming languages. In 1967 P. Z. Ingerman pointed out that Pāṇini had used an equivalent kind of notation, and suggested the name "Pāṇini–Backus Form".',
'• Computation. The grammar can be run by a machine. The map you see is produced that way: a program (Vidyut) applies the sūtras step by step and reports which sūtra acted at each step. That the rules can be executed mechanically and produce correct words is the strongest evidence that they are explicit.',
'## What this guide does not claim',
'It does not claim that Sanskrit is "the best language for computers", or that Pāṇini anticipated modern computer science. Those statements go beyond the evidence. The claim made here is narrower and safer: the Aṣṭādhyāyī is an explicit, rule-based, economical system, and it can be shown working.']],
['Our network: how the map is made',[
'The map does not come from an artist\'s plan. It comes from the derivations. For each word the program lists the sūtras used, in order; a track is laid between each sūtra and the next. Where many words use the same sūtra, many tracks meet, and that station becomes a junction.',
'## The pieces',
'• Station: one sūtra, shown with its number and text, placed in its own chapter and quarter.',
'• Train: one word. Its coaches are the parts (root, suffixes); they change at the halts.',
'• Halt and pass: a train halts where the sūtra changes the word. It passes without stopping where a sūtra applies but changes nothing visible, for example a rule that only gives a name.',
'• Process rail: 1,954 sūtras lie on tracks that come from real derivations.',
'• Example rail (dashed ring): 1,728 more sūtras are reached by trains that carry the examples given in the Kāśikā commentary.',
'• Anuvṛtti bus: the remaining sūtras are reached by a bus that follows the words carried forward from earlier rules. A bus is available for every sūtra.',
'• Boat: accent rules and Vedic rules lie on waterways.',
'• Aeroplane: when the next sūtra is three or more chapters away, the word goes by air. The train waits; the plane takes the word, the far sūtra does its work, and the plane returns the changed word.',
'## Running the network',
'Several trains run at once on a fixed timetable. Signals keep two trains from holding the same platform. Trains have classes by the number of halts, from Gatimaan and Rajdhani down to passenger and goods.',
'## The shape',
'The front page is drawn as a ḍamaru, the drum of Śiva, with the figure of Īśvara inside it. Tradition says the fourteen Śivasūtras came from the sound of that drum. The eight chapters fill the two halves of the drum.',
'## One example: why भवति visits 1.3.9 three times',
'The suffix लँट् has two markers (अँ and ट्). तिप् has one (प्). शप् has two (श् and प्). Each time a marker has done its work, 1.3.9 तस्य लोपः removes it. So the train comes back to that station three times. This is Pāṇini\'s own procedure, not a need of the map.']],
['How to travel',[
'From the front page, choose a ticket page.',
'• क्रियापदम् (verbs): choose a root, a lakāra, person and number; you may add an upasarga. You can run one form or all nine forms of a lakāra together.',
'• नामपदम् (nouns): choose a stem, case and number. Quick buttons open feminine suffixes, ṇatva and ṣatva.',
'• सन्धिः, समासः, कृदन्तम्, तद्धितम्, विभक्तिः, आरम्भः: each has its own tickets.',
'• स्थलमार्गः and जलमार्गः: the road and water places.',
'• सूत्र-पटलम्: all 3,983 sūtras in order. Each sūtra page gives the text, meaning, Kāśikā, examples, usage in poetry where recorded, and a button to ride to that sūtra.',
'During a journey the board shows each halt, the word before and after, and the stations passed. At the terminus the finished word is shown with a short account of how it was reached. Speeds run from ¼× to 4×.']],
['The lessons',[
'There are 19 topics with 156 lessons. Each lesson page has the explanation, the sūtras with a ▶ button that runs the journey, usage in sentences, notes, a table where needed, and an exercise. Each topic ends with a test of 20 questions on a separate page; 16 is the pass mark.',
'All practice is by choosing an answer; nothing has to be typed. The learner chooses English or Hindi for the explanations. A ⚑ button on every question lets you mark one that seems wrong, and the marked list can be copied and sent.',
'@units',
'The order follows the way a learner needs the grammar for writing: sounds and terms first, then how nouns relate to the action, then noun forms, verb forms, and after that derived forms, compounds, sandhi and sentence building.']],
['The games',[
'Every lesson has two games made from its own questions, and there is a combined game that holds all of them.',
'## Junction game (सङ्गम-क्रीडा)',
'A map with tracks, round levers and sheds. Each shed holds one answer. Tap a lever to throw the points and lead the train to the right shed. The entry signal holds the train while you think; ▶▶ makes it run fast. Three grades: Beginner (2 sheds), Middle (3), Advanced (4 sheds, two entries, night, express trains). Eight trains, three lives.',
'## Siding game (पटरी-क्रीडा)',
'One train, four sidings. Tap a siding to set the points before the train reaches the junction.',
'## Driver game (चालक-क्रीडा)',
'The train carries a root. At each junction it shows the word as it stands, and the sheds are sūtras. Send it to the sūtra that works next. The word changes at every shed until the finished form arrives. 31 common roots, 10 lakāras, 3 grades.',
'## Treasure hunt (निधि-अन्वेषणम्)',
'The nine forms of one lakāra of a root are hidden among tiles. A clue names the person and number; tap the form that fits. At higher grades, real forms of the same root from a look-alike lakāra are mixed in as traps. No invented wrong forms are shown. The same game works for 22 nouns: find the case forms of a stem, and at the highest grade the clue is only the matching form of किम्. There are also boards for pronouns, for the kṛt forms of 23 roots (गत्वा, गन्तुम्, गतः …), for the four voices (पठति, पठ्यते, पाठयति, पिपठिषति), and a pratyāhāra board where you tap every letter of अच्, हल्, इक् and the rest.',
'## Sentence bridge (वाक्य-सेतुः)',
'A meaning is given in English or Hindi. Tap word tiles to lay the planks of a bridge and build the Sanskrit sentence. Some tiles are the wrong forms from the lesson. Because word order is free in Sanskrit, any order of the right words is accepted. Two further bridges use sentences built by the engine from doer, object and verb: one asks for the active sentence, the other asks you to turn it into the passive.',
'## Grand Junction (महासङ्गमः)',
'Many trains at once. Each carries a word; each station is a rule (a sandhi, a case, a lakāra, a compound type). Route every word to its rule and do not let two trains meet. 18 lines and an endless line.',
'Open the combined game from the क्रीडा card on the front page.']],
['A suggested path of study',[
'• First ride. Take the ticket भू · लट् · प्रथमपुरुष · एकवचन and watch भवति being made. Read the note at the terminus.',
'• Then the first topic, आरम्भः: the sound list, pratyāhāras and markers. Without these the station names stay opaque.',
'• Work through the topics in order. In each lesson: read, press ▶ on the sūtras, do the exercise, then play the junction game at Beginner grade.',
'• Take the topic test only after all its lessons. Below 16, read the answers shown and repeat.',
'• Return to the games at Middle and Advanced grade a few days later. The driver game is best tried after the verb topics.',
'• Use the sūtra panel as a reference whenever a station name is unclear.']],
['Sources, credits and limits',[
'## Sources',
'• Derivations: the Vidyut engine (Ambuda project, MIT licence), run inside the page.',
'• Sūtra text, meanings, Kāśikā and related data: the open data of ashtadhyayi.com.',
'• Concept, design and direction: Dr. Mantha Srinivasu. Built with Claude (Anthropic).',
'## Limits the reader should know',
'• The derivation of a word follows the engine. Where the tradition allows another order of rules, the map shows only one.',
'• Examples for the example rail were picked from the Kāśikā by program. A small share (a few in a hundred) may be wrongly picked.',
'• The data on carried-forward words (anuvṛtti) has not been checked sūtra by sūtra.',
'• The lesson text and its 2,143 questions were written with the help of AI and checked against the engine and the sūtra data, but have not yet been certified by a scholar. Please use the ⚑ button.',
'• The Sanskrit and Telugu versions of this guide also await a scholar\'s review.',
'## How to cite',
'Mantha, S. (2026). Pāṇinilokaḥ: the Aṣṭādhyāyī as a transport network (Version 0.9.0). Zenodo. https://doi.org/10.5281/zenodo.24253314',
'This is a preview. Corrections are welcome and will be made.']]
];
B.hi=[
['पाणिनिलोक क्या है',[
'पाणिनिलोक पाणिनि की अष्टाध्यायी का एक मानचित्र है, जो यातायात-जाल के रूप में बना है। प्रत्येक सूत्र एक स्टेशन है। प्रत्येक शब्द एक रेलगाड़ी है। जब कोई शब्द बनता है तो उसकी गाड़ी एक स्टेशन से दूसरे स्टेशन जाती है, और जहाँ वह रुकती है वहाँ एक सूत्र अपना काम करता है और शब्द बदल जाता है।',
'विचार सीधा है: यहाँ संस्कृत का शब्द रटा नहीं जाता, उसे बनते हुए देखा जाता है। भवति पहले धातु भू है, फिर लट् प्रत्यय आता है, इत् वर्ण हटते हैं, तिप् और शप् आते हैं, गुण होता है, और अन्त में भवति पहुँचता है। इनमें से हर चरण एक सूत्र पर एक ठहराव है।',
'मानचित्र के साथ तीन चीज़ें और हैं: विषयवार व्याकरण सिखाने वाले पाठ, उसे परखने वाले खेल, और यह मार्गदर्शिका। सब कुछ अष्टाध्यायी के ही क्रम और पद्धति पर चलता है।']],
['अष्टाध्यायी संक्षेप में',[
'पाणिनि ने अष्टाध्यायी लगभग ईसा-पूर्व पाँचवीं या चौथी शताब्दी में रची। यह उस समय की संस्कृत का पूरा वर्णन है, लगभग ४,००० बहुत छोटे सूत्रों में (इस मानचित्र में ३,९८३ हैं)। सूत्र आठ अध्यायों में हैं, प्रत्येक अध्याय में चार पाद, कुल ३२ पाद।',
'यह अकेली नहीं चलती। इसके साथ चौदह शिवसूत्र (वर्ण-सूची), धातुपाठ (लगभग २,००० धातुएँ) और गणपाठ (प्रातिपदिकों की सूचियाँ) काम करते हैं।',
'## किस अध्याय में मुख्यतः क्या है',
'• अध्याय १: संज्ञाएँ, परिभाषाएँ, इत् वर्ण, आत्मनेपद-परस्मैपद, कारक।',
'• अध्याय २: समास, और कौन-सी विभक्ति कब।',
'• अध्याय ३: धातु से लगने वाले प्रत्यय: लकार, तिङ्, कृत्।',
'• अध्याय ४ और ५: प्रातिपदिक से लगने वाले प्रत्यय: सुप्, स्त्रीप्रत्यय, तद्धित।',
'• अध्याय ६: द्वित्व, स्वर-सन्धि, स्वर, अङ्ग के परिवर्तन।',
'• अध्याय ७: प्रत्यय के कारण होने वाले परिवर्तन: गुण, वृद्धि, आदेश।',
'• अध्याय ८: पद-द्वित्व, और अन्तिम तीन पाद (त्रिपादी) जिनमें अन्त के वर्ण-परिवर्तन हैं।',
'इसलिए एक ही शब्द को प्रायः कई अध्यायों के सूत्र चाहिए। इसी कारण उसकी गाड़ी पूरे मानचित्र में घूमती है।']],
['पाणिनि की व्यवस्था वैज्ञानिक क्यों कही जाती है',[
'यहाँ "वैज्ञानिक" शब्द एक निश्चित अर्थ में है: व्याकरण स्पष्ट है, अपने उद्देश्य के लिए पूर्ण है, संक्षिप्त है, और यान्त्रिक है। धातु और अर्थ दिए हों तो जो पाठक केवल नियमों पर चले, अनुमान न लगाए, वह सही शब्द तक पहुँचता है। यह नीचे की युक्तियों से सम्भव होता है।',
'## १. रची हुई वर्ण-सूची',
'चौदह शिवसूत्र वर्णों को ऐसे क्रम में रखते हैं कि किसी नियम को जिस समूह की आवश्यकता हो उसे दो अक्षरों से कहा जा सके। अच् = सभी स्वर, हल् = सभी व्यञ्जन, इक् = इ उ ऋ ऌ। इन छोटे नामों को प्रत्याहार कहते हैं। लगभग चालीस प्रत्याहार पूरे व्याकरण में लम्बी सूचियों का स्थान लेते हैं।',
'## २. इत् वर्ण',
'धातुओं और प्रत्ययों में कुछ अतिरिक्त वर्ण होते हैं जिन्हें इत् कहते हैं। बने हुए शब्द में वे बोले नहीं जाते; वे निर्देश हैं। शप् का श् कहता है "मुझे सार्वधातुक मानो"; प् कहता है "मैं गुण नहीं रोकता"। निर्देश पढ़ लेने के बाद १.३.९ तस्य लोपः उस वर्ण को हटा देता है। इसीलिए गाड़ी बार-बार उस एक स्टेशन पर लौटती है।',
'## ३. संज्ञाएँ और नियमों के नियम',
'संज्ञा-सूत्र शब्दों की परिभाषा देते हैं (वृद्धि, गुण, धातु, पद)। परिभाषा-सूत्र बताते हैं कि दूसरे सूत्र कैसे पढ़े जाएँ: जैसे षष्ठी का अर्थ "के स्थान पर" (१.१.४९) और सप्तमी का अर्थ "इसके परे रहते" (१.१.६६)। सामान्य संस्कृत की विभक्तियाँ ही एक निश्चित संकेत-लिपि बन जाती हैं।',
'## ४. अधिकार और अनुवृत्ति',
'अधिकार-सूत्र एक शीर्षक है जो अपने बाद के सभी सूत्रों पर लागू रहता है (प्रत्ययः ३.१.१, धातोः ३.१.९१, अङ्गस्य ६.४.१)। अनुवृत्ति से एक बार कहा गया पद अगले सूत्रों में चुपचाप चला आता है। इसी से ४,००० सूत्र इतने छोटे रह पाते हैं: हर सूत्र केवल नई बात कहता है।',
'## ५. उत्सर्ग और अपवाद',
'सामान्य नियम (उत्सर्ग) एक बार कहा जाता है, और संकुचित नियम (अपवाद) जहाँ लगता है वहाँ उसे हटा देता है। पाठक को हर स्थिति में अलग से वरीयता नहीं बतानी पड़ती।',
'## ६. दो नियम टकराएँ तो',
'जब समान बल के दो नियम लगते हों तो पाठ में बाद वाला जीतता है (१.४.२ विप्रतिषेधे परं कार्यम्)। और ८.२.१ से आगे का हर सूत्र अपने से पहले के सूत्रों के लिए "हुआ ही नहीं" माना जाता है (पूर्वत्रासिद्धम्), जिससे अन्तिम वर्ण-परिवर्तनों का क्रम बँध जाता है। अतः सूत्र का स्थान भी उसके अर्थ का भाग है।',
'## ७. मूल क्रिया: आदेश',
'लगभग हर सूत्र का रूप है: "अ के स्थान पर ब हो, जब स परे या पूर्व में हो"। आधुनिक भाषाविज्ञान इसे सन्दर्भ-आश्रित पुनर्लेखन नियम कहता है।',
'## ८. लाघव',
'परम्परा कहती है कि वैयाकरण आधी मात्रा की बचत पर पुत्र-जन्म जैसा उत्सव मानते हैं। लाघव रचना का लक्ष्य है, और ऊपर की हर युक्ति उसी की सेवा करती है।']],
['आधुनिक विज्ञान इसे कैसे देखता है',[
'तीन बातें निश्चय से कही जा सकती हैं।',
'• भाषाविज्ञान। अमेरिकी भाषाविद् लियोनार्ड ब्लूमफ़ील्ड ने इस व्याकरण को मानव-बुद्धि के महानतम स्मारकों में गिना (Language, १९३३)। धातु, शून्य-तत्त्व, पुनर्लेखन नियम और क्रमबद्ध नियम जैसे विचार, जो आज भाषाविज्ञान में सामान्य हैं, पाणिनि में पूरी तरह विकसित मिलते हैं।',
'• औपचारिक भाषाएँ। १९५९ में जॉन बैकस ने प्रोग्रामिंग भाषाओं की परिभाषा के लिए एक संकेत-पद्धति दी। १९६७ में पी. ज़ेड. इंगरमैन ने बताया कि पाणिनि ने उसी प्रकार की पद्धति का प्रयोग किया था, और "पाणिनि–बैकस फ़ॉर्म" नाम सुझाया।',
'• गणना। यह व्याकरण यन्त्र से चलाया जा सकता है। जो मानचित्र आप देखते हैं वह इसी तरह बना है: एक प्रोग्राम (विद्युत्) सूत्रों को एक-एक करके लगाता है और बताता है कि किस चरण पर कौन-सा सूत्र लगा। नियम यन्त्र से चलकर सही शब्द बनाते हैं, यही उनके स्पष्ट होने का सबसे बड़ा प्रमाण है।',
'## यह मार्गदर्शिका क्या दावा नहीं करती',
'यह नहीं कहती कि संस्कृत "कम्प्यूटर के लिए सबसे अच्छी भाषा" है, या कि पाणिनि ने आधुनिक कम्प्यूटर-विज्ञान पहले ही सोच लिया था। ऐसे कथन प्रमाण से आगे जाते हैं। यहाँ का दावा छोटा और सुरक्षित है: अष्टाध्यायी एक स्पष्ट, नियम-आधारित, संक्षिप्त व्यवस्था है, और उसे काम करते हुए दिखाया जा सकता है।']],
['हमारा जाल: मानचित्र कैसे बना',[
'मानचित्र किसी चित्रकार की योजना से नहीं बना। वह प्रक्रियाओं से बना है। प्रत्येक शब्द के लिए प्रोग्राम क्रम से सूत्रों की सूची देता है; हर सूत्र से अगले सूत्र तक पटरी बिछती है। जहाँ बहुत-से शब्द एक ही सूत्र लेते हैं वहाँ बहुत-सी पटरियाँ मिलती हैं, और वह स्टेशन जंक्शन बन जाता है।',
'## इसके अंग',
'• स्टेशन: एक सूत्र, अपनी संख्या और पाठ के साथ, अपने अध्याय और पाद में।',
'• गाड़ी: एक शब्द। उसके डिब्बे उसके अंश हैं (धातु, प्रत्यय); ठहरावों पर वे बदलते हैं।',
'• ठहराव और पार: जहाँ सूत्र शब्द को बदलता है वहाँ गाड़ी रुकती है। जहाँ सूत्र लगता है पर दिखने वाला परिवर्तन नहीं करता, जैसे केवल संज्ञा देने वाला सूत्र, वहाँ से बिना रुके निकल जाती है।',
'• प्रक्रिया-रेल: १,९५४ सूत्र उन पटरियों पर हैं जो वास्तविक प्रक्रियाओं से बनी हैं।',
'• उदाहरण-रेल (टूटी रेखा का घेरा): १,७२८ और सूत्रों तक वे गाड़ियाँ जाती हैं जो काशिका के उदाहरण ले जाती हैं।',
'• अनुवृत्ति-बस: शेष सूत्रों तक एक बस जाती है, जो पिछले सूत्रों से आए पदों का मार्ग लेती है। बस हर सूत्र के लिए उपलब्ध है।',
'• नौका: स्वर के और वैदिक सूत्र जलमार्ग पर हैं।',
'• विमान: जब अगला सूत्र तीन या अधिक अध्याय दूर हो तो शब्द हवाई मार्ग से जाता है। गाड़ी प्रतीक्षा करती है; विमान शब्द ले जाता है, दूर का सूत्र अपना काम करता है, और विमान बदला हुआ शब्द लौटा लाता है।',
'## जाल का संचालन',
'कई गाड़ियाँ एक साथ निश्चित समय-सारणी पर चलती हैं। सिग्नल दो गाड़ियों को एक ही प्लेटफ़ॉर्म पर नहीं आने देते। ठहरावों की संख्या के अनुसार गाड़ियों की श्रेणियाँ हैं: गतिमान और राजधानी से सवारी और मालगाड़ी तक।',
'## आकार',
'मुख-पृष्ठ डमरु के आकार में है, जिसके भीतर ईश्वर की आकृति है। परम्परा कहती है कि चौदह शिवसूत्र उसी डमरु के नाद से निकले। आठ अध्याय डमरु के दोनों भागों में हैं।',
'## एक उदाहरण: भवति तीन बार १.३.९ पर क्यों जाता है',
'लँट् प्रत्यय में दो इत् हैं (अँ और ट्)। तिप् में एक (प्)। शप् में दो (श् और प्)। जब-जब इत् अपना काम कर चुकता है, १.३.९ तस्य लोपः उसे हटाता है। इसलिए गाड़ी उस स्टेशन पर तीन बार लौटती है। यह पाणिनि की अपनी प्रक्रिया है, मानचित्र की विवशता नहीं।']],
['यात्रा कैसे करें',[
'मुख-पृष्ठ से कोई टिकट-पृष्ठ चुनिए।',
'• क्रियापदम्: धातु, लकार, पुरुष और वचन चुनिए; उपसर्ग भी जोड़ सकते हैं। एक रूप या किसी लकार के नौ रूप एक साथ चला सकते हैं।',
'• नामपदम्: प्रातिपदिक, विभक्ति और वचन चुनिए। त्वरित बटन स्त्रीप्रत्यय, णत्व और षत्व खोलते हैं।',
'• सन्धिः, समासः, कृदन्तम्, तद्धितम्, विभक्तिः, आरम्भः: प्रत्येक के अपने टिकट हैं।',
'• स्थलमार्गः और जलमार्गः: सड़क और जल के स्थान।',
'• सूत्र-पटलम्: सभी ३,९८३ सूत्र क्रम से। प्रत्येक सूत्र-पृष्ठ पर पाठ, अर्थ, काशिका, उदाहरण, जहाँ उपलब्ध हो काव्य-प्रयोग, और उस सूत्र तक यात्रा का बटन है।',
'यात्रा में पट्ट पर हर ठहराव, पहले और बाद का शब्द, और पार किए गए स्टेशन दिखते हैं। अन्तिम स्टेशन पर सिद्ध शब्द और वह कैसे बना, इसका छोटा विवरण मिलता है। गति ¼× से ४× तक है।']],
['पाठ',[
'१९ विषय हैं और १५६ पाठ। प्रत्येक पाठ-पृष्ठ पर व्याख्या, ▶ बटन वाले सूत्र (जो यात्रा चलाते हैं), वाक्यों में प्रयोग, टिप्पणियाँ, जहाँ चाहिए वहाँ तालिका, और अभ्यास है। प्रत्येक विषय के अन्त में अलग पृष्ठ पर २० प्रश्नों की परीक्षा है; १६ उत्तीर्णता है।',
'सारा अभ्यास उत्तर चुनकर होता है; कुछ टाइप नहीं करना पड़ता। व्याख्या के लिए पाठक अंग्रेज़ी या हिन्दी चुनता है। हर प्रश्न पर ⚑ बटन है जिससे ग़लत लगने वाला प्रश्न चिह्नित किया जा सकता है, और वह सूची प्रतिलिपि करके भेजी जा सकती है।',
'@units',
'क्रम वैसा है जैसा लिखना सीखने वाले को चाहिए: पहले वर्ण और संज्ञाएँ, फिर संज्ञा-शब्द का क्रिया से सम्बन्ध, फिर सुबन्त, तिङन्त, उसके बाद व्युत्पन्न रूप, समास, सन्धि और वाक्य-रचना।']],
['खेल',[
'प्रत्येक पाठ के अपने प्रश्नों से बने दो खेल हैं, और एक संयुक्त खेल है जिसमें सब हैं।',
'## सङ्गम-क्रीडा',
'पटरियों, गोल लीवरों और शेडों का मानचित्र। प्रत्येक शेड में एक उत्तर है। लीवर पर स्पर्श करके काँटा बदलिए और गाड़ी को सही शेड तक ले जाइए। प्रवेश का सिग्नल सोचने के लिए गाड़ी रोकता है; ▶▶ से गाड़ी तेज़ चलती है। तीन श्रेणियाँ: प्रारम्भिक (२ शेड), मध्यम (३), उन्नत (४ शेड, दो प्रवेश, रात्रि, द्रुत गाड़ियाँ)। आठ गाड़ियाँ, तीन जीवन।',
'## पटरी-क्रीडा',
'एक गाड़ी, चार पटरियाँ। गाड़ी के संगम पहुँचने से पहले पटरी पर स्पर्श करके काँटा लगाइए।',
'## चालक-क्रीडा',
'गाड़ी धातु लेकर चलती है। हर संगम पर वह उस समय का पद दिखाती है, और शेड सूत्र हैं। उसे उस सूत्र तक भेजिए जो अब लगेगा। हर शेड पर पद बदलता है, अन्त में सिद्ध रूप पहुँचता है। ३१ प्रचलित धातुएँ, १० लकार, ३ श्रेणियाँ।',
'## निधि-अन्वेषणम्',
'किसी धातु के एक लकार के नौ रूप टाइलों में छिपे हैं। सङ्केत पुरुष और वचन बताता है; जो रूप ठीक बैठे उस पर स्पर्श कीजिए। ऊँची श्रेणियों में उसी धातु के मिलते-जुलते लकार के वास्तविक रूप जाल बनकर मिले रहते हैं। कोई गढ़ा हुआ अशुद्ध रूप नहीं दिखाया जाता। यही खेल २२ नाम-शब्दों के लिए भी है: किसी प्रातिपदिक के विभक्ति-रूप खोजिए; सबसे ऊँची श्रेणी में सङ्केत केवल किम् का वैसा ही रूप है। सर्वनामों के, २३ धातुओं के कृदन्त-रूपों के (गत्वा, गन्तुम्, गतः …), और चार प्रयोगों के (पठति, पठ्यते, पाठयति, पिपठिषति) पट भी हैं, तथा एक प्रत्याहार-पट जिसमें अच्, हल्, इक् आदि के सभी वर्ण छूने होते हैं।',
'## वाक्य-सेतुः',
'अर्थ हिन्दी या अंग्रेज़ी में दिया है। शब्द-टाइलों पर स्पर्श करके सेतु के पट्टे बिछाइए और संस्कृत वाक्य बनाइए। कुछ टाइलें पाठ के अशुद्ध रूप हैं। संस्कृत में शब्द-क्रम स्वतन्त्र है, इसलिए सही शब्दों का कोई भी क्रम मान्य है। दो और सेतु इंजन द्वारा कर्ता, कर्म और क्रिया से बनाए वाक्यों पर चलते हैं: एक में कर्तरि वाक्य बनाना है, दूसरे में उसे कर्मणि में बदलना है।',
'## महासङ्गमः',
'एक साथ कई गाड़ियाँ। हर गाड़ी पर एक शब्द है; हर स्टेशन एक नियम है (कोई सन्धि, विभक्ति, लकार, समास)। हर शब्द को उसके नियम तक पहुँचाइए और दो गाड़ियों को मिलने मत दीजिए। १८ रेखाएँ और एक अनन्त रेखा।',
'संयुक्त खेल मुख-पृष्ठ के क्रीडा कार्ड से खुलता है।']],
['अध्ययन का सुझाया हुआ क्रम',[
'• पहली यात्रा। भू · लट् · प्रथमपुरुष · एकवचन का टिकट लीजिए और भवति को बनते देखिए। अन्तिम स्टेशन की टिप्पणी पढ़िए।',
'• फिर पहला विषय, आरम्भः: वर्ण-सूची, प्रत्याहार और इत्। इनके बिना स्टेशनों के नाम समझ नहीं आते।',
'• विषय क्रम से कीजिए। हर पाठ में: पढ़िए, सूत्रों पर ▶ दबाइए, अभ्यास कीजिए, फिर प्रारम्भिक श्रेणी में सङ्गम-क्रीडा खेलिए।',
'• विषय-परीक्षा उसके सब पाठों के बाद ही दीजिए। १६ से कम हों तो दिखाए गए उत्तर पढ़कर दोहराइए।',
'• कुछ दिन बाद मध्यम और उन्नत श्रेणी में खेलों पर लौटिए। चालक-क्रीडा क्रिया-विषयों के बाद सबसे अच्छी लगती है।',
'• जब भी किसी स्टेशन का नाम स्पष्ट न हो, सूत्र-पटल को सन्दर्भ की तरह देखिए।']],
['स्रोत, श्रेय और सीमाएँ',[
'## स्रोत',
'• प्रक्रियाएँ: विद्युत् इंजन (अम्बुदा परियोजना, MIT अनुज्ञा), जो पृष्ठ के भीतर ही चलता है।',
'• सूत्र-पाठ, अर्थ, काशिका और सम्बद्ध सामग्री: ashtadhyayi.com का मुक्त डेटा।',
'• संकल्पना, रूपरेखा और निर्देशन: डॉ. मन्था श्रीनिवासु। निर्माण में सहयोग: Claude (Anthropic)।',
'## सीमाएँ जो पाठक को जाननी चाहिए',
'• शब्द की प्रक्रिया इंजन के अनुसार है। जहाँ परम्परा सूत्रों का दूसरा क्रम भी मानती है, वहाँ मानचित्र एक ही दिखाता है।',
'• उदाहरण-रेल के उदाहरण काशिका से प्रोग्राम द्वारा चुने गए हैं। उनमें से थोड़े (सौ में कुछ) ग़लत चुने हो सकते हैं।',
'• अनुवृत्ति का डेटा सूत्र-सूत्र जाँचा नहीं गया है।',
'• पाठों का लेख और उनके २,१४३ प्रश्न AI की सहायता से लिखे गए और इंजन तथा सूत्र-डेटा से मिलाए गए हैं, पर अभी किसी विद्वान् द्वारा प्रमाणित नहीं हैं। कृपया ⚑ बटन का प्रयोग कीजिए।',
'• इस मार्गदर्शिका के संस्कृत और तेलुगु पाठ भी विद्वान् की जाँच की प्रतीक्षा में हैं।',
'## सन्दर्भ कैसे दें',
'Mantha, S. (2026). Pāṇinilokaḥ: the Aṣṭādhyāyī as a transport network (Version 0.9.0). Zenodo. https://doi.org/10.5281/zenodo.24253314',
'यह पूर्वावलोकन है। सुधार स्वागत-योग्य हैं और किए जाएँगे।']]
];
B.sa=[
['पाणिनिलोकः कः',[
'पाणिनिलोकः पाणिनेः अष्टाध्याय्याः मानचित्रम् अस्ति, यत् यातायातजालरूपेण रचितम्। प्रत्येकं सूत्रं स्थानकम्। प्रत्येकं पदं रेलयानम्। यदा पदं सिध्यति तदा तस्य यानं स्थानकात् स्थानकं गच्छति। यत्र यानं तिष्ठति तत्र एकं सूत्रं स्वकार्यं करोति, पदं च परिवर्तते।',
'अत्र पदं न कण्ठस्थीक्रियते, किन्तु सिध्यमानं दृश्यते। भवति इति पदं प्रथमं भू इति धातुः। ततः लट् आगच्छति, इतः लुप्यन्ते, तिप् शप् च आगच्छतः, गुणः भवति, अन्ते भवति इति रूपं प्राप्यते। एतेषु प्रत्येकं सोपानम् एकस्मिन् सूत्रे एकं विरामस्थानम्।',
'मानचित्रेण सह त्रीणि अन्यानि सन्ति: विषयशः व्याकरणं बोधयन्तः पाठाः, तत् परीक्षमाणाः क्रीडाः, इयं मार्गदर्शिका च। सर्वम् अष्टाध्याय्याः एव क्रमं पद्धतिं च अनुसरति।']],
['अष्टाध्यायी सङ्क्षेपेण',[
'पाणिनिः अष्टाध्यायीं प्रायः ख्रिस्तपूर्वे पञ्चमे चतुर्थे वा शतके रचितवान्। सा तत्कालीनायाः संस्कृतभाषायाः सम्पूर्णं वर्णनम्, प्रायः चतुःसहस्रैः अतिलघुभिः सूत्रैः (अस्मिन् मानचित्रे ३,९८३ सन्ति)। सूत्राणि अष्टसु अध्यायेषु सन्ति; प्रत्यध्यायं चत्वारः पादाः; आहत्य द्वात्रिंशत् पादाः।',
'सा एकाकिनी न प्रवर्तते। चतुर्दश शिवसूत्राणि (वर्णसमाम्नायः), धातुपाठः (प्रायः द्विसहस्रं धातवः), गणपाठः च तया सह कार्यं कुर्वन्ति।',
'## कस्मिन् अध्याये प्राधान्येन किम्',
'• प्रथमे: संज्ञाः, परिभाषाः, इत्संज्ञा, आत्मनेपदपरस्मैपदे, कारकाणि।',
'• द्वितीये: समासाः, विभक्तिविधानं च।',
'• तृतीये: धातोः विहिताः प्रत्ययाः: लकाराः, तिङः, कृतः।',
'• चतुर्थे पञ्चमे च: प्रातिपदिकात् विहिताः प्रत्ययाः: सुपः, स्त्रीप्रत्ययाः, तद्धिताः।',
'• षष्ठे: द्वित्वम्, अच्सन्धिः, स्वरः, अङ्गकार्याणि।',
'• सप्तमे: प्रत्ययनिमित्तानि कार्याणि: गुणः, वृद्धिः, आदेशाः।',
'• अष्टमे: पदद्वित्वम्, अन्तिमाः त्रयः पादाः (त्रिपादी) च, यत्र अन्त्यानि वर्णकार्याणि।',
'अतः एकस्य पदस्य सिद्धौ प्रायः बहूनाम् अध्यायानां सूत्राणि अपेक्ष्यन्ते। तस्मात् तस्य यानं सम्पूर्णे मानचित्रे सञ्चरति।']],
['पाणिनीया व्यवस्था कुतः वैज्ञानिकी इत्युच्यते',[
'अत्र "वैज्ञानिकी" इति पदं निश्चिते अर्थे प्रयुज्यते: व्याकरणं स्पष्टम्, स्वप्रयोजने पूर्णम्, लघु, यान्त्रिकं च। धातौ अर्थे च दत्ते यः केवलं सूत्राणि अनुसरति, न तु ऊहं करोति, सः शुद्धं पदं प्राप्नोति। अधोलिखिताः उपायाः तत् साधयन्ति।',
'## १. रचितः वर्णसमाम्नायः',
'चतुर्दश शिवसूत्राणि वर्णान् तथा क्रमेण स्थापयन्ति यथा सूत्रस्य अपेक्षितः वर्णसमूहः द्वाभ्याम् अक्षराभ्यां वक्तुं शक्यते। अच् इति सर्वे स्वराः, हल् इति सर्वाणि व्यञ्जनानि, इक् इति इ उ ऋ ऌ। एतानि लघूनि नामानि प्रत्याहाराः। प्रायः चत्वारिंशत् प्रत्याहाराः सर्वत्र दीर्घाणां गणनानां स्थानं गृह्णन्ति।',
'## २. इतः',
'धातुषु प्रत्ययेषु च केचन अधिकाः वर्णाः सन्ति, ये इत्संज्ञकाः। सिद्धे पदे ते न उच्चार्यन्ते; ते निर्देशाः एव। शपः शकारः वदति "अहं सार्वधातुकम्" इति; पकारः वदति "अहं गुणं न निषेधामि" इति। निर्देशे गृहीते १.३.९ तस्य लोपः इति सूत्रं तं वर्णं लोपयति। अत एव यानं पुनः पुनः तदेव स्थानकं प्रत्यागच्छति।',
'## ३. संज्ञाः परिभाषाः च',
'संज्ञासूत्राणि शब्दान् निर्दिशन्ति (वृद्धिः, गुणः, धातुः, पदम्)। परिभाषासूत्राणि अन्येषां सूत्राणाम् अर्थग्रहणप्रकारं वदन्ति: यथा षष्ठी "स्थाने" इत्यर्थे (१.१.४९), सप्तमी "अस्मिन् परे" इत्यर्थे (१.१.६६)। लोकप्रसिद्धाः विभक्तयः एव निश्चितः सङ्केतः भवन्ति।',
'## ४. अधिकारः अनुवृत्तिः च',
'अधिकारसूत्रं शीर्षकम् इव उत्तरेषु सर्वेषु सूत्रेषु प्रवर्तते (प्रत्ययः ३.१.१, धातोः ३.१.९१, अङ्गस्य ६.४.१)। अनुवृत्त्या सकृत् उक्तं पदम् उत्तरसूत्रेषु स्वयम् अनुवर्तते। तेन चतुःसहस्रं सूत्राणि एतावत् लघूनि भवन्ति: प्रत्येकं सूत्रं नूतनम् एव वदति।',
'## ५. उत्सर्गः अपवादः च',
'सामान्यः विधिः (उत्सर्गः) सकृत् उच्यते। विशेषविधिः (अपवादः) स्वविषये तं बाधते। प्रतिस्थलं पृथक् बलाबलं वक्तव्यं न भवति।',
'## ६. द्वयोः विध्योः विरोधे',
'तुल्यबलयोः द्वयोः प्राप्तयोः परं सूत्रं प्रवर्तते (१.४.२ विप्रतिषेधे परं कार्यम्)। ८.२.१ इत्यस्मात् आरभ्य च प्रत्येकं सूत्रं पूर्वं प्रति असिद्धम् (पूर्वत्रासिद्धम्), येन अन्त्यानां वर्णकार्याणां क्रमः नियम्यते। अतः सूत्रस्य स्थानम् अपि तस्य अर्थस्य अंशः।',
'## ७. मूलं कार्यम्: आदेशः',
'प्रायः प्रत्येकं सूत्रम् एवंरूपम्: "अस्य स्थाने इदं भवति, अस्मिन् परे पूर्वे वा"। आधुनिकं भाषाविज्ञानम् एतत् सन्दर्भाश्रितं पुनर्लेखननियमम् इति वदति।',
'## ८. लाघवम्',
'"अर्धमात्रालाघवेन पुत्रोत्सवं मन्यन्ते वैयाकरणाः" इति प्रसिद्धम्। लाघवं रचनायाः लक्ष्यम्; उपरि उक्ताः सर्वे उपायाः तदर्थाः एव।']],
['आधुनिकं विज्ञानं कथं पश्यति',[
'त्रीणि निश्चयेन वक्तुं शक्यन्ते।',
'• भाषाविज्ञानम्। अमेरिकीयः भाषाविद् लियोनार्ड् ब्लूम्फील्ड् इदं व्याकरणं मानवबुद्धेः महत्तमेषु स्मारकेषु अगणयत् (Language, १९३३)। धातुः, शून्यम्, पुनर्लेखननियमः, क्रमबद्धाः नियमाः इत्यादयः विचाराः, ये अद्य भाषाविज्ञाने सामान्याः, पाणिनौ पूर्णतया विकसिताः दृश्यन्ते।',
'• औपचारिक्यः भाषाः। १९५९ तमे वर्षे जॉन् बैकस् सङ्गणकभाषाणां निरूपणाय एकां सङ्केतपद्धतिं प्रादात्। १९६७ तमे वर्षे पी. ज़ेड्. इङ्गर्मन् अदर्शयत् यत् पाणिनिः तादृशीम् एव पद्धतिं प्रयुक्तवान् इति, "पाणिनि–बैकस्-रूपम्" इति नाम च असूचयत्।',
'• गणनम्। इदं व्याकरणं यन्त्रेण चालयितुं शक्यते। यत् मानचित्रं भवन्तः पश्यन्ति तत् तथैव जातम्: एकं तन्त्रांशं (विद्युत्) सूत्राणि क्रमशः प्रयुङ्क्ते, कस्मिन् सोपाने किं सूत्रं प्रवृत्तम् इति च वदति। सूत्राणि यन्त्रेण चालितानि शुद्धानि पदानि जनयन्ति इति एव तेषां स्पष्टतायाः परमं प्रमाणम्।',
'## इयं मार्गदर्शिका किं न वदति',
'संस्कृतं "सङ्गणकाय श्रेष्ठा भाषा" इति, पाणिनिः आधुनिकं सङ्गणकविज्ञानं पूर्वमेव चिन्तितवान् इति वा इयं न वदति। तादृशानि वचनानि प्रमाणम् अतिक्रामन्ति। अत्रत्यं वचनं लघु सुरक्षितं च: अष्टाध्यायी स्पष्टा, नियमाधारिता, लघ्वी व्यवस्था; सा च कार्यं कुर्वती दर्शयितुं शक्यते।']],
['अस्माकं जालम्: मानचित्रं कथं जातम्',[
'मानचित्रं चित्रकारस्य कल्पनया न जातम्। तत् प्रक्रियाभ्यः जातम्। प्रत्येकं पदाय तन्त्रांशं क्रमेण सूत्राणां सूचीं ददाति; प्रत्येकं सूत्रात् अग्रिमं सूत्रं यावत् लोहमार्गः स्थाप्यते। यत्र बहूनि पदानि एकम् एव सूत्रं गृह्णन्ति तत्र बहवः मार्गाः मिलन्ति, तत् स्थानकं च सङ्गमः भवति।',
'## अस्य अङ्गानि',
'• स्थानकम्: एकं सूत्रम्, सङ्ख्यया पाठेन च सह, स्वे अध्याये पादे च।',
'• यानम्: एकं पदम्। तस्य शकटाः तस्य अंशाः (धातुः, प्रत्ययाः); विरामेषु ते परिवर्तन्ते।',
'• विरामः अतिक्रमः च: यत्र सूत्रं पदं परिवर्तयति तत्र यानं तिष्ठति। यत्र सूत्रं प्रवर्तते किन्तु दृश्यं परिवर्तनं न करोति, यथा केवलं संज्ञाविधायकम्, तत्र अविरम्य गच्छति।',
'• प्रक्रिया-रेलमार्गः: १,९५४ सूत्राणि वास्तविकीभ्यः प्रक्रियाभ्यः जातेषु मार्गेषु सन्ति।',
'• उदाहरण-रेलमार्गः (खण्डितरेखावलयः): अन्यानि १,७२८ सूत्राणि तैः यानैः प्राप्यन्ते यानि काशिकायाः उदाहरणानि वहन्ति।',
'• अनुवृत्ति-बसयानम्: शेषाणि सूत्राणि बसयानेन प्राप्यन्ते, यत् पूर्वसूत्रेभ्यः अनुवृत्तानां पदानां मार्गं गृह्णाति। बसयानं सर्वेभ्यः सूत्रेभ्यः उपलभ्यते।',
'• नौका: स्वरसूत्राणि वैदिकसूत्राणि च जलमार्गे सन्ति।',
'• विमानम्: यदा अग्रिमं सूत्रं त्रिभिः अधिकैः वा अध्यायैः दूरे भवति तदा पदं वायुमार्गेण गच्छति। रेलयानं प्रतीक्षते; विमानं पदं नयति, दूरस्थं सूत्रं स्वकार्यं करोति, विमानं च परिवर्तितं पदं प्रत्यानयति।',
'## जालस्य सञ्चालनम्',
'बहूनि यानानि युगपत् नियतया समयसारण्या चलन्ति। सङ्केताः द्वे याने एकस्मिन् एव वेदिकायां न आगमयन्ति। विरामसङ्ख्यानुसारं यानानां श्रेणयः सन्ति।',
'## आकारः',
'मुखपृष्ठं डमरोः आकारेण रचितम्, यस्य अन्तः ईश्वरस्य आकृतिः। चतुर्दश शिवसूत्राणि तस्य डमरोः नादात् निर्गतानि इति परम्परा वदति। अष्टौ अध्यायाः डमरोः द्वयोः भागयोः सन्ति।',
'## एकम् उदाहरणम्: भवति इति यानं त्रिवारं १.३.९ कुतः गच्छति',
'लँट् इत्यत्र द्वौ इतौ (अँ, ट्)। तिप् इत्यत्र एकः (प्)। शप् इत्यत्र द्वौ (श्, प्)। यदा यदा इत् स्वकार्यं समापयति तदा १.३.९ तस्य लोपः तं लोपयति। अतः यानं तत् स्थानकं त्रिवारं प्रत्यागच्छति। एषा पाणिनेः एव प्रक्रिया, न तु मानचित्रस्य विवशता।']],
['यात्रा कथं करणीया',[
'मुखपृष्ठात् किमपि चिटिकापृष्ठं चिनुत।',
'• क्रियापदम्: धातुं, लकारं, पुरुषं, वचनं च चिनुत; उपसर्गः अपि योजयितुं शक्यते। एकं रूपं, लकारस्य नव रूपाणि वा युगपत् चालयितुं शक्यन्ते।',
'• नामपदम्: प्रातिपदिकं, विभक्तिं, वचनं च चिनुत। स्त्रीप्रत्ययाः, णत्वम्, षत्वम् इति त्वरितपिञ्जाः सन्ति।',
'• सन्धिः, समासः, कृदन्तम्, तद्धितम्, विभक्तिः, आरम्भः: प्रत्येकस्य स्वकीयाः चिटिकाः।',
'• स्थलमार्गः जलमार्गः च।',
'• सूत्र-पटलम्: सर्वाणि ३,९८३ सूत्राणि क्रमेण। प्रत्येकं सूत्रपृष्ठे पाठः, अर्थः, काशिका, उदाहरणानि, उपलब्धे काव्यप्रयोगः, तत् सूत्रं प्रति यात्रायाः पिञ्जः च।',
'यात्रायां फलके प्रत्येकं विरामः, पूर्वं परं च पदम्, अतिक्रान्तानि स्थानकानि च दृश्यन्ते। अन्तिमे स्थानके सिद्धं पदं, तत् कथं सिद्धम् इति लघु विवरणं च दृश्यते। वेगः ¼× तः ४× पर्यन्तम्।']],
['पाठाः',[
'एकोनविंशतिः विषयाः, १५६ पाठाः च सन्ति। प्रत्येकं पाठपृष्ठे व्याख्या, ▶ पिञ्जयुक्तानि सूत्राणि (यानि यात्रां चालयन्ति), वाक्येषु प्रयोगः, टिप्पण्यः, आवश्यके सारणी, अभ्यासः च। प्रत्येकं विषयस्य अन्ते पृथक् पृष्ठे विंशतिप्रश्नात्मिका परीक्षा; षोडश उत्तीर्णताङ्काः।',
'सर्वः अभ्यासः उत्तरचयनेन भवति; किमपि टङ्कनीयं नास्ति। व्याख्यार्थं पाठकः आङ्ग्लं हिन्दीं वा चिनोति। प्रत्येकं प्रश्ने ⚑ पिञ्जः अस्ति, येन दोषयुक्तः इव भासमानः प्रश्नः चिह्न्यते।',
'@units',
'क्रमः लेखनशिक्षणस्य अनुकूलः: प्रथमं वर्णाः संज्ञाः च, ततः कारकम्, ततः सुबन्तं तिङन्तं च, तदनन्तरं व्युत्पन्नानि रूपाणि, समासः, सन्धिः, वाक्यरचना च।']],
['क्रीडाः',[
'प्रत्येकं पाठस्य स्वप्रश्नैः रचिते द्वे क्रीडे स्तः; एका संयुक्ता क्रीडा च, यस्यां सर्वाः सन्ति।',
'## सङ्गम-क्रीडा',
'लोहमार्गाणां, वर्तुलानां दण्डानां, शालानां च मानचित्रम्। प्रत्येकं शालायाम् एकम् उत्तरम्। दण्डं स्पृष्ट्वा मार्गं परिवर्तयत, यानं च शुद्धां शालां नयत। प्रवेशसङ्केतः चिन्तनाय यानं रोधयति; ▶▶ इत्यनेन यानं शीघ्रं गच्छति। तिस्रः श्रेणयः: प्रारम्भिकी (द्वे शाले), मध्यमा (तिस्रः), उन्नता (चतस्रः शालाः, द्वौ प्रवेशौ, रात्रिः, द्रुतयानानि)। अष्टौ यानानि, त्रीणि जीवनानि।',
'## पटरी-क्रीडा',
'एकं यानम्, चत्वारः मार्गाः। यानस्य सङ्गमप्राप्तेः पूर्वं मार्गं स्पृष्ट्वा निश्चिनुत।',
'## चालक-क्रीडा',
'यानं धातुं वहति। प्रत्येकं सङ्गमे तत् तत्कालीनं पदं दर्शयति; शालाः सूत्राणि। यत् सूत्रम् इदानीं प्रवर्तते तत्र यानं प्रेषयत। प्रत्येकं शालायां पदं परिवर्तते, अन्ते सिद्धं रूपं प्राप्नोति। ३१ प्रसिद्धाः धातवः, दश लकाराः, तिस्रः श्रेणयः।',
'## निधि-अन्वेषणम्',
'कस्यचित् धातोः एकस्य लकारस्य नव रूपाणि फलकेषु निगूढानि। सङ्केतः पुरुषं वचनं च वदति; यत् रूपं युज्यते तत् स्पृशत। उच्चासु श्रेणिषु तस्य एव धातोः सदृशलकारस्य वास्तविकानि रूपाणि मिश्रितानि भवन्ति। कल्पितम् अशुद्धं रूपं न दर्श्यते। एषा एव क्रीडा द्वाविंशतेः नामशब्दानां कृते अपि अस्ति: प्रातिपदिकस्य विभक्तिरूपाणि अन्विष्यत। सर्वनाम्नां, त्रयोविंशतेः धातूनां कृदन्तरूपाणां (गत्वा, गन्तुम्, गतः …), चतुर्णां प्रयोगाणां (पठति, पठ्यते, पाठयति, पिपठिषति) च फलकानि अपि सन्ति; प्रत्याहारफलके च अच्, हल्, इक् इत्यादीनां सर्वे वर्णाः स्प्रष्टव्याः।',
'## वाक्य-सेतुः',
'अर्थः आङ्ग्लभाषया हिन्द्या वा दीयते। शब्दफलकानि स्पृष्ट्वा सेतोः पट्टान् स्थापयत, संस्कृतवाक्यं च रचयत। कानिचित् फलकानि अशुद्धानि रूपाणि। संस्कृते पदक्रमः स्वतन्त्रः, अतः शुद्धानां पदानां यः कोऽपि क्रमः स्वीक्रियते। अन्यौ द्वौ सेतू यन्त्रेण कर्तृ-कर्म-क्रियाभिः रचितैः वाक्यैः प्रवर्तेते: एकस्मिन् कर्तरिवाक्यं रचनीयम्, अपरस्मिन् तत् कर्मणि परिवर्तनीयम्।',
'## महासङ्गमः',
'युगपत् बहूनि यानानि। प्रत्येकं याने एकं पदम्; प्रत्येकं स्थानकम् एकः नियमः (सन्धिः, विभक्तिः, लकारः, समासः)। प्रत्येकं पदं स्वनियमं प्रापयत; द्वे याने मा सङ्घट्टेताम्। अष्टादश रेखाः, एका अनन्ता रेखा च।',
'संयुक्ता क्रीडा मुखपृष्ठस्य क्रीडा इति पत्रात् उद्घाट्यते।']],
['अध्ययनस्य सूचितः क्रमः',[
'• प्रथमा यात्रा। भू · लट् · प्रथमपुरुषः · एकवचनम् इति चिटिकां गृहीत्वा भवति इति पदं सिध्यमानं पश्यत। अन्तिमस्थानकस्य टिप्पणीं पठत।',
'• ततः प्रथमः विषयः, आरम्भः: वर्णसमाम्नायः, प्रत्याहाराः, इतः च। एतैः विना स्थानकनामानि न अवगम्यन्ते।',
'• विषयान् क्रमेण कुरुत। प्रत्येकं पाठे: पठत, सूत्रेषु ▶ नुदत, अभ्यासं कुरुत, ततः प्रारम्भिक्यां श्रेण्यां सङ्गम-क्रीडां क्रीडत।',
'• विषयपरीक्षां तस्य सर्वेषां पाठानाम् अनन्तरम् एव ददत। षोडशभ्यः न्यूने दर्शितानि उत्तराणि पठित्वा पुनः कुरुत।',
'• कतिपयदिनानन्तरं मध्यमायाम् उन्नतायां च श्रेण्यां क्रीडाः पुनः क्रीडत। चालक-क्रीडा क्रियाविषयाणाम् अनन्तरं श्रेयसी।',
'• यदा स्थानकनाम अस्पष्टं तदा सूत्र-पटलं सन्दर्भरूपेण पश्यत।']],
['स्रोतांसि, श्रेयः, सीमाः च',[
'## स्रोतांसि',
'• प्रक्रियाः: विद्युत्-यन्त्रम् (अम्बुदा-परियोजना, MIT अनुज्ञा), यत् पृष्ठस्य अन्तः एव चलति।',
'• सूत्रपाठः, अर्थाः, काशिका, सम्बद्धा सामग्री च: ashtadhyayi.com इत्यस्य मुक्ता सामग्री।',
'• सङ्कल्पना, रूपरेखा, निर्देशनं च: डॉ. मन्था-श्रीनिवासुः। निर्माणे सहायः: Claude (Anthropic)।',
'## पाठकेन ज्ञातव्याः सीमाः',
'• पदस्य प्रक्रिया यन्त्रानुसारिणी। यत्र परम्परा सूत्राणाम् अन्यं क्रमम् अपि अङ्गीकरोति तत्र मानचित्रम् एकम् एव दर्शयति।',
'• उदाहरण-रेलमार्गस्य उदाहरणानि काशिकातः तन्त्रांशेन चितानि। तेषु कानिचित् (शते कतिपयानि) अशुद्धं चितानि स्युः।',
'• अनुवृत्तिसामग्री प्रतिसूत्रं न परीक्षिता।',
'• पाठलेखः तस्य २,१४३ प्रश्नाः च कृत्रिमबुद्धेः साहाय्येन लिखिताः, यन्त्रेण सूत्रसामग्र्या च तुलिताः, किन्तु विदुषा अद्यापि न प्रमाणिताः। कृपया ⚑ पिञ्जं प्रयुञ्जत।',
'• अस्याः मार्गदर्शिकायाः संस्कृतपाठः तेलुगुपाठः च विदुषः परीक्षां प्रतीक्षेते।',
'## सन्दर्भः',
'Mantha, S. (2026). Pāṇinilokaḥ: the Aṣṭādhyāyī as a transport network (Version 0.9.0). Zenodo. https://doi.org/10.5281/zenodo.24253314',
'इदं पूर्वावलोकनम्। संशोधनानि स्वागतार्हाणि, करिष्यन्ते च।']]
];
B.te=[
['పాణినిలోకం అంటే ఏమిటి',[
'పాణినిలోకం పాణిని అష్టాధ్యాయికి గీసిన పటం. దీన్ని రవాణా వలయంలా రూపొందించాం. ప్రతి సూత్రం ఒక స్టేషన్. ప్రతి పదం ఒక రైలు. ఒక పదం ఏర్పడేటప్పుడు దాని రైలు ఒక స్టేషన్ నుంచి మరో స్టేషన్‌కు వెళ్తుంది. అది ఆగిన చోట ఒక సూత్రం తన పని చేస్తుంది, పదం మారుతుంది.',
'ఆలోచన సులభం: ఇక్కడ సంస్కృత పదాన్ని బట్టీ పట్టరు, అది తయారవడాన్ని చూస్తారు. భవతి మొదట భూ అనే ధాతువు. తరువాత లట్ వస్తుంది, ఇత్ వర్ణాలు తొలగిపోతాయి, తిప్, శప్ వస్తాయి, గుణం జరుగుతుంది, చివరికి భవతి చేరుతుంది. వీటిలో ప్రతి దశ ఒక సూత్రం దగ్గర ఒక ఆగడం.',
'పటంతో పాటు మరో మూడు ఉన్నాయి: విషయాల వారీగా వ్యాకరణం నేర్పే పాఠాలు, దాన్ని పరీక్షించే ఆటలు, ఈ మార్గదర్శిని. అన్నీ అష్టాధ్యాయి క్రమాన్నీ పద్ధతినీ అనుసరిస్తాయి.']],
['అష్టాధ్యాయి సంక్షిప్తంగా',[
'పాణిని అష్టాధ్యాయిని సుమారు క్రీస్తుపూర్వం ఐదవ లేదా నాల్గవ శతాబ్దంలో రచించాడు. అది ఆ కాలపు సంస్కృత భాషకు పూర్తి వర్ణన, సుమారు 4,000 చాలా చిన్న సూత్రాలలో (ఈ పటంలో 3,983 ఉన్నాయి). సూత్రాలు ఎనిమిది అధ్యాయాలలో ఉన్నాయి; ప్రతి అధ్యాయంలో నాలుగు పాదాలు; మొత్తం 32 పాదాలు.',
'అది ఒంటరిగా పని చేయదు. పద్నాలుగు శివసూత్రాలు (వర్ణాల జాబితా), ధాతుపాఠం (సుమారు 2,000 ధాతువులు), గణపాఠం దానితో కలిసి పని చేస్తాయి.',
'## ఏ అధ్యాయంలో ముఖ్యంగా ఏముంది',
'• 1వ అధ్యాయం: సంజ్ఞలు, పరిభాషలు, ఇత్ వర్ణాలు, ఆత్మనేపద పరస్మైపదాలు, కారకాలు.',
'• 2వ అధ్యాయం: సమాసాలు, ఏ విభక్తి ఎప్పుడు.',
'• 3వ అధ్యాయం: ధాతువుకు చేరే ప్రత్యయాలు: లకారాలు, తిఙ్, కృత్.',
'• 4, 5 అధ్యాయాలు: ప్రాతిపదికకు చేరే ప్రత్యయాలు: సుప్, స్త్రీప్రత్యయాలు, తద్ధితాలు.',
'• 6వ అధ్యాయం: ద్విత్వం, అచ్‌సంధి, స్వరం, అంగ కార్యాలు.',
'• 7వ అధ్యాయం: ప్రత్యయం వల్ల కలిగే మార్పులు: గుణం, వృద్ధి, ఆదేశాలు.',
'• 8వ అధ్యాయం: పద ద్విత్వం, చివరి మూడు పాదాలు (త్రిపాది), వాటిలో చివరి వర్ణ మార్పులు.',
'కాబట్టి ఒక్క పదానికే సాధారణంగా అనేక అధ్యాయాల సూత్రాలు కావాలి. అందుకే దాని రైలు పటమంతా తిరుగుతుంది.']],
['పాణిని అమరికను శాస్త్రీయం అని ఎందుకు అంటారు',[
'ఇక్కడ "శాస్త్రీయం" అనే మాటకు నిర్దిష్టమైన అర్థం ఉంది: వ్యాకరణం స్పష్టంగా ఉంది, తన ప్రయోజనానికి సంపూర్ణంగా ఉంది, క్లుప్తంగా ఉంది, యాంత్రికంగా నడుస్తుంది. ధాతువు, అర్థం ఇస్తే, ఊహ లేకుండా కేవలం సూత్రాలను అనుసరించే పాఠకుడు సరైన పదాన్ని చేరుతాడు. కింది ఉపాయాలు దాన్ని సాధ్యం చేస్తాయి.',
'## 1. రూపొందించిన వర్ణాల జాబితా',
'పద్నాలుగు శివసూత్రాలు వర్ణాలను ఒక క్రమంలో ఉంచుతాయి. దానివల్ల ఒక సూత్రానికి కావలసిన వర్ణ సమూహాన్ని రెండు అక్షరాలతో చెప్పవచ్చు. అచ్ అంటే అన్ని అచ్చులు, హల్ అంటే అన్ని హల్లులు, ఇక్ అంటే ఇ ఉ ఋ ఌ. ఈ చిన్న పేర్లే ప్రత్యాహారాలు. సుమారు నలభై ప్రత్యాహారాలు వ్యాకరణమంతటా పొడవైన జాబితాల స్థానంలో నిలుస్తాయి.',
'## 2. ఇత్ వర్ణాలు',
'ధాతువులలో, ప్రత్యయాలలో ఇత్ అనే అదనపు వర్ణాలు ఉంటాయి. తయారైన పదంలో వాటిని పలకరు; అవి సూచనలు మాత్రమే. శప్‌లోని శ్ "నన్ను సార్వధాతుకంగా భావించు" అంటుంది; ప్ "నేను గుణాన్ని ఆపను" అంటుంది. సూచన చదివిన తరువాత 1.3.9 తస్య లోపః ఆ వర్ణాన్ని తొలగిస్తుంది. అందుకే రైలు ఆ ఒక్క స్టేషన్‌కు మళ్లీ మళ్లీ వస్తుంది.',
'## 3. సంజ్ఞలు, సూత్రాల గురించిన సూత్రాలు',
'సంజ్ఞా సూత్రాలు పదాలను నిర్వచిస్తాయి (వృద్ధి, గుణం, ధాతువు, పదం). పరిభాషా సూత్రాలు మిగతా సూత్రాలను ఎలా చదవాలో చెబుతాయి: ఉదాహరణకు షష్ఠీ విభక్తికి "స్థానంలో" అని అర్థం (1.1.49), సప్తమీ విభక్తికి "ఇది తరువాత ఉన్నప్పుడు" అని అర్థం (1.1.66). సాధారణ సంస్కృత విభక్తులే ఖచ్చితమైన సంకేత పద్ధతిగా మారుతాయి.',
'## 4. అధికారం, అనువృత్తి',
'అధికార సూత్రం ఒక శీర్షిక; తరువాతి సూత్రాలన్నిటికీ వర్తిస్తుంది (ప్రత్యయః 3.1.1, ధాతోః 3.1.91, అంగస్య 6.4.1). అనువృత్తి వల్ల ఒకసారి చెప్పిన పదం తరువాతి సూత్రాలలోకి దానంతట అదే వస్తుంది. అందువల్లే 4,000 సూత్రాలు అంత చిన్నవిగా ఉంటాయి: ప్రతి సూత్రం కొత్త విషయాన్ని మాత్రమే చెబుతుంది.',
'## 5. ఉత్సర్గం, అపవాదం',
'సాధారణ నియమం (ఉత్సర్గం) ఒకసారి చెప్పబడుతుంది. ప్రత్యేక నియమం (అపవాదం) తనకు వర్తించే చోట దాన్ని తోసిపుచ్చుతుంది.',
'## 6. రెండు సూత్రాలు పోటీ పడితే',
'సమాన బలం ఉన్న రెండు సూత్రాలు వర్తిస్తే, గ్రంథంలో తరువాత ఉన్నది గెలుస్తుంది (1.4.2 విప్రతిషేధే పరం కార్యమ్). 8.2.1 నుంచి ప్రతి సూత్రం తన ముందున్న సూత్రాల దృష్టిలో "జరగనట్టే" (పూర్వత్రాసిద్ధమ్). దీనివల్ల చివరి వర్ణ మార్పుల క్రమం స్థిరపడుతుంది. కాబట్టి సూత్రం ఉన్న స్థానం కూడా దాని అర్థంలో భాగమే.',
'## 7. మూల క్రియ: ఆదేశం',
'దాదాపు ప్రతి సూత్రం రూపం ఇదే: "అ స్థానంలో బ వస్తుంది, స తరువాత లేదా ముందు ఉన్నప్పుడు". ఆధునిక భాషాశాస్త్రం దీన్ని సందర్భాధారిత పునర్లేఖన నియమం అంటుంది.',
'## 8. లాఘవం',
'అర మాత్ర మిగిలితే వైయాకరణులు పుత్రోత్సవంలా సంతోషిస్తారని సంప్రదాయం చెబుతుంది. లాఘవం రచన లక్ష్యం; పై ఉపాయాలన్నీ దాని కోసమే.']],
['ఆధునిక విజ్ఞానం దీన్ని ఎలా చూస్తుంది',[
'మూడు విషయాలు నిశ్చయంగా చెప్పవచ్చు.',
'• భాషాశాస్త్రం. అమెరికా భాషావేత్త లియోనార్డ్ బ్లూమ్‌ఫీల్డ్ ఈ వ్యాకరణాన్ని మానవ మేధస్సు యొక్క గొప్ప స్మారకాలలో ఒకటిగా పేర్కొన్నాడు (Language, 1933). ధాతువు, శూన్యం, పునర్లేఖన నియమం, క్రమబద్ధ నియమాలు వంటి భావనలు పాణినిలో పూర్తిగా అభివృద్ధి చెంది కనిపిస్తాయి.',
'• ఔపచారిక భాషలు. 1959లో జాన్ బాకస్ ప్రోగ్రామింగ్ భాషలను నిర్వచించడానికి ఒక సంకేత పద్ధతిని ఇచ్చాడు. 1967లో పి. జడ్. ఇంగర్‌మన్ పాణిని అటువంటి పద్ధతినే వాడాడని చూపి, "పాణిని–బాకస్ ఫార్మ్" అనే పేరు సూచించాడు.',
'• గణన. ఈ వ్యాకరణాన్ని యంత్రంతో నడపవచ్చు. మీరు చూస్తున్న పటం అలాగే తయారైంది: ఒక ప్రోగ్రామ్ (విద్యుత్) సూత్రాలను ఒక్కొక్కటిగా వర్తింపజేసి, ఏ దశలో ఏ సూత్రం పని చేసిందో చెబుతుంది. సూత్రాలు యంత్రంతో నడిచి సరైన పదాలను ఇవ్వడమే అవి స్పష్టంగా ఉన్నాయనడానికి బలమైన నిదర్శనం.',
'## ఈ మార్గదర్శిని చెప్పనిది',
'సంస్కృతం "కంప్యూటర్లకు ఉత్తమ భాష" అని గానీ, పాణిని ఆధునిక కంప్యూటర్ శాస్త్రాన్ని ముందే ఊహించాడని గానీ ఇది చెప్పదు. అటువంటి మాటలు ఆధారాలను మించిపోతాయి. ఇక్కడి వాదన చిన్నది, సురక్షితమైనది: అష్టాధ్యాయి స్పష్టమైన, నియమాధారిత, క్లుప్తమైన వ్యవస్థ; అది పని చేయడాన్ని చూపించవచ్చు.']],
['మన వలయం: పటం ఎలా తయారైంది',[
'పటం చిత్రకారుని ప్రణాళిక నుంచి రాలేదు. ప్రక్రియల నుంచి వచ్చింది. ప్రతి పదానికి ప్రోగ్రామ్ సూత్రాల జాబితాను క్రమంగా ఇస్తుంది; ప్రతి సూత్రం నుంచి తరువాతి సూత్రానికి పట్టాలు వేయబడతాయి. చాలా పదాలు ఒకే సూత్రాన్ని వాడే చోట చాలా పట్టాలు కలుస్తాయి; ఆ స్టేషన్ జంక్షన్ అవుతుంది.',
'## దీని భాగాలు',
'• స్టేషన్: ఒక సూత్రం, దాని సంఖ్య, పాఠంతో, తన అధ్యాయం పాదంలో.',
'• రైలు: ఒక పదం. దాని బోగీలు దాని భాగాలు (ధాతువు, ప్రత్యయాలు); ఆగిన చోట్ల అవి మారుతాయి.',
'• ఆగడం, దాటడం: సూత్రం పదాన్ని మార్చే చోట రైలు ఆగుతుంది. సూత్రం వర్తించినా కనిపించే మార్పు చేయని చోట, ఉదాహరణకు పేరు మాత్రమే ఇచ్చే సూత్రం దగ్గర, ఆగకుండా దాటుతుంది.',
'• ప్రక్రియ-రైలు: 1,954 సూత్రాలు నిజమైన ప్రక్రియల నుంచి వచ్చిన పట్టాలపై ఉన్నాయి.',
'• ఉదాహరణ-రైలు (చుక్కల వలయం): మరో 1,728 సూత్రాలకు కాశికలోని ఉదాహరణలను మోసే రైళ్లు చేరుతాయి.',
'• అనువృత్తి-బస్సు: మిగిలిన సూత్రాలకు బస్సు చేరుతుంది; అది ముందు సూత్రాల నుంచి వచ్చే పదాల దారిని అనుసరిస్తుంది. ప్రతి సూత్రానికీ బస్సు ఉంది.',
'• పడవ: స్వర సూత్రాలు, వైదిక సూత్రాలు జలమార్గంలో ఉన్నాయి.',
'• విమానం: తరువాతి సూత్రం మూడు లేదా అంతకన్నా ఎక్కువ అధ్యాయాల దూరంలో ఉంటే పదం విమానంలో వెళ్తుంది. రైలు ఆగి ఉంటుంది; విమానం పదాన్ని తీసుకువెళ్తుంది, దూరపు సూత్రం తన పని చేస్తుంది, విమానం మారిన పదాన్ని తిరిగి తెస్తుంది.',
'## వలయాన్ని నడపడం',
'అనేక రైళ్లు ఒకేసారి నిర్ణీత కాలపట్టిక ప్రకారం నడుస్తాయి. సిగ్నళ్లు రెండు రైళ్లను ఒకే ప్లాట్‌ఫారంపైకి రానివ్వవు. ఆగే చోట్ల సంఖ్యను బట్టి రైళ్లకు తరగతులు ఉన్నాయి.',
'## ఆకారం',
'ముఖపుటం డమరు ఆకారంలో ఉంది; దాని లోపల ఈశ్వరుని ఆకృతి ఉంది. పద్నాలుగు శివసూత్రాలు ఆ డమరు నాదం నుంచి వచ్చాయని సంప్రదాయం చెబుతుంది. ఎనిమిది అధ్యాయాలు డమరు రెండు భాగాలలో ఉన్నాయి.',
'## ఒక ఉదాహరణ: భవతి 1.3.9కి మూడుసార్లు ఎందుకు వెళ్తుంది',
'లఁట్‌లో రెండు ఇత్‌లు (అఁ, ట్). తిప్‌లో ఒకటి (ప్). శప్‌లో రెండు (శ్, ప్). ఇత్ తన పని ముగించిన ప్రతిసారీ 1.3.9 తస్య లోపః దాన్ని తొలగిస్తుంది. అందుకే రైలు ఆ స్టేషన్‌కు మూడుసార్లు తిరిగి వస్తుంది. ఇది పాణిని స్వంత ప్రక్రియ; పటం అవసరం కాదు.']],
['ప్రయాణం ఎలా చేయాలి',[
'ముఖపుటం నుంచి ఒక టికెట్ పుటను ఎంచుకోండి.',
'• క్రియాపదమ్: ధాతువు, లకారం, పురుషం, వచనం ఎంచుకోండి; ఉపసర్గ కూడా చేర్చవచ్చు. ఒక రూపాన్ని గానీ, ఒక లకారంలోని తొమ్మిది రూపాలను ఒకేసారి గానీ నడపవచ్చు.',
'• నామపదమ్: ప్రాతిపదిక, విభక్తి, వచనం ఎంచుకోండి. స్త్రీప్రత్యయాలు, ణత్వం, షత్వం కోసం త్వరిత బటన్లు ఉన్నాయి.',
'• సన్ధిః, సమాసః, కృదన్తమ్, తద్ధితమ్, విభక్తిః, ఆరమ్భః: ప్రతిదానికీ దాని టికెట్లు ఉన్నాయి.',
'• స్థలమార్గం, జలమార్గం.',
'• సూత్ర-పటలమ్: అన్ని 3,983 సూత్రాలు క్రమంలో. ప్రతి సూత్ర పుటలో పాఠం, అర్థం, కాశిక, ఉదాహరణలు, దొరికిన చోట కావ్య ప్రయోగం, ఆ సూత్రానికి ప్రయాణించే బటన్ ఉంటాయి.',
'ప్రయాణంలో ఫలకం ప్రతి ఆగడాన్ని, ముందు తరువాత పదాన్ని, దాటిన స్టేషన్లను చూపిస్తుంది. చివరి స్టేషన్‌లో సిద్ధమైన పదం, అది ఎలా ఏర్పడిందో చిన్న వివరణ కనిపిస్తాయి. వేగం ¼× నుంచి 4× వరకు.']],
['పాఠాలు',[
'19 విషయాలు, 156 పాఠాలు ఉన్నాయి. ప్రతి పాఠం పుటలో వివరణ, ▶ బటన్ ఉన్న సూత్రాలు (అవి ప్రయాణాన్ని నడుపుతాయి), వాక్యాలలో ప్రయోగం, గమనికలు, అవసరమైన చోట పట్టిక, అభ్యాసం ఉంటాయి. ప్రతి విషయం చివర వేరే పుటలో 20 ప్రశ్నల పరీక్ష ఉంది; 16 వస్తే ఉత్తీర్ణత.',
'అభ్యాసమంతా జవాబును ఎంచుకోవడం ద్వారానే; ఏదీ టైప్ చేయనక్కరలేదు. వివరణల కోసం ఇంగ్లీషు లేదా హిందీ ఎంచుకోవచ్చు (పాఠాలు ప్రస్తుతం తెలుగులో లేవు). ప్రతి ప్రశ్న దగ్గర ⚑ బటన్ ఉంది; తప్పుగా అనిపించిన ప్రశ్నను గుర్తించవచ్చు.',
'@units',
'క్రమం రాయడం నేర్చుకునే వారికి అనుకూలం: ముందు వర్ణాలు, సంజ్ఞలు; తరువాత కారకం; తరువాత సుబంతం, తిఙంతం; ఆ తరువాత వ్యుత్పన్న రూపాలు, సమాసం, సంధి, వాక్య రచన.']],
['ఆటలు',[
'ప్రతి పాఠానికి దాని ప్రశ్నలతో తయారైన రెండు ఆటలు ఉన్నాయి; అన్నీ కలిసిన ఒక సంయుక్త ఆట కూడా ఉంది.',
'## సంగమ-క్రీడ',
'పట్టాలు, గుండ్రటి లీవర్లు, షెడ్లు ఉన్న పటం. ప్రతి షెడ్‌లో ఒక జవాబు. లీవర్‌ను తాకి పట్టా మార్చి రైలును సరైన షెడ్‌కు నడపండి. ప్రవేశ సిగ్నల్ ఆలోచించడానికి రైలును ఆపుతుంది; ▶▶ రైలును వేగంగా నడుపుతుంది. మూడు స్థాయిలు: ప్రారంభ (2 షెడ్లు), మధ్యమ (3), ఉన్నత (4 షెడ్లు, రెండు ప్రవేశాలు, రాత్రి, వేగ రైళ్లు). ఎనిమిది రైళ్లు, మూడు ప్రాణాలు.',
'## పట్టా-క్రీడ',
'ఒక రైలు, నాలుగు పట్టాలు. రైలు సంగమానికి చేరేలోపు పట్టాను తాకి ఎంచుకోండి.',
'## చాలక-క్రీడ',
'రైలు ధాతువును మోస్తుంది. ప్రతి సంగమంలో అది అప్పటి పదాన్ని చూపిస్తుంది; షెడ్లు సూత్రాలు. ఇప్పుడు పని చేసే సూత్రానికి రైలును పంపండి. ప్రతి షెడ్‌లో పదం మారుతుంది; చివరికి సిద్ధ రూపం చేరుతుంది. 31 ప్రసిద్ధ ధాతువులు, 10 లకారాలు, 3 స్థాయిలు.',
'## నిధి-అన్వేషణం',
'ఒక ధాతువు యొక్క ఒక లకారంలోని తొమ్మిది రూపాలు పలకలలో దాగి ఉంటాయి. సూచన పురుషాన్ని, వచనాన్ని చెబుతుంది; సరిపోయే రూపాన్ని తాకండి. పై స్థాయిలలో అదే ధాతువు యొక్క పోలిక ఉన్న మరో లకారపు నిజమైన రూపాలు కలిసి ఉంటాయి. కల్పించిన తప్పు రూపాలు చూపబడవు. ఇదే ఆట 22 నామ శబ్దాలకు కూడా ఉంది: ఒక ప్రాతిపదిక యొక్క విభక్తి రూపాలను వెతకండి. సర్వనామాలకు, 23 ధాతువుల కృదంత రూపాలకు (గత్వా, గంతుమ్, గతః …), నాలుగు ప్రయోగాలకు (పఠతి, పఠ్యతే, పాఠయతి, పిపఠిషతి) కూడా పలకలు ఉన్నాయి; ప్రత్యాహార పలకలో అచ్, హల్, ఇక్ మొదలైన వాటి అన్ని వర్ణాలను తాకాలి.',
'## వాక్య-సేతువు',
'అర్థం ఇంగ్లీషులో లేదా హిందీలో ఇవ్వబడుతుంది. పద పలకలను తాకి వంతెన పలకలు పేర్చి సంస్కృత వాక్యాన్ని నిర్మించండి. కొన్ని పలకలు తప్పు రూపాలు. సంస్కృతంలో పదక్రమం స్వేచ్ఛగా ఉంటుంది కాబట్టి సరైన పదాల ఏ క్రమమైనా అంగీకరించబడుతుంది. మరో రెండు వంతెనలు ఇంజన్ కర్త, కర్మ, క్రియలతో తయారుచేసిన వాక్యాలపై నడుస్తాయి: ఒకదానిలో కర్తరి వాక్యం నిర్మించాలి, మరొకదానిలో దాన్ని కర్మణి ప్రయోగంలోకి మార్చాలి.',
'## మహాసంగమం',
'ఒకేసారి అనేక రైళ్లు. ప్రతి రైలుపై ఒక పదం; ప్రతి స్టేషన్ ఒక నియమం (సంధి, విభక్తి, లకారం, సమాసం). ప్రతి పదాన్ని దాని నియమానికి చేర్చండి; రెండు రైళ్లు ఢీకొనకూడదు. 18 లైన్లు, ఒక అనంత లైన్.',
'సంయుక్త ఆట ముఖపుటంలోని క్రీడా కార్డు నుంచి తెరుచుకుంటుంది.']],
['అధ్యయనానికి సూచించిన క్రమం',[
'• మొదటి ప్రయాణం. భూ · లట్ · ప్రథమపురుష · ఏకవచనం టికెట్ తీసుకుని భవతి తయారవడాన్ని చూడండి. చివరి స్టేషన్‌లోని గమనిక చదవండి.',
'• తరువాత మొదటి విషయం, ఆరమ్భః: వర్ణాల జాబితా, ప్రత్యాహారాలు, ఇత్‌లు. ఇవి లేకుండా స్టేషన్ పేర్లు అర్థం కావు.',
'• విషయాలను క్రమంగా చేయండి. ప్రతి పాఠంలో: చదవండి, సూత్రాలపై ▶ నొక్కండి, అభ్యాసం చేయండి, తరువాత ప్రారంభ స్థాయిలో సంగమ-క్రీడ ఆడండి.',
'• విషయ పరీక్షను దాని పాఠాలన్నీ అయిన తరువాతే రాయండి. 16 కన్నా తక్కువ వస్తే చూపిన జవాబులు చదివి మళ్లీ చేయండి.',
'• కొన్ని రోజుల తరువాత మధ్యమ, ఉన్నత స్థాయిలలో ఆటలకు తిరిగి రండి. చాలక-క్రీడ క్రియా విషయాల తరువాత బాగుంటుంది.',
'• స్టేషన్ పేరు అర్థం కానప్పుడు సూత్ర-పటలాన్ని ఆధారంగా చూడండి.']],
['మూలాలు, కృతజ్ఞతలు, పరిమితులు',[
'## మూలాలు',
'• ప్రక్రియలు: విద్యుత్ ఇంజన్ (అంబుదా ప్రాజెక్ట్, MIT లైసెన్స్); ఇది పుటలోనే నడుస్తుంది.',
'• సూత్ర పాఠం, అర్థాలు, కాశిక, సంబంధిత సమాచారం: ashtadhyayi.com వారి బహిరంగ డేటా.',
'• భావన, రూపకల్పన, దిశానిర్దేశం: డా. మంథా శ్రీనివాసు. నిర్మాణంలో సహాయం: Claude (Anthropic).',
'## పాఠకులు తెలుసుకోవలసిన పరిమితులు',
'• పదం యొక్క ప్రక్రియ ఇంజన్ ప్రకారం ఉంటుంది. సంప్రదాయం సూత్రాల మరో క్రమాన్ని కూడా అంగీకరించే చోట పటం ఒక్కదాన్నే చూపిస్తుంది.',
'• ఉదాహరణ-రైలు ఉదాహరణలను కాశిక నుంచి ప్రోగ్రామ్ ఎంచుకుంది. వాటిలో కొన్ని (వందలో కొద్ది) తప్పుగా ఎంపికై ఉండవచ్చు.',
'• అనువృత్తి సమాచారాన్ని సూత్రం వారీగా పరిశీలించలేదు.',
'• పాఠాలు, వాటి 2,143 ప్రశ్నలు AI సహాయంతో రాయబడి, ఇంజన్‌తో సూత్ర డేటాతో సరిపోల్చబడ్డాయి; కానీ ఇంకా పండితులచే ధ్రువీకరించబడలేదు. దయచేసి ⚑ బటన్ వాడండి.',
'• ఈ మార్గదర్శిని సంస్కృత, తెలుగు పాఠాలు కూడా పండితుల పరిశీలన కోసం వేచి ఉన్నాయి.',
'## ఉల్లేఖనం',
'Mantha, S. (2026). Pāṇinilokaḥ: the Aṣṭādhyāyī as a transport network (Version 0.9.0). Zenodo. https://doi.org/10.5281/zenodo.24253314',
'ఇది ముందస్తు రూపం. సవరణలు స్వాగతం; అవి చేయబడతాయి.']]
];
let lang='en',pg=-1,onClose=null,UN=null;
try{const v=localStorage.getItem('paniniGrantha.lang');if(B[v])lang=v;}catch(e){}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function css(){if(document.getElementById('grcss'))return;const s=document.createElement('style');s.id='grcss';s.textContent=`
#grantha{position:fixed;inset:0;z-index:8500;display:none;overflow:auto;background:#f6efdf;color:#2a1d10;font-family:"Noto Serif Devanagari","Noto Sans Devanagari","Noto Serif Telugu","Noto Sans Telugu","Nirmala UI",Gautami,Georgia,serif;-webkit-overflow-scrolling:touch}
#grantha.show{display:block}#grantha *{box-sizing:border-box}
#grbar{position:sticky;top:0;z-index:2;display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:8px 10px;background:#3a2416;border-bottom:3px solid #f2c318}
#grbar b{flex:1;color:#f2c318;font-size:16px;min-width:90px}
#grbar button{min-height:42px;padding:0 11px;border-radius:9px;border:2px solid #f2c318;background:#1b120b;color:#f2c318;font:700 14px/1 inherit;font-family:inherit;cursor:pointer}
#grbar .lg{display:flex;border:2px solid #f2c318;border-radius:9px;overflow:hidden}#grbar .lg button{border:0;border-radius:0;font-size:13px;padding:0 9px}#grbar .lg button.on{background:#f2c318;color:#1b120b}
#grin{max-width:720px;margin:0 auto;padding:18px 18px 80px;font-size:17.5px;line-height:1.75}
#grin h1{font-size:26px;line-height:1.35;margin:6px 0 4px;color:#7a2e12}#grin h2{font-size:22px;line-height:1.4;margin:4px 0 14px;color:#7a2e12}
#grin h3{font-size:17.5px;margin:20px 0 4px;color:#8a4a12}
#grin p{margin:0 0 12px}#grin .li{padding-left:20px;text-indent:-14px;margin-bottom:8px}
#grin .sm{font-size:13.5px;color:#7a6650}
#grin .toc button{display:flex;gap:10px;width:100%;text-align:left;min-height:48px;margin:0 0 7px;padding:8px 12px;border-radius:10px;border:2px solid #d8c59c;background:#fffaf0;color:#2a1d10;font:inherit;font-size:16.5px;cursor:pointer}
#grin .toc button em{font-style:normal;font-weight:800;color:#b5651d;min-width:22px}
#grin .un{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:6px;margin:4px 0 14px}#grin .un div{padding:6px 10px;border-radius:8px;background:#fffaf0;border:1px solid #d8c59c;font-size:15px;line-height:1.45}#grin .un small{display:block;color:#7a6650;font-size:12.5px}
#grnav{display:flex;gap:10px;margin-top:22px}#grnav button{flex:1;min-height:48px;border-radius:10px;border:2px solid #7a2e12;background:#fffaf0;color:#7a2e12;font:800 15px/1 inherit;font-family:inherit;cursor:pointer}#grnav button:disabled{opacity:.35}`;document.head.appendChild(s);}
const NUM={sa:n=>String(n).replace(/\d/g,d=>'०१२३४५६७८९'[d]),hi:n=>String(n).replace(/\d/g,d=>'०१२३४५६७८९'[d]),en:n=>''+n,te:n=>''+n};
function units(){if(!UN)return '';return '<h3>'+UI[lang].u+'</h3><div class="un">'+UN.map((u,i)=>'<div>'+NUM[lang](i+1)+'. '+esc(u[1])+(lang==='en'?'<small>'+esc(u[2])+'</small>':lang==='hi'?'<small>'+esc(u[3])+'</small>':'')+'</div>').join('')+'</div>';}
function render(){const d=document.getElementById('grantha'),u=UI[lang],bk=B[lang];
  let h='<div id="grbar"><button data-g="x">✕</button><b>'+u.t+'</b><span class="lg">'+LANGS.map(l=>'<button data-g="l" data-a="'+l[0]+'" class="'+(lang===l[0]?'on':'')+'">'+l[1]+'</button>').join('')+'</span></div><div id="grin" lang="'+lang+'">';
  if(pg<0){h+='<h1>पाणिनिलोकः · '+u.t+'</h1>'+(u.note?'<p class="sm">'+u.note+'</p>':'')+'<h3>'+u.c+'</h3><div class="toc">'+bk.map((c,i)=>'<button data-g="p" data-a="'+i+'"><em>'+NUM[lang](i+1)+'</em><span>'+esc(c[0])+'</span></button>').join('')+'</div>';}
  else{const c=bk[pg];h+='<p class="sm">'+u.of+' '+NUM[lang](pg+1)+' / '+NUM[lang](bk.length)+'</p><h2>'+esc(c[0])+'</h2>';
    c[1].forEach(p=>{if(p==='@units')h+=units();else if(p.slice(0,3)==='## ')h+='<h3>'+esc(p.slice(3))+'</h3>';else if(p.slice(0,2)==='• ')h+='<p class="li">• '+esc(p.slice(2))+'</p>';else h+='<p>'+esc(p)+'</p>';});
    h+='<div id="grnav"><button data-g="p" data-a="'+(pg-1)+'">'+(pg===0?u.c:u.p)+'</button><button data-g="p" data-a="'+(pg+1)+'"'+(pg+1>=bk.length?' disabled':'')+'>'+u.n+'</button></div>';}
  h+='</div>';d.innerHTML=h;d.scrollTop=0;}
function open(o){o=o||{};onClose=o.onClose||null;css();let d=document.getElementById('grantha');
  if(!d){d=document.createElement('div');d.id='grantha';document.body.appendChild(d);d.addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(!b||b.disabled)return;const g=b.dataset.g;
    if(g==='x'){if(pg>=0){pg=-1;render();}else{d.classList.remove('show');if(onClose)onClose();}}
    else if(g==='l'){lang=b.dataset.a;try{localStorage.setItem('paniniGrantha.lang',lang);}catch(e){}render();}
    else if(g==='p'){pg=Math.max(-1,Math.min(B[lang].length-1,+b.dataset.a));render();}});}
  pg=-1;d.classList.add('show');render();
  if(!UN){if(window.PM_PATHA_UNITS)UN=window.PM_PATHA_UNITS;else{const s=document.createElement('script');s.src='data/patha/index.js';s.onload=()=>{UN=window.PM_PATHA_UNITS;if(pg>=0)render();};document.head.appendChild(s);}}}
window.GRANTHA={open,_t:{B,get pg(){return pg;},get lang(){return lang;}}};
})();
