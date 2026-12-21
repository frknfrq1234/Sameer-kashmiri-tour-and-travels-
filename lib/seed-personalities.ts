import type { DatabaseSync } from 'node:sqlite';

export interface SeedPersonality {
  name: string;
  era: string;
  field: string;
  category: string;
  shortSummary: string;
  biography: string[];
  achievements: string[];
  contribution: string[];
  portraitSlug: string;
  sources: { label: string; url: string }[];
  notesOnSources: string;
  sortOrder: number;
}

export const SEED_PERSONALITIES: SeedPersonality[] = [
  {
    name: 'Vasugupta',
    era: 'c. 8th – 9th century CE',
    field: 'Philosophy of Consciousness · Kashmir Shaivism',
    category: 'Philosophy & Mind',
    shortSummary:
      'Kashmiri philosopher-sage associated with the Shiva Sutras, seventy-seven Sanskrit aphorisms on consciousness that became a foundational scripture of non-dual Kashmir Shaivism.',
    biography: [
      'Vasugupta is traditionally regarded as a native Kashmiri Shaiva sage and teacher who lived in the Valley around the early ninth century CE — scholars generally place him roughly between c. 800 and 850 CE, though his precise birth and death dates are not known. Very few biographical details about his life survive outside later religious and philosophical traditions. Kashmiri tradition associates him with the wooded slopes of Mount Mahadeva in the Harvan area near Srinagar.',
      'His enduring legacy is the Shiva Sutras (Śivasūtras): a compact text of seventy-seven Sanskrit aphorisms divided into three chapters, opening with the famous phrase “Chaitanyam ātma” — “Consciousness is the Self.” Written in the concise sutra style meant to be memorised and explained by a teacher, these aphorisms explore awareness, bondage and liberation, and form one of the foundational texts of the non-dual Trika tradition of Kashmir Shaivism.',
      'Shaiva tradition views Vasugupta as the recipient rather than the originator of this teaching. Later accounts differ on how he received it: one well-known tradition says Shiva appeared to him in a dream and directed him to a rock (often called Śaṅkaropala) inscribed with the verses; another holds that accomplished siddhas transmitted the teachings to him orally. Modern scholarship generally treats Vasugupta or his immediate circle as the historical composer/compiler of the Shiva Sutras, drawing on earlier Śaiva yogic and Tantric literature of Kashmir.'
    ],
    achievements: [
      'Compilation and transmission of the 77 aphorisms of the Shiva Sutras in Sanskrit, structured in three graded chapters on the means to liberation.',
      'Articulation of the famous opening aphorism “Chaitanyam ātma” (“Consciousness is the Self”), placing awareness itself at the centre of spiritual inquiry.',
      'Providing the foundational textual starting point for the non-dual Trika philosophy later developed systematically by Somānanda, Utpaladeva, Abhinavagupta and Kṣemarāja.'
    ],
    contribution: [
      'Established an experiential approach to philosophy that asks seekers to examine awareness directly rather than rely only on external ritual.',
      'Inspired centuries of commentary and meditation practice in Kashmir — notably Kṣemarāja’s celebrated Vimarshinī commentary — and later yoga and Shaiva traditions across India.',
      'The Spanda Karikas (verses on the subtle pulsation/dynamism of consciousness) are traditionally connected with Vasugupta’s lineage, although historians note that the exact authorship of that text remains debated by scholars.'
    ],
    portraitSlug: 'vasugupta',
    sources: [
      { label: 'Wikipedia — Vasugupta', url: 'https://en.wikipedia.org/wiki/Vasugupta' },
      { label: 'Wikipedia — Shiva Sutras of Vasugupta', url: 'https://en.wikipedia.org/wiki/Shiva_Sutras_of_Vasugupta' },
      { label: 'Rising Kashmir — Acharya Vasugupta: The Sage Who Gave Kashmir Shaivism Its First Voice', url: 'https://risingkashmir.com/viewpoint/acharya-vasugupta-sage-who-gave-kashmir-shaivism-its-first-voice-12661680' },
      { label: 'Hareesh.org — The Shiva Sutras (textual overview & translation notes)', url: 'https://hareesh.org/blog/2023/12/7/the-shiva-sutras' }
    ],
    notesOnSources:
      'Very little is documented about Vasugupta’s personal life. His approximate dates are inferred from mentions in later philosophical works and the dating of early disciples and commentators. Accounts of rock inscriptions and dream revelation belong to Shaiva religious tradition (hagiography), while historians approach the Shiva Sutras as a Sanskrit composition emerging from his milieu.',
    sortOrder: 1
  },
  {
    name: 'Abhinavagupta',
    era: 'c. 950 – c. 1016 CE',
    field: 'Philosophy · Aesthetics · Drama & Poetry Theory',
    category: 'Philosophy & Mind',
    shortSummary:
      'One of India’s greatest philosophers and aesthetic thinkers, a Kashmiri polymath whose Tantraloka synthesised Kashmir Shaiva thought and whose Abhinavabharati shaped rasa theory of art and beauty.',
    biography: [
      'Abhinavagupta (c. 950–c. 1016 CE, flourishing around the turn of the eleventh century) was born in Kashmir into a learned Brahmin family — his father Narasimhagupta was his first teacher in grammar, logic and literature — and he studied under an extraordinary succession of teachers across different Śaiva traditions as well as Buddhist and Vaiṣṇava thought.',
      'Tradition remembers him as an inspiring teacher surrounded by disciples from Kashmir and beyond, and as a spiritual master who remained deeply engaged with the arts, music and poetry of his time. His exact birth and death years are reconstructed by scholars from dated colophons in his writings (recording literary activity roughly between the 990s and about 1015 CE) and references to his teachers.',
      'He was a prolific writer on philosophy and aesthetics, an outstanding exponent of the “recognition” (pratyabhijñā) school of Kashmiri Shaiva monism — which sees Shiva (ultimate reality), the individual soul and the universe as essentially one — and a thinker who gave the theory of rasa its most influential formulation.'
    ],
    achievements: [
      'Composed the Tantraloka (“Light on Tantra”) and its concise companion prose work Tantrasāra — monumental syntheses of Kashmir Shaiva non-dual philosophy, ritual and metaphysics.',
      'Authored the Abhinavabhāratī, the oldest surviving commentary on Bharata’s Nāṭyaśāstra (the foundational treatise on theatre and performance), fundamental for the preservation of classical Indian dramaturgy.',
      'Authored Locana (Dhvanyālokalocana), an influential commentary on Ānandavardhana’s theory of poetic suggestion (dhvani).',
      'Wrote important commentaries on Utpaladeva’s Īśvarapratyabhijñā, including Īśvarapratyabhijñāvimarśinī and the longer Īśvarapratyabhijñāvivṛtivimarśinī, central to the philosophy of recognition.'
    ],
    contribution: [
      'Refined and expanded rasa theory — the aesthetic doctrine explaining how artistic emotion is relished in poetry, theatre and music — describing aesthetic experience as a universalised, blissful tasting of feeling.',
      'Integrated rigorous logical reasoning with mystical and yogic experience, demonstrating how philosophical analysis and contemplative practice could enrich one another.',
      'Built bridges between traditions by drawing upon dualist, non-dualist and yoga teachings, and by training disciples such as Kṣemarāja and Abhinava Bhaṭṭa Nārāyaṇakaṇṭha’s circle who transmitted his ideas.'
    ],
    portraitSlug: 'abhinavagupta',
    sources: [
      { label: 'Encyclopaedia Britannica — Abhinavagupta', url: 'https://www.britannica.com/biography/Abhinavagupta' },
      { label: 'Wikipedia — Abhinavabharati (text & rasa theory)', url: 'https://en.wikipedia.org/wiki/Abhinavabharati' },
      { label: 'Abhinavagupta profile (c. 950 – c. 1016)', url: 'https://splectrum.world/positioning/persons/a/abhinavagupta/' }
    ],
    notesOnSources:
      'Biographical dates for Abhinavagupta are approximate and derived from his own references to teachers and events. Anecdotes from later hagiographies and modern retellings are not all contemporaneously documented.',
    sortOrder: 2
  },
  {
    name: 'Suyya',
    era: '9th century CE (reign of Avantivarman, c. 855–883 CE)',
    field: 'Hydraulic Engineering · River Control',
    category: 'Engineering & Water',
    shortSummary:
      'Master hydraulic engineer of King Avantivarman’s court whose river-training, embankment and land-reclamation works tamed the Vitasta (Jhelum), protected farmland from Wular floods and founded Suyyapura (Sopore).',
    biography: [
      'Suyya (also referred to as Śyā or Suyya in historical and later retellings) was a chief engineer and minister of the Utpala dynasty king Avantivarman, who ruled Kashmir around 855–883 CE. Our principal historical account of his engineering works comes from Kalhana’s Rajatarangini, specifically the fifth Book (Taranga V), composed centuries later in the mid-12th century.',
      'In Kalhana’s account, Kashmir in Suyya’s time was repeatedly devastated by floods. The Vitasta river (today’s Jhelum) discharged sluggishly and unevenly, and seasonal inundations caused by water backing up from the Wular Lake region submerged cultivated land and brought famine and suffering to the population.',
      'Suyya is credited with systematic hydraulic intervention along the Vitasta and in the valleys around its basin. Beyond engineering, his administrative reforms in managing reclaimed land and revenue helped restore agricultural prosperity, making him one of the earliest named public engineers remembered in the history of Kashmir.'
    ],
    achievements: [
      'Regulated and deepened the outflow of the Vitasta (Jhelum) below Baramulla (Avantipora’s downstream reach toward Baramulla gorge) by clearing boulders, silt and obstructions to reduce chronic backflow flooding.',
      'Constructed canals, embankments and drainage channels to protect villages and farmland around the Wular Lake basin and provide controlled irrigation water.',
      'Reclaimed large tracts of previously waterlogged land for agriculture, distributing land and assisting cultivators to resettle and cultivate.',
      'Founded the town of Suyyapura — identified with modern Sopore on the banks of the Jhelum — named after him.'
    ],
    contribution: [
      'Saved lives and food security by combining river engineering with flood control, transforming how Kashmir’s river valley was cultivated and settled.',
      'Demonstrated sophisticated, large-scale public hydraulic planning — channel management, embankment protection and settlement planning — more than a millennium ago in the Himalayas.',
      'His town foundation, Suyyapura (Sopore), grew into one of Kashmir’s most important historic towns and a lasting economic and cultural centre.'
    ],
    portraitSlug: 'suyya',
    sources: [
      { label: 'Sarai Reader Archive — Suyya, engineer of King Avantivarman', url: 'https://lists-archive.sarai.net/reader-list/2009-July/021009.html' },
      { label: 'iKashmir.net / M. K. Raina — Suyya and Kashmir’s Irrigation History', url: 'https://www.ikashmir.net/mkraina/5.html' },
      { label: 'ResearchGate — 9th-century earthquake-induced landslide and flood in the Kashmir Valley (hydro-geological context)', url: 'https://www.researchgate.net/publication/257284885_A_ninth_century_earthquake-induced_landslide_and_flood_in_the_Kashmir_Valley_and_earthquake_damage_to_Kashmir%27s_Medieval_temples' }
    ],
    notesOnSources:
      'Kalhana’s Rajatarangini (Book V), composed around 1148 CE roughly three centuries after Suyya, is the principal narrative source for his career. Precise physical numbers of distance or population in such chronicles reflect medieval literary accounts; geologists also study how earthquakes and landslides contribute to catastrophic valley floods.',
    sortOrder: 3
  },
  {
    name: 'Sultan Zain-ul-Abidin (Budshah)',
    era: '1420 – 1470 CE',
    field: 'Public Works · Learning · Crafts & Governance',
    category: 'History & Kingship',
    shortSummary:
      'The ninth sultan of Kashmir (r. 1420–1470), affectionately remembered as Budshah (“Great King”), whose canals, bridges, temples, translation bureau and craft policies enriched Kashmir’s social and material life.',
    biography: [
      'Sultan Zain-ul-Abidin (r. 1420–1470 CE), popularly called Budshah — the “Great King” — was a son of Sultan Sikandar and one of the longest-reigning rulers of the Shah Mir (Shah Miri) sultanate of Kashmir. Rising to the throne in 1420 CE, he inherited a society strained by political instability, high taxation and communal tensions.',
      'His nearly fifty-year reign became known for public building and cultural patronage. Medieval historians Jonaraja (who continued the Rajatarangini and himself experienced the reign before his death) and his pupil Shrivara wrote contemporary and near-contemporary chronicles of the period, supplemented later by Persian historians such as Haidar Dughlat and Abul Fazl.',
      'He established towns and public structures, patronised Sanskrit scholars and Persian poets, and brought skilled artisans from Central Asia — most famously linked with Samarkand — to introduce or refine papier-mâché, fine paper-making, shawl weaving and carpet craft traditions in Kashmir.'
    ],
    achievements: [
      'Commissioned irrigation canals (such as the canals associated with his name and Zaingir region improvements), bridges including Zaina Kadal on the Jhelum, and towns including Zaina Nagar and Zaina Karewa on islands in Wular (notably Zaina Lanka).',
      'Founded or developed towns and markets such as Zaingir and arranged bazaars and rest houses for traders.',
      'Established a translation bureau (often referred to as Dar-ul-Tarjuma at Naushahr/Naushahra) where scholars rendered works including the Mahabharata and Kalhana’s Rajatarangini into Persian.',
      'Reformed land taxation (moving toward measurement-based assessment and relief in difficult years), remitted harsh imposts, and abolished jizya on non-Muslims.'
    ],
    contribution: [
      'Promoted communal harmony by encouraging displaced Kashmiri Pandits to return to their homes and temples, patronising Sanskrit learning and facilitating discussions between Sanskrit and Persian scholars.',
      'Helped anchor Kashmiri crafts traditions — papier-mâché, polished rag paper, carpet and shawl weaving, and woodwork styles — by inviting master craftsmen and encouraging their settlement in Kashmir.',
      'Sponsored physicians and patronised both Hakim (Unani/Greek-derived) and Vaidya (Ayurvedic) medicine traditions in his court.'
    ],
    portraitSlug: 'zain-ul-abidin',
    sources: [
      { label: 'Wikipedia — Zain-ul-Abidin', url: 'https://en.wikipedia.org/wiki/Zain-ul-Abidin' },
      { label: 'Live History India — Zain-ul-Abidin, the Great King of Kashmir', url: 'https://www.livehistoryindia.com/story/people/zain-ul-abidin' },
      { label: 'Kashmir Life — Zaina Kadal and Kashmir’s Bridge Heritage', url: 'https://kashmirlife.net/fall-zaina-kadal-137745/' }
    ],
    notesOnSources:
      'Dates (1420–1470 CE) and major public works are well established through medieval chronicles (Jonaraja’s Dvitīya Rājataraṅgiṇī and Shrivara’s Jaina-Rājataraṅgiṇī) and surviving structures. Bridge structures seen today have been rebuilt several times since Zain-ul-Abidin’s original construction.',
    sortOrder: 4
  },
  {
    name: 'Bilhana',
    era: '11th century CE (flourished around c. 1085)',
    field: 'Sanskrit Poetry',
    category: 'Literature & Storytelling',
    shortSummary:
      'Sanskrit mahākavi (great poet) born in Khonmusha (modern Khunmoh) near Srinagar, who won high honour in the Chalukya court of Vikramaditya VI and gave a lasting portrait of Kashmir in his epic and verse.',
    biography: [
      'Bilhana was born in the 11th century in the Kashmiri village of Khonmusha — generally identified with modern Khunmoh (Khanmo), southeast of Srinagar. Son of Jyestha (or Jyestharasa in some accounts — sources vary in spelling) and belonging to a family of Sanskrit scholars, he received a thorough education in Sanskrit grammar and poetics before travelling out of Kashmir in search of patronage and poetic fame.',
      'After years of wandering through different courts of India, Bilhana found enduring patronage at the Western Chalukya court at Kalyani (in modern Karnataka) under King Vikramaditya VI (r. c. 1076–1126 CE), where he attained the prestigious title of Vidyapati.',
      'His court epic Vikramankadevacharita (completed around 1087–1088 CE) celebrates Vikramaditya VI’s reign, and in its eighteenth and final canto Bilhana turns autobiographical, nostalgically recalling his Kashmiri homeland — its spring breezes, chinar-like beauties, saffron fields and temples, and the companionship of his parents and brothers.'
    ],
    achievements: [
      'Composed the mahākāvya Vikramankadevacharita in 18 cantos, a polished example of classical Sanskrit epic poetry celebrating Western Chalukya king Vikramaditya VI.',
      'Composed the play Karnasundari, praising the legendary beauty of Queen Karnasundari of the Chalukya dynasty (traditionally linked with his patron’s family).',
      'Title of Vidyapati (“Lord of Learning/Poetry”) bestowed at the court of Vikramaditya VI, marking recognition as one of the leading Sanskrit poets of his age.'
    ],
    contribution: [
      'Left priceless literary memories of 11th-century Kashmiri scenery, culture, food, festivals and aesthetic sensibilities in the autobiographical final canto of his epic.',
      'Carried Kashmiri Sanskrit literary learning to a major southern Indian court, exemplifying the trans-regional movement of poets and scholars in medieval India.',
      'The love lyric Chaurapanchashika (“Fifty Stanzas of the Highway Robber”) is popularly attributed to Bilhana, though modern scholars treat its attribution to him as uncertain — an important example of poetic legend versus documented authorship.'
    ],
    portraitSlug: 'bilhana',
    sources: [
      { label: 'Wikipedia — Bilhana', url: 'https://en.wikipedia.org/wiki/Bilhana' },
      { label: 'Epoch Institute Encyclopedia — Bilhana', url: 'https://the-epoch-institute.org/encyclopedia/bilhana' }
    ],
    notesOnSources:
      'Our main factual details come from Bilhana’s own verses in Vikramankadevacharita Canto XVIII and colophons. Later folk romances — including the story of Princess Yaminifullan or Caurapāñcāśikā imprisonment legends — are poetic/folk traditions rather than securely verified biography.',
    sortOrder: 5
  },
  {
    name: 'Kshemendra',
    era: '11th century CE (c. 990 – c. 1070 CE)',
    field: 'Sanskrit Poetry · Literary Criticism · Satire',
    category: 'Literature & Storytelling',
    shortSummary:
      '11th-century Kashmiri Sanskrit polymath, poet and satirist who studied under Abhinavagupta, composed the Brihatkathamanjari and left biting, humorous portraits of hypocrisy and social life in medieval Kashmir.',
    biography: [
      'Kshemendra (c. 990–c. 1070 CE) was an exceptionally productive Kashmiri Sanskrit poet, literary critic, dramatist, satirist and literary exponent. Born into a Shaiva background — he himself writes that he studied literature under the celebrated philosopher and aesthetician Abhinavagupta — he later turned toward Vaishnavism while also writing on Buddhist themes, showing remarkable intellectual range.',
      'Dated colophons in his surviving works allow scholars to trace his literary career from at least 1037 CE — his earliest dated work, the Brihatkathāmanjari — to 1066 CE, when he composed the Daśāvatāracharita. Around eighteen of his works survive today, while more than a dozen others are known from references in later literature.',
      'Like his contemporary Somadeva, Kshemendra drew upon the lost, ancient story collection of Guṇāḍhya — the Bṛhatkathā — but chose a different artistic path. Where Somadeva expanded the stories with rich narration, Kshemendra condensed and polished them as a skilled abridger into an ornate mahākāvya-style bouquet (mañjarī). He also became famous across Sanskrit literature for his sharp, unsparing social satires.'
    ],
    achievements: [
      'Composed the Brihatkathāmanjari (c. 1037 CE) — a verse condensation of Guṇāḍhya’s lost Great Story tradition into approximately 7,500 verses across 18 books (lambakas).',
      'Composed the Daśāvatāracharita (dated 1066 CE) recounting the ten avatāras of Vishnu, as well as abridgements and retellings such as the Bharatamañjarī (condensation of the Mahabharata).',
      'Wrote celebrated treatises on literary criticism and poetics, including the Kavikaṇṭhābharaṇa (a guide to poetic qualities, defects and charm) and Aucityavicāracarcā on poetic propriety (aucitya).',
      'Created pioneering narrative satires and monologues in Sanskrit — notably works like the Narmamālā — exposing corrupt temple officials, hypocritical ascetics, greedy moneylenders and exploitative social customs; a famous modern English translation of three of these is A. N. D. Haksar’s Three Satires: From Ancient Kashmir.'
    ],
    contribution: [
      'Left historians a vivid, unusually candid record of everyday social conditions, hypocrisy, greed and human behaviour in 11th-century Kashmir, unusually free of flattering royal clichés.',
      'Systematised practical principles of poetic evaluation — especially aucitya (contextual propriety that preserves the emotional flavour rasa of a work) — shaping later Indian literary criticism.',
      'Demonstrated that literature could entertain, instruct and criticise society simultaneously, preserving Sanskrit satire as a lively literary genre.'
    ],
    portraitSlug: 'kshemendra',
    sources: [
      { label: 'Wikipedia — Kshemendra', url: 'https://en.wikipedia.org/wiki/Kshemendra' },
      { label: 'Wikipedia — Kathasaritsagara (context on Bṛhatkathā and Kshemendra’s parallel version)', url: 'https://en.wikipedia.org/wiki/Kathasaritsagara' }
    ],
    notesOnSources:
      'Kshemendra’s career is anchored by dated colophons in his own works from 1037 CE (Brihatkathamanjari) to 1066 CE (Dasavataracharita); his birth around c. 990 CE and death around c. 1070 CE are scholarly approximations. Distinct from Somadeva’s later 11th-century Kathasaritsagara (composed around 1063–1081 CE), Kshemendra’s work is an abridgement in the mahākāvya style.',
    sortOrder: 6
  },
  {
    name: 'Somadeva',
    era: '11th century CE (c. 1063 – 1081 CE)',
    field: 'Storytelling · Sanskrit Narrative Poetry',
    category: 'Literature & Storytelling',
    shortSummary:
      'Kashmiri Sanskrit poet who composed the Kathāsaritsāgara (“Ocean of the Streams of Stories”), one of the world’s great treasure houses of fables, romances and fairy tales.',
    biography: [
      'Somadeva, son of Rāmadevabhaṭṭa, was an 11th-century Kashmiri Shaiva Brahmin poet. Like many scholars of his age he was rooted in the study of Sanskrit literature and Shaiva thought, and he composed at the court of King Ananta (Anantadeva) of Kashmir.',
      'Somadeva tells us directly in his work why he composed it: he wrote the Kathāsaritsāgara for Queen Sūryamatī (Sūryavatī), a princess of Jammu who married King Ananta, to entertain and soothe her during a time of royal hardship and worry. Scholars generally date the composition of the work between about 1063 and 1081 CE (often rounded to c. 1070 CE).',
      'He states that he drew upon the ancient, vast Bṛhatkathā (“Great Story”) of Guṇāḍhya, said to have been composed in the Paiśācī language — a work now lost in its original form. Somadeva retold and expanded its material in elegant Sanskrit verse using the nested “frame story” technique (a story enclosing other stories inside stories).'
    ],
    achievements: [
      'Authored the Kathāsaritsāgara in 18 lambhakas (books) and 124 taraṅgas (waves/chapters), containing well over 350 individual tales across roughly 21,000–22,000 Sanskrit ślokas (verses).',
      'Structured the sprawling collection around the main frame narrative of Prince Naravāhanadatta and his quest for sovereignty over the Vidyādharas, embedding fables, adventure romances, animal tales and riddles within it.',
      'Drew from and helped preserve motifs that spread across Asia and later influenced world folk literature collections.'
    ],
    contribution: [
      'Preserved an immense body of storytelling tradition — many of whose earlier oral and written sources are otherwise lost — making him one of the most important repositories of pre-modern story heritage.',
      'Enriched Kashmiri and global literary culture with stories of ordinary merchants, witty tricksters, kings, magicians and animals, showing humour and human psychology alongside courtly life.',
      'Translated widely into English (most famously Charles Henry Tawney’s 1880s–90s translation The Kathā Sarit Sāgara / The Ocean of Story, revised by N.M. Penzer in 1924–1928) and many world languages — and during Mughal emperor Akbar’s reign (after 1589) commissioned scholars translated it into Persian.'
    ],
    portraitSlug: 'somadeva',
    sources: [
      { label: 'Wikipedia — Kathasaritsagara', url: 'https://en.wikipedia.org/wiki/Kathasaritsagara' },
      { label: 'Encyclopaedia Britannica — Somadeva', url: 'https://www.britannica.com/biography/Somadeva' },
      { label: 'Penguin India — Why You Should Read Tales from the Kathasaritsagara', url: 'https://penguin.co.in/thepenguindigest/why-you-should-read-tales-from-the-kathasaritsagara' }
    ],
    notesOnSources:
      'The key facts — royal patronage, Queen Sūryamatī, father’s name and dependence on Guṇāḍhya’s Bṛhatkathā — come from Somadeva’s own introduction in the text. His dates remain approximate because surviving chronicles of Kashmir mention his patron King Ananta rather than providing Somadeva’s birth date.',
    sortOrder: 7
  },
  {
    name: 'Kalhana',
    era: '12th century CE (composed 1148 – 1149 CE)',
    field: 'History & Sanskrit Poetry (Rajatarangini)',
    category: 'History & Kingship',
    shortSummary:
      'Poet-historian of 12th-century Kashmir whose Rajatarangini (“River of Kings”), written in Sanskrit in 1148–1149 CE, remains the foundational chronicle of Kashmir’s kings, dynasties and waterworks.',
    biography: [
      'Kalhana was a 12th-century Sanskrit poet-historian of Kashmir, born into a Kashmiri Brahmin family as the son of a minister named Champaka (also rendered Chanpaka/Campaka), who probably served King Harsha of the Lohara dynasty (Harsha died in 1101). Nearly all that is known about Kalhana’s life is deduced from his own writing.',
      'Between 1148 and 1149 CE, Kalhana composed his magnum opus: the Rājataraṅgiṇī (“River of Kings”), a Sanskrit poem in verse chronicling the kings of Kashmir from legendary origins through historical dynasties down to his contemporary King Jayasiṃha. Scholar Mark Aurel Stein famously noted how Kalhana’s work largely avoided the exaggerated flattery typical of royal court poets — a hint that Kalhana wrote from outside the inner circle of royal patronage.',
      'What makes Kalhana exceptional in classical world literature is his critical sense of historical enquiry. He drew on earlier Sanskrit works (including the Nīlamata Purāṇa and local royal chronicles such as Kṣemendra’s Nṛpāvali and Helarāja’s Pārthivāvalī), studied inscriptions and charters, criticised earlier writers for exaggeration or carelessness, and gave a more sober, analytical treatment to his later books.'
    ],
    achievements: [
      'Composed the Rājataraṅgiṇī in eight books (taraṅgas) and 7,826 verses, providing the most complete surviving chronicle of pre-medieval and medieval Kashmir down to 1149 CE.',
      'Consulted and evaluated unconventional historical evidence for a Sanskrit poet of his era — inscriptions, prashasti records, local chronicles and dynastic genealogies.',
      'Wrote detailed narrative accounts of rulers and kingdoms including Gonanda’s legendary tradition, Lalitaditya, Jayapida, Avantivarman and Suyya, Queen Didda, Harsha and events after Harsha’s death.'
    ],
    contribution: [
      'Created the backbone source for reconstructing Kashmir’s pre-14th-century political history, used by historians ever since and famously edited and translated in English by Sir Aurel Stein.',
      'Elevated Sanskrit history-writing toward critical enquiry, explicitly warning readers against exaggeration and rejecting empty flattery of contemporary kings.',
      'Recorded social, religious, economic and engineering life of Kashmir — including Suyya’s flood-control works under Avantivarman (Book V) — that would otherwise have been completely lost.'
    ],
    portraitSlug: 'kalhana',
    sources: [
      { label: 'Wikipedia — Kalhana', url: 'https://en.wikipedia.org/wiki/Kalhana' },
      { label: 'Kashmir Journal — The Eternal Throne: A Chronology of Kashmiri Rule (Kalhana’s context)', url: 'https://www.kashmirjournal.com/the-eternal-throne-a-chronology-of-kashmiri-rule' }
    ],
    notesOnSources:
      'Kalhana’s Rajatarangini is a mixture of mythology in its early books and increasingly empirical history for the later centuries. Historians note both his pioneering critical methods and his literary/moral biases, reading him alongside inscriptional, archaeological and numismatic evidence.',
    sortOrder: 8
  },
  {
    name: 'Lal Ded (Lalleshwari)',
    era: '14th century CE (scholars place birth c. 1301–1320 CE)',
    field: 'Kashmiri Mystic Poetry (Vakhs)',
    category: 'Mystic & Folk Poetry',
    shortSummary:
      'Beloved Kashmiri poet-saint whose vernacular vakhs (“sayings”) are among the earliest great compositions in the Kashmiri language and are revered across Hindu and Muslim traditions alike.',
    biography: [
      'Lal Ded — also known as Lalleshwari, Lalla or Lala Aarifa — was a 14th-century mystic of the Kashmir Shaivism (Trika) tradition. Most modern scholars place her birth between roughly 1301 and 1320 CE, often in or near Pandrethan or Sempore, close to present-day Srinagar. Traditional accounts give her original name simply as Lalla, later renaming customs recording her name as Padmavati on marriage.',
      'Much of the story of her early life — an arranged marriage at a young age, harsh treatment in her in-laws’ household, leaving home to seek spiritual freedom, and discipleship under the Shaiva teacher Siddha Srikantha (Śrīkaṇṭha) — comes down to us through oral tradition and later hagiography rather than records written in her own lifetime.',
      'Her legacy lives most concretely in her verses: concise, searingly direct poems called vakhs (from Sanskrit vāc, “speech”) or vatsun. In these lines, composed in the Kashmiri vernacular as it was emerging from Apabhraṃśa Prakrit into a literary language, she speaks of self-knowledge, the impermanence of the body and possessions, the divine presence within the self and the limits of outward ritualism.'
    ],
    achievements: [
      'Composed the body of devotional poetry known as Lal Vakhs — roughly 285 quatrains/verses are traditionally attributed to her in later collections — among the foundational monuments of early Kashmiri literature.',
      'Popularised a compact, memorable vernacular poetic form capable of carrying deep metaphysical insight to ordinary people in their mother tongue.',
      'Pioneered an ecstatic mystic path that emphasised direct inner experience of the Divine over external ceremony or dogma.'
    ],
    contribution: [
      'Shaped the spiritual and literary imagination of Kashmir for seven centuries; her verses are quoted in homes and sung in folk music across religious communities.',
      'Deeply influenced Kashmiri Muslim mystic thought and the revered Sheikh Noor-ud-din Wali (Nund Rishi, patron saint of Kashmir and founder figure of the Rishi order), who himself sang in vernacular shruks — later tradition affectionately calls her the mother of Nund Rishi in spirit.',
      'Her songs were first recorded in a written manuscript in 1914 through the initiative of Sir George A. Grierson, transcribing the narration of Kashmiri storyteller Dharmadasa Darvesh of Gush; Grierson (with Lionel D. Barnett) published the English edition Lalla-Vakyani in 1920.'
    ],
    portraitSlug: 'lal-ded',
    sources: [
      { label: 'Encyclopaedia Britannica — Lalla Ded', url: 'https://www.britannica.com/biography/Lalla-Ded' },
      { label: 'Wikipedia — Lalleshwari', url: 'https://en.wikipedia.org/wiki/Lalleshwari' },
      { label: 'Poetry Foundation — Lal Ded', url: 'https://www.poetryfoundation.org/poets/lal-ded' }
    ],
    notesOnSources:
      'Contemporary 14th-century chronicles of Kashmir such as those of Jonaraja and Shrivara do not mention Lalleshwari by name. The first surviving written account of her life appears much later — in Mulla Ali Raina’s Tadhkirat-ul-Arifin (1587) and Baba Daud Mishkati’s Asrar-ul-Akbar (1654) — drawing on oral traditions. Details of her marriage and specific burial site near Bijbehara are traditional and unconfirmed by contemporary documents.',
    sortOrder: 9
  },
  {
    name: 'Habba Khatoon',
    era: '16th century CE (traditional dates c. 1554 – c. 1609)',
    field: 'Kashmiri Lyric Poetry',
    category: 'Mystic & Folk Poetry',
    shortSummary:
      '16th-century Kashmiri poetess and singer born Zoon of Chandhara (Pampore), celebrated as the “Nightingale of Kashmir” whose heartfelt songs of love, beauty and separation live on in Kashmiri folk music.',
    biography: [
      'Habba Khatoon (born Zoon Rather — “Zoon” meaning moon in Kashmiri) was a 16th-century Kashmiri poetess and singer traditionally associated with Chandhara (Chandhur), a village near Pampore in the saffron belt of Kashmir. Born to a modest rural family (traditionally Abdullah Rather and Janam Rather), she learned reading and singing in her village setting according to biographical accounts.',
      'Kashmiri oral tradition tells of her first marriage into a local family and an unhappy domestic life, followed by her encounter with Yousuf Shah Chak, the last independent sultan of Kashmir (who ruled during 1579–1586). Popular legends describe Yusuf Shah hearing Zoon singing beneath a chinar tree and taking her to his palace, where she became known as Habba Khatoon. Modern scholars note that the precise status of her royal relationship and details of her palace life are debated and partly coloured by romantic legend.',
      'The most poignant chapter of her story is her separation from Yousuf Shah amid the Mughal conquest of Kashmir. Yusuf Shah was taken captive to Mughal India (historically surrendered to Akbar’s forces in 1586 and kept away from ruling Kashmir thereafter; popular accounts compress or vary the years). According to tradition, Habba Khatoon wandered the valleys as a grieving ascetic-singer, and she died in the early 17th century (traditionally given as around 1609).'
    ],
    achievements: [
      'Composed moving Kashmiri songs (often short lyrical forms known as vatsun/loal) on themes of love, separation, beauty, fidelity, nature and spiritual longing.',
      'Remembered by literary historians such as Braj B. Kachru as one of the poets who perfected the loal — the compact Kashmiri lyric form — in Kashmiri verse (alongside later poet Arnimal).',
      'Left a body of traditional songs preserved in Kashmiri folk singing and vocal recitation — sung in households, mehfils (gatherings) and stages across Kashmir to this day.'
    ],
    contribution: [
      'Became a symbol of lyrical expression in the Kashmiri language, helping establish personal emotion and first-person female poetic voice in Kashmir’s cultural heritage.',
      'Gave Kashmir enduring songs of longing and remembrance — a famous pyramidal mountain peak towering over Dawar in Gurez Valley is popularly named Habba Khatoon in her memory, linking geography, poetry and tourism.',
      'Her life story continues to inspire books, poetry translations, theatre and Kashmiri folk theatre Bhand Pather / musical performances.'
    ],
    portraitSlug: 'habba-khatoon',
    sources: [
      { label: 'Wikipedia — Habba Khatoon', url: 'https://en.wikipedia.org/wiki/Habba_Khatoon' },
      { label: 'Adbi Markaz Kamraz — Habba Khatoon (poet profile)', url: 'https://www.adbimarkazkamraz.org/poets/habba-khatoon' }
    ],
    notesOnSources:
      'Habba Khatoon’s life blends documented 16th-century political history (Yousuf Shah Chak’s reign and Mughal annexation in 1586) with rich oral romance. Her birth/death dates (often c. 1554–1609), exact details of her marriage and her status at court vary between oral accounts and modern historians. Specific poem attributions in oral collections vary; we do not assign exact quotes without textual verification.',
    sortOrder: 10
  }
];

export function seedPersonalities(db: DatabaseSync) {
  const count = (db.prepare('SELECT COUNT(*) AS c FROM personalities').get() as { c: number }).c;
  if (count > 0) return;
  const stmt = db.prepare(`
    INSERT INTO personalities (
      name, era, field, category, short_summary, biography, achievements, contribution,
      portrait_image, portrait_alt, sources, notes_on_sources, featured, enabled, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, ?)
  `);
  for (const p of SEED_PERSONALITIES) {
    stmt.run(
      p.name,
      p.era,
      p.field,
      p.category,
      p.shortSummary,
      JSON.stringify(p.biography),
      JSON.stringify(p.achievements),
      JSON.stringify(p.contribution),
      `/images/legends/${p.portraitSlug}.webp`,
      `Artistic AI-generated illustration of ${p.name} — painterly interpretation, not a real historical portrait`,
      JSON.stringify(p.sources),
      p.notesOnSources,
      p.sortOrder
    );
  }
}
