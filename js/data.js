/**
 * Bible Timeline Data — Creation to Armageddon
 * Chronology and reference articles sourced from Watchtower Online Library (wol.jw.org),
 * anchored by the Charts Index (dx86-26), Study 3 (si pp. 284-298),
 * The Bible—What Is Its Message? (bm pp. 4-30), Insight on the Scriptures,
 * and God's Kingdom Rules! (kr chap. 3 & chap. 21).
 */

export const MASTER_INDEX_URL =
  'https://wol.jw.org/en/wol/d/r1/lp-e/1200271155?q=timeline+of+the+bible&p=par';

export const ERAS = [
  {
    id: 'creation',
    name: 'Creation & Eden',
    span: 'Beginning – 4026 B.C.E.',
    color: '#d8a24a',
    fogColor: '#12100c',
    ambientColor: '#ffdfa8',
  },
  {
    id: 'patriarchs',
    name: 'Flood & Patriarchs',
    span: '2370 – 1750 B.C.E.',
    color: '#5ca4a9',
    fogColor: '#0b1214',
    ambientColor: '#b8e8ec',
  },
  {
    id: 'kingdom',
    name: 'Exodus & Israel',
    span: '1513 – 997 B.C.E.',
    color: '#cf744c',
    fogColor: '#140f0c',
    ambientColor: '#ffd2bd',
  },
  {
    id: 'prophecy',
    name: 'Exile & Restoration',
    span: '607 – 443 B.C.E.',
    color: '#8ea86c',
    fogColor: '#0e130c',
    ambientColor: '#d7e8bf',
  },
  {
    id: 'christ',
    name: 'Christ & Apostles',
    span: '2 B.C.E. – c. 100 C.E.',
    color: '#e3bd72',
    fogColor: '#13110c',
    ambientColor: '#ffebc2',
  },
  {
    id: 'lastdays',
    name: 'Last Days & Armageddon',
    span: '1914 C.E. – Future',
    color: '#d45a47',
    fogColor: '#150c0c',
    ambientColor: '#ffc4ba',
  },
];

export const EVENTS = [
  {
    id: 'creation',
    index: 0,
    era: 'creation',
    date: 'Before 4026 B.C.E.',
    shortDate: 'Beginning',
    title: 'Creation of the Heavens & Earth',
    subtitle: 'Six Creative Periods Preparing Earth for Life',
    modelType: 'creation',
    scriptures: ['Genesis 1:1–31', 'Psalm 104:24', 'Revelation 4:11'],
    summary:
      '“In the beginning God created the heavens and the earth.” Over six progressive creative “days” (epochs), Jehovah brought light to earth’s surface, formed the atmosphere and dry land, clothed the planet with vegetation, made the luminaries discernible, and filled the seas, skies, and land with teeming life.',
    highlights: [
      'Physical universe created before the six earthly creative days begin.',
      'Six epochs transform a formless globe into a thriving biosphere.',
      'Culminates in the preparation of an earthly paradise home.',
    ],
    articles: [
      {
        title: 'Creation — Earthly Creative Works of Jehovah (it-1)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1200011040',
      },
      {
        title: 'The Bible—What Is Its Message? Timeline (bm)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1102009479',
      },
    ],
  },
  {
    id: 'eden',
    index: 1,
    era: 'creation',
    date: '4026 B.C.E.',
    shortDate: '4026 B.C.E.',
    title: 'Adam Created & First Prophecy',
    subtitle: 'The Garden of Eden & Genesis 3:15',
    modelType: 'eden',
    mapChapter: 'patriarchs',
    focusYear: -4026,
    scriptures: ['Genesis 2:7, 15–22', 'Genesis 3:15', 'Romans 5:12'],
    summary:
      'Jehovah forms Adam as a perfect human with free will and creates Eve as his complement in the Garden of Eden. Following Satan’s deception and mankind’s rebellion, God immediately utters the Bible’s foundational prophecy at Genesis 3:15—promising an “offspring” who will bruise the serpent in the head.',
    highlights: [
      'Bible chronology counts back from 539 B.C.E. to 4026 B.C.E. for Adam’s creation.',
      'Genesis 3:15 launches the central Kingdom theme uniting the entire Bible.',
      'Adam lived 930 years, overlapping Lamech (Noah’s father) by 56 years.',
    ],
    articles: [
      {
        title: 'Jehovah Progressively Reveals His Purpose (kr chap. 3)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1102014242',
      },
      {
        title: 'Life-Spans of the Patriarchs (wol.jw.org)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1200012683',
      },
      {
        title: 'Measuring Events in the Stream of Time (si pp. 284–298)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1101990130',
      },
    ],
  },
  {
    id: 'deluge',
    index: 2,
    era: 'patriarchs',
    date: '2370 B.C.E.',
    shortDate: '2370 B.C.E.',
    title: 'The Global Deluge',
    subtitle: 'Noah’s Ark & the Rainbow Covenant',
    modelType: 'ark',
    mapChapter: 'patriarchs',
    focusYear: -2370,
    scriptures: ['Genesis 6:13–22', 'Genesis 7:6, 11', 'Genesis 9:11–16'],
    summary:
      '1,656 years after Adam’s creation, earth is filled with violence under the influence of disobedient angels and their Nephilim offspring. Faithful Noah builds a massive three-deck ark. In the autumn of 2370 B.C.E., the Deluge sweeps away the ungodly world while preserving eight souls; afterward God establishes the rainbow covenant.',
    highlights: [
      'Deluge begins in Noah’s 600th year (2370 B.C.E.), the exact year Methuselah died at age 969.',
      'Rainbow covenant promises never again to destroy all flesh by a global flood.',
      'Noah’s son Shem survived the Flood and lived 150 years alongside Abraham.',
    ],
    articles: [
      {
        title: 'Deluge — Insight on the Scriptures (it-1)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1200001150',
      },
      {
        title: 'Noah’s Log—Does It Have Meaning for Us? (w03 5/15)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2003361',
      },
    ],
  },
  {
    id: 'babel',
    index: 3,
    era: 'patriarchs',
    date: 'After 2269 B.C.E.',
    shortDate: 'a. 2269 B.C.E.',
    title: 'The Tower of Babel',
    subtitle: 'Confusion of Languages & Scattering of Peoples',
    modelType: 'babel',
    mapChapter: 'patriarchs',
    focusYear: -2269,
    scriptures: ['Genesis 10:8–10', 'Genesis 11:1–9'],
    summary:
      'In defiance of God’s command to fill the earth, rebels led by Nimrod begin building a city and towering ziggurat on the plains of Shinar to make a celebrated name for themselves. Jehovah foils their project by confusing their single language, scattering humanity across the earth by family and tongue.',
    highlights: [
      'Marks the rise of organized human defiance and false religious traditions.',
      'Noah, Shem, and Eber were still alive when languages were confused at Babel.',
      'Babel becomes the ancient origin of Babylon’s enduring symbolic meaning.',
    ],
    articles: [
      {
        title: '2369–1943 B.C.E. — A Hunter, a Tower, and You! (g89)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/101989047',
      },
      {
        title: 'Chronology — Insight on the Scriptures (it-1)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1200000970',
      },
    ],
  },
  {
    id: 'abraham',
    index: 4,
    era: 'patriarchs',
    date: '1943 B.C.E.',
    shortDate: '1943 B.C.E.',
    title: 'The Abrahamic Covenant',
    subtitle: 'Promise of the Seed Through Whom All Nations Are Blessed',
    modelType: 'abraham',
    mapChapter: 'patriarchs',
    focusYear: -1943,
    scriptures: ['Genesis 12:1–7', 'Genesis 22:15–18', 'Galatians 3:16, 17'],
    summary:
      'At age 75, Abraham obeys Jehovah by crossing the Euphrates River into Canaan, validating the Abrahamic covenant on Nisan 14, 1943 B.C.E. God reveals that the promised “offspring” of Genesis 3:15 will descend through Abraham, Isaac, and Jacob—and later specifies the royal tribe of Judah.',
    highlights: [
      'Begins the 430-year period running directly to the Law covenant (Ex. 12:40; Gal. 3:17).',
      'First reveals that the promised Offspring will be a human descendant.',
      'Isaac is born in 1918 B.C.E.; Jacob and Esau are born in 1858 B.C.E.',
    ],
    articles: [
      {
        title: 'Abraham — Insight on the Scriptures (it-1)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1200000060',
      },
      {
        title: 'Jehovah Progressively Reveals His Purpose (kr chap. 3)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1102014242',
      },
    ],
  },
  {
    id: 'exodus',
    index: 5,
    era: 'kingdom',
    date: '1513 B.C.E.',
    shortDate: '1513 B.C.E.',
    title: 'Exodus from Egypt & Mosaic Law',
    subtitle: 'Ten Plagues, Red Sea Crossing & Mount Sinai',
    modelType: 'exodus',
    mapChapter: 'patriarchs',
    focusYear: -1513,
    scriptures: ['Exodus 12:40–42', 'Exodus 14:21–31', 'Exodus 19:5–20:17'],
    summary:
      'Exactly 430 years after Abraham crossed the Euphrates, Jehovah humiliates Egypt’s gods with ten plagues, institutes the Passover, parts the Red Sea to liberate Israel, and organizes them into a dedicated nation under the Mosaic Law covenant mediated by Moses at Mount Sinai.',
    highlights: [
      'Nisan 14, 1513 B.C.E.: First Passover marks Israel’s deliverance from bondage.',
      'Ten Commandments and Law covenant safeguard the Messianic line.',
      'Tabernacle constructed as a prophetic pattern of heavenly realities.',
    ],
    articles: [
      {
        title: 'Exodus — Insight on the Scriptures (it-1)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1200001458',
      },
      {
        title: '1942–1513 B.C.E. — Egypt: Battlefield of the Gods (g89)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/101989087',
      },
    ],
  },
  {
    id: 'canaan',
    index: 6,
    era: 'kingdom',
    date: '1473 B.C.E.',
    shortDate: '1473 B.C.E.',
    title: 'Israel Enters the Promised Land',
    subtitle: 'Joshua Leads the Crossing of the Jordan',
    modelType: 'arkCovenant',
    mapChapter: 'judges',
    focusYear: -1473,
    scriptures: ['Joshua 3:14–17', 'Joshua 6:20', 'Joshua 24:15'],
    summary:
      'After 40 years in the wilderness, Joshua leads the nation across the flooded Jordan River behind the Ark of the Covenant in 1473 B.C.E. Jericho’s walls collapse, the major conquest of Canaan concludes by 1467 B.C.E., and the tribes receive their territorial inheritances.',
    highlights: [
      'Fulfills God’s oath to give Canaan to Abraham’s descendants.',
      'Major conquest completed in six years (1473–1467 B.C.E.).',
      'Sets the stage for the 300+ year period of Israel’s Judges.',
    ],
    articles: [
      {
        title: 'The Bible—What Is Its Message? Timeline (bm)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1102009479',
      },
      {
        title: 'Measuring Events in the Stream of Time (si pp. 284–298)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1101990130',
      },
    ],
  },
  {
    id: 'judges',
    index: 7,
    era: 'kingdom',
    date: 'c. 1450 – 1117 B.C.E.',
    shortDate: 'The Judges',
    title: 'Period of the Judges & Saviors',
    subtitle: 'Othniel, Deborah, Gideon, Jephthah, Samson & Samuel',
    modelType: 'judges',
    mapChapter: 'judges',
    focusYear: -1220,
    scriptures: ['Judges 2:16–18', 'Judges 7:20', 'Acts 13:20', 'Hebrews 11:32'],
    summary:
      'For roughly three centuries between Joshua and King Saul, Jehovah acts as Israel’s unseen King, raising up 12 named judges (plus prophetess Deborah, Eli, and Samuel) from various tribes to rescue repentant Israel from oppressors and champion pure worship.',
    highlights: [
      'Twelve named judges from Othniel through Samson served regionally—some overlapping.',
      'Gideon’s 300 men with horns and torches routed Midian; Samson delivered Israel from Philistines.',
      'Prophet Samuel bridged the Judges and Monarchy, anointing both Saul (1117) and David.',
    ],
    articles: [
      {
        title: 'Judge — Insight on the Scriptures (it-2 p. 134)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1200002545',
      },
      {
        title: 'Bible Book Number 7—Judges (si)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1101990068',
      },
    ],
  },
  {
    id: 'david',
    index: 8,
    era: 'kingdom',
    date: '1070 B.C.E.',
    shortDate: '1070 B.C.E.',
    title: 'Kingdom Covenant with David',
    subtitle: 'Promise of an Eternal Royal Dynasty',
    modelType: 'david',
    mapChapter: 'judges',
    focusYear: -1070,
    scriptures: ['2 Samuel 7:12–16', 'Psalm 89:3, 4', 'Luke 1:32, 33'],
    summary:
      'Following Saul’s 40-year reign (1117–1078 B.C.E.), faithful David becomes king over all Israel and brings the Ark to Jerusalem. Around 1070 B.C.E., Jehovah conveys through the prophet Nathan a solemn Kingdom covenant: David’s royal house and throne will stand firm forever through the Messiah.',
    highlights: [
      'Narrows the lineage of the promised Offspring to King David’s royal house.',
      'Prophets Samuel, Gad, and Nathan guided David during the united monarchy.',
      'David composes inspired Psalms celebrating the coming Messianic King.',
    ],
    articles: [
      {
        title: 'A Covenant for a Kingdom Made with David',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1101974040',
      },
      {
        title: 'Jehovah Progressively Reveals His Purpose (kr chap. 3)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1102014242',
      },
    ],
  },
  {
    id: 'temple',
    index: 9,
    era: 'kingdom',
    date: '1027 B.C.E.',
    shortDate: '1027 B.C.E.',
    title: 'Solomon’s Temple Completed',
    subtitle: 'Center of Pure Worship on Mount Moriah',
    modelType: 'temple',
    mapChapter: 'judges',
    focusYear: -1027,
    scriptures: ['1 Kings 6:1, 37, 38', '1 Kings 8:10, 11', '2 Chronicles 7:1'],
    summary:
      'In the fourth year of his reign (1034 B.C.E., the 480th year after the Exodus), King Solomon begins constructing Jehovah’s magnificent temple in Jerusalem. Completed seven and a half years later in 1027 B.C.E., the temple serves as Israel’s focal point of true worship for 420 years.',
    highlights: [
      '1 Kings 6:1 links Solomon’s 4th year (1034 B.C.E.) directly to the 1513 B.C.E. Exodus.',
      'Architecture incorporates gold, cedar of Lebanon, and twin copper pillars Jachin and Boaz.',
      'Jehovah’s cloud of glory fills the house upon its inauguration.',
    ],
    articles: [
      {
        title: 'Temple — Insight on the Scriptures (it-2)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1200004359',
      },
      {
        title: 'Solomon — Insight on the Scriptures (it-2)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1200004178',
      },
    ],
  },
  {
    id: 'divided',
    index: 10,
    era: 'kingdom',
    date: '997 – 607 B.C.E.',
    shortDate: '997 B.C.E.',
    title: 'Kings & Prophets of Divided Israel',
    subtitle: 'Ten-Tribe Israel, Two-Tribe Judah & Bold Prophets',
    modelType: 'divided',
    mapChapter: 'divided',
    focusYear: -746,
    scriptures: ['1 Kings 12:16–20', '2 Kings 17:21', 'Ezekiel 4:1–6'],
    summary:
      'After Solomon’s death in 997 B.C.E., Israel splits into the northern 10-tribe kingdom (19 kings down to 740 B.C.E.) and the southern Davidic kingdom of Judah (20 rulers down to 607 B.C.E.). Throughout these 390 years, Jehovah dispatches courageous prophets—Elijah, Elisha, Amos, Hosea, Isaiah, Micah, and Jeremiah—overlapping the kings’ reigns.',
    highlights: [
      'Northern Israel falls to Assyria in 740 B.C.E. after persistent golden-calf and Baal worship.',
      'Faithful Judean kings Asa, Jehoshaphat, Hezekiah, and Josiah champion pure worship.',
      'Open the Overlap Map to inspect every king and prophet who lived at the same time.',
    ],
    articles: [
      {
        title: 'Chart A6-A: Prophets and Kings of Judah and Israel (Part 1)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1001070206',
      },
      {
        title: 'Chart A6-B: Prophets and Kings of Judah and Israel (Part 2)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1001070215',
      },
      {
        title: 'Chronology — Insight on the Scriptures (it-1)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1200000970',
      },
    ],
  },
  {
    id: 'exile',
    index: 11,
    era: 'prophecy',
    date: '607 B.C.E.',
    shortDate: '607 B.C.E.',
    title: 'Jerusalem Destroyed & 70-Year Exile',
    subtitle: 'Babylon’s Conquest & Start of the “Seven Times”',
    modelType: 'exile',
    mapChapter: 'exile',
    focusYear: -607,
    scriptures: ['2 Kings 25:8–10, 25, 26', 'Jeremiah 25:11, 12', 'Luke 21:24'],
    summary:
      'After decades of unfaithfulness, Nebuchadnezzar’s Babylonian armies breach Jerusalem, burn Solomon’s temple, and dethrone Zedekiah in 607 B.C.E. By autumn, Judah lies completely desolate for the foretold 70 years—also marking the start of the “appointed times of the nations” (2,520 years).',
    highlights: [
      'Interrupts Davidic earthly kingship until “the one who has the legal right” comes (Ezek. 21:27).',
      'Fulfills Jeremiah’s prophecy of 70 years of complete desolation (607–537 B.C.E.).',
      'Jeremiah in Judah, Daniel in Babylon’s court, and Ezekiel among exiles served simultaneously.',
    ],
    articles: [
      {
        title: 'When Was Ancient Jerusalem Destroyed? — Part One (w11 10/1)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2011736',
      },
      {
        title: 'When Was Ancient Jerusalem Destroyed? — Part Two (w11 11/1)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2011810',
      },
    ],
  },
  {
    id: 'cyrus',
    index: 12,
    era: 'prophecy',
    date: '539–537 B.C.E.',
    shortDate: '539 B.C.E.',
    title: 'Fall of Babylon & Return of Exiles',
    subtitle: 'Pivotal Date of Bible Chronology — Cyrus’ Decree',
    modelType: 'cyrus',
    mapChapter: 'exile',
    focusYear: -537,
    scriptures: ['Isaiah 44:28–45:1', 'Daniel 5:30, 31', 'Ezra 1:1–4; 3:1'],
    summary:
      'On October 5/6, 539 B.C.E.—a firmly established pivotal date uniting secular and Bible chronology—Medo-Persian forces under Cyrus the Great divert the Euphrates and conquer Babylon overnight, just as Isaiah foretold two centuries earlier. Cyrus issues his decree freeing the Jews, who restore pure worship in Jerusalem by autumn 537 B.C.E.',
    highlights: [
      '539 B.C.E. serves as the chronological anchor for calculating dates back to Adam.',
      'Exact end of the 70-year desolation in Tishri (autumn) 537 B.C.E., witnessed by aged Daniel.',
      'Prophets Haggai and Zechariah (520–518 B.C.E.) stir the people to finish the rebuilt temple (515 B.C.E.).',
    ],
    articles: [
      {
        title: 'Cyrus — Insight on the Scriptures (it-1)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1200001102',
      },
      {
        title: 'Cyrus the Great — Awake! (g 5/13)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/102013166',
      },
    ],
  },
  {
    id: 'seventyWeeks',
    index: 13,
    era: 'prophecy',
    date: '455 B.C.E.',
    shortDate: '455 B.C.E.',
    title: 'Jerusalem Rebuilt & 70 Weeks Begin',
    subtitle: 'Daniel’s Exact Countdown to the Messiah',
    modelType: 'seventyWeeks',
    mapChapter: 'exile',
    focusYear: -455,
    scriptures: ['Nehemiah 2:1–8', 'Daniel 9:24–27', 'Malachi 3:1'],
    summary:
      'In the 20th year of Persian King Artaxerxes (455 B.C.E.), Nehemiah receives royal authorization to restore and rebuild Jerusalem’s walls. This “going forth of the word” launches Daniel’s prophecy of 69 weeks of years (483 years), pinpointing the exact year 29 C.E. for the appearance of “Messiah the Leader.”',
    highlights: [
      'Jerusalem’s walls are reconstructed in just 52 days alongside scribe Ezra.',
      '455 B.C.E. + 483 years (with no zero year) leads precisely to autumn 29 C.E.',
      'Soon after 443 B.C.E., Malachi completes the inspired Hebrew Scriptures.',
    ],
    articles: [
      {
        title: 'Seventy Weeks — Insight on the Scriptures (it-2 901)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1200003915',
      },
      {
        title: 'How Daniel’s Prophecy Foretells the Messiah’s Arrival (bh)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1102005151',
      },
    ],
  },
  {
    id: 'jesusMinistry',
    index: 14,
    era: 'christ',
    date: 'c. 2 B.C.E. – 29 C.E.',
    shortDate: '29 C.E.',
    title: 'Birth & Anointing of Jesus Christ',
    subtitle: 'Arrival of the Promised Messiah on Schedule',
    modelType: 'messiah',
    scriptures: ['Luke 2:1–14', 'Luke 3:1, 21, 22', 'Matthew 4:17'],
    summary:
      'Born in Bethlehem about October 2 B.C.E. in David’s royal line, Jesus grows up in Nazareth. Right on schedule in the autumn of 29 C.E.—at the close of Daniel’s 69th week—Jesus is baptized by John in the Jordan River, anointed with holy spirit, and begins proclaiming: “The Kingdom of the heavens has drawn near.”',
    highlights: [
      'Fulfills dozens of Hebrew Scripture prophecies concerning the Messiah.',
      '31 C.E.: Chooses the 12 apostles and delivers the Sermon on the Mount.',
      'Performs miracles of healing and resurrection, previewing Kingdom blessings.',
    ],
    articles: [
      {
        title: 'Jesus Christ — Main Events of Earthly Life (it-2 63–66)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1200002451',
      },
      {
        title: 'Measuring Events in the Stream of Time (si pp. 284–298)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1101990130',
      },
    ],
  },
  {
    id: 'ransom',
    index: 15,
    era: 'christ',
    date: 'Nisan 14–16, 33 C.E.',
    shortDate: '33 C.E.',
    title: 'Jesus’ Ransom Death & Resurrection',
    subtitle: 'Centerpiece of God’s Purpose & New Covenant',
    modelType: 'ransom',
    scriptures: ['Matthew 20:28', 'Matthew 27:50; 28:6', '1 Corinthians 15:20–22'],
    summary:
      'At the midpoint of the 70th prophetic week (spring 33 C.E.), Jesus institutes the Lord’s Evening Meal and lays down his perfect human life on Nisan 14 as a corresponding ransom for mankind. On the third day, Nisan 16, Jehovah resurrects him to immortal spirit life; 40 days later he ascends to heaven.',
    highlights: [
      'Causes Mosaic animal sacrifices to cease in validity (Dan. 9:27; Col. 2:14).',
      'Bruises the “heel” of the promised Offspring while guaranteeing Satan’s defeat.',
      'Opens the way for 144,000 corulers and everlasting life on a paradise earth.',
    ],
    articles: [
      {
        title: 'Jesus Christ — Main Events of Earthly Life (it-2 63–66)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1200002451',
      },
      {
        title: 'Jehovah Progressively Reveals His Purpose (kr chap. 3)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1102014242',
      },
    ],
  },
  {
    id: 'pentecost',
    index: 16,
    era: 'christ',
    date: '33–36 C.E.',
    shortDate: '33–36 C.E.',
    title: 'Pentecost & Christian Congregation',
    subtitle: 'Outpouring of Holy Spirit & Inclusion of the Nations',
    modelType: 'pentecost',
    scriptures: ['Acts 2:1–4, 41', 'Acts 10:34, 44–48', 'Colossians 1:23'],
    summary:
      'On Sivan 6 (Pentecost) 33 C.E., holy spirit is poured out upon 120 disciples in Jerusalem, inaugurating the Christian congregation and the new covenant. In 36 C.E.—at the close of Daniel’s 70th week—Cornelius becomes the first uncircumcised Gentile convert, and the good news expands across the Roman world via Paul’s missionary tours.',
    highlights: [
      'About 3,000 embrace Christianity on the day of Pentecost 33 C.E.',
      '36 C.E. concludes exclusive favor to natural Israel, opening spiritual Israel to all nations.',
      '47–61 C.E.: Apostle Paul’s missionary journeys establish congregations across Asia Minor and Europe.',
    ],
    articles: [
      {
        title: 'Filled With Holy Spirit — Bearing Thorough Witness (bt chap. 3)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1102009044',
      },
      {
        title: 'The Bible—What Is Its Message? Timeline (bm)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1102009479',
      },
    ],
  },
  {
    id: 'revelation',
    index: 17,
    era: 'christ',
    date: '70 C.E. & c. 96 C.E.',
    shortDate: '70–96 C.E.',
    title: 'Jerusalem’s Fall & Book of Revelation',
    subtitle: 'First-Century Prophetic Pattern & Completion of the Bible',
    modelType: 'revelation',
    scriptures: ['Matthew 24:15–22', 'Revelation 1:1, 9, 10', 'Revelation 22:20'],
    summary:
      'Heeding Jesus’ warning when Roman forces under Cestius Gallus withdraw in 66 C.E., Christians flee Judea before Titus destroys Jerusalem and its temple in 70 C.E. About 96 C.E., while exiled on Patmos, the aged apostle John records Revelation—unveiling Christ’s enthronement, the great tribulation, Armageddon, and the New World.',
    highlights: [
      '66–70 C.E. serves as a historical preview of the future worldwide great tribulation.',
      'c. 96–98 C.E.: John writes Revelation, his Gospel, and three letters, completing the 66-book Bible canon.',
      'Apostolic era closes around 100 C.E., followed by centuries of foretold apostasy before harvest time.',
    ],
    articles: [
      {
        title: 'Jerusalem Destroyed by the Romans (it-2)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1200003646',
      },
      {
        title: 'Revelation to John — Insight on the Scriptures (it-2)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1200003717',
      },
    ],
  },
  {
    id: 'kingdom1914',
    index: 18,
    era: 'lastdays',
    date: '1914 C.E.',
    shortDate: '1914 C.E.',
    title: 'God’s Kingdom Established in Heaven',
    subtitle: 'End of the “Seven Times” & Beginning of the Last Days',
    modelType: 'kingdom1914',
    scriptures: ['Daniel 4:16, 25', 'Luke 21:24', 'Revelation 11:15; 12:7–12'],
    summary:
      'Counting 2,520 years (“seven times”) from Jerusalem’s desolation in October 607 B.C.E. leads directly to autumn 1914 C.E. Jesus Christ is enthroned as heavenly King, Satan and his demons are hurled down to the earth’s vicinity, and the composite sign of the last days—global war, pestilence, and worldwide Kingdom preaching—begins.',
    highlights: [
      'Marks the end of the “appointed times of the nations” (Luke 21:24).',
      'War in heaven casts Satan down, bringing “woe for the earth” (Rev. 12:9, 12).',
      'Global preaching of the Kingdom good news reaches every nation (Matt. 24:14).',
    ],
    articles: [
      {
        title: '1914—A Significant Year in Bible Prophecy (bh pp. 215–218)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1102005159',
      },
      {
        title: 'The Last Days—When? (g 4/08)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/102008122',
      },
    ],
  },
  {
    id: 'tribulation',
    index: 19,
    era: 'lastdays',
    date: 'Near Future',
    shortDate: 'Tribulation',
    title: 'Great Tribulation & Attack of Gog',
    subtitle: '“Peace and Security,” Fall of Babylon the Great & Judgment',
    modelType: 'tribulation',
    scriptures: ['1 Thessalonians 5:2, 3', 'Revelation 17:16', 'Matthew 24:21, 29–31', 'Ezekiel 38:2, 15'],
    summary:
      'Triggered right after a notable cry of “Peace and security!”, the political powers (the scarlet-colored wild beast) suddenly destroy Babylon the Great—the world empire of false religion. Those days are cut short so true worship survives; celestial signs appear, Jesus judges sheep and goats, remaining anointed ones are gathered to heaven, and Gog of Magog launches an all-out assault on God’s people.',
    highlights: [
      'Precursor: Proclamation of “Peace and security!” and final sealing of the anointed remnant.',
      'Opening phase: Sudden devastation of false religious institutions worldwide.',
      'Lead-up to climax: Celestial phenomena, separation of sheep and goats, and Gog of Magog’s coalition attack.',
    ],
    articles: [
      {
        title: '“Tell Us, When Will These Things Be?” — Great Tribulation Chart (w13 7/15)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2013530',
      },
      {
        title: 'God’s Kingdom Removes Its Enemies — What the Near Future Holds (kr chap. 21)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1102014263',
      },
      {
        title: 'Who Is Gog of Magog Mentioned in Ezekiel? (w15 5/15 pp. 29–30)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2015364',
      },
    ],
  },
  {
    id: 'armageddon',
    index: 20,
    era: 'lastdays',
    date: 'Climax of the Great Tribulation',
    shortDate: 'Armageddon',
    title: 'War of Armageddon & Kingdom Victory',
    subtitle: 'Vindication of Jehovah’s Sovereignty & Millennial Reign',
    modelType: 'armageddon',
    scriptures: ['Revelation 16:14, 16', 'Revelation 19:11–16', 'Revelation 20:1–3; 21:3, 4'],
    summary:
      'In defense of his loyal servants against Gog’s coalition, Jehovah dispatches his Warrior-King Jesus Christ together with the 144,000 corulers and mighty angels in God’s decisive war of Har-Magedon (Armageddon). All wicked governments and opposers are permanently removed, a “great crowd” survives, Satan is abyssed for 1,000 years, and Christ’s Millennial Reign restores earth to paradise.',
    highlights: [
      'Fully sanctifies Jehovah’s name and vindicates his universal sovereignty.',
      'Satan and his demons are confined to the abyss for the Thousand Year Reign.',
      'Fulfills Genesis 3:15 and ushers in everlasting peace with no more death or pain (Rev. 21:4).',
    ],
    articles: [
      {
        title: 'Har–Magedon — Insight on the Scriptures (it-1)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1200001884',
      },
      {
        title: 'God’s Kingdom Removes Its Enemies (kr chap. 21 pp. 222–230)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1102014263',
      },
      {
        title: 'Charts Index — Watchtower Online Library (dx86-26)',
        url: MASTER_INDEX_URL,
      },
    ],
  },
];

export const REFERENCE_GROUPS = [
  {
    category: 'Master Chronology & Charts',
    items: [
      {
        title: 'Charts Index (dx86-26) — Source Reference Page',
        meta: 'Watch Tower Publications Index 1986–2026',
        url: MASTER_INDEX_URL,
      },
      {
        title: 'Chart A6-A: Prophets and Kings of Judah and Israel (Part 1)',
        meta: 'New World Translation Study Edition (997–777 B.C.E.)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1001070206',
      },
      {
        title: 'Chart A6-B: Prophets and Kings of Judah and Israel (Part 2)',
        meta: 'New World Translation Study Edition (777–607 B.C.E.)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1001070215',
      },
      {
        title: 'Judge — The 12 Judges & Saviors of Israel',
        meta: 'Insight on the Scriptures, Vol. 2 (it-2 p. 134)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1200002545',
      },
      {
        title: 'Life-Span — Lengths of Life of the Patriarchs',
        meta: 'Watchtower Online Library Chart (Adam to Abraham)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1200012683',
      },
      {
        title: 'Study Number 3 — Measuring Events in the Stream of Time',
        meta: '“All Scripture Is Inspired of God” (si pp. 284–298)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1101990130',
      },
      {
        title: 'Bible Timeline Overview',
        meta: 'The Bible—What Is Its Message? (bm pp. 4–30)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1102009479',
      },
      {
        title: 'Chronology',
        meta: 'Insight on the Scriptures, Vol. 1 (it-1)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1200000970',
      },
      {
        title: 'Jehovah Progressively Reveals His Purpose',
        meta: 'God’s Kingdom Rules! (kr chap. 3 pp. 32–38)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1102014242',
      },
    ],
  },
  {
    category: 'Creation, Flood & Patriarchs',
    items: [
      {
        title: 'Creation — Earthly Creative Works of Jehovah',
        meta: 'Insight on the Scriptures, Vol. 1 (it-1 527)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1200011040',
      },
      {
        title: 'Deluge (2370 B.C.E.)',
        meta: 'Insight on the Scriptures, Vol. 1 (it-1)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1200001150',
      },
      {
        title: 'Noah’s Log—Does It Have Meaning for Us?',
        meta: 'The Watchtower (w03 5/15)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2003361',
      },
      {
        title: 'Abraham (1943 B.C.E. Covenant)',
        meta: 'Insight on the Scriptures, Vol. 1 (it-1)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1200000060',
      },
    ],
  },
  {
    category: 'Exodus, Israel, Exile & Restoration',
    items: [
      {
        title: 'Exodus (1513 B.C.E.)',
        meta: 'Insight on the Scriptures, Vol. 1 (it-1)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1200001458',
      },
      {
        title: 'A Covenant for a Kingdom Made with David',
        meta: 'Davidic Covenant & Temple (1070–1027 B.C.E.)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1101974040',
      },
      {
        title: 'Temple — Solomon’s Temple',
        meta: 'Insight on the Scriptures, Vol. 2 (it-2)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1200004359',
      },
      {
        title: 'When Was Ancient Jerusalem Destroyed? (Parts 1 & 2)',
        meta: 'The Watchtower (w11 10/1 & 11/1)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2011736',
      },
      {
        title: 'Cyrus & the Fall of Babylon (539–537 B.C.E.)',
        meta: 'Insight on the Scriptures, Vol. 1 (it-1)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1200001102',
      },
      {
        title: 'Seventy Weeks (Daniel 9:24–27)',
        meta: 'Insight on the Scriptures, Vol. 2 (it-2 901)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1200003915',
      },
    ],
  },
  {
    category: 'Christ, Apostles, 1914 & Armageddon',
    items: [
      {
        title: 'Jesus Christ — Main Events of Earthly Life',
        meta: 'Insight on the Scriptures, Vol. 2 (it-2 pp. 63–66)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1200002451',
      },
      {
        title: 'Filled With Holy Spirit (Pentecost 33 C.E.)',
        meta: 'Bearing Thorough Witness (bt chap. 3)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1102009044',
      },
      {
        title: 'Jerusalem Destroyed by the Romans (70 C.E.)',
        meta: 'Insight on the Scriptures, Vol. 2 (it-2)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1200003646',
      },
      {
        title: 'Revelation to John (c. 96 C.E.)',
        meta: 'Insight on the Scriptures, Vol. 2 (it-2)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1200003717',
      },
      {
        title: '1914—A Significant Year in Bible Prophecy',
        meta: 'What Does the Bible Really Teach? (bh pp. 215–218)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1102005159',
      },
      {
        title: '“Tell Us, When Will These Things Be?”',
        meta: 'The Watchtower (w13 7/15 pp. 3–8)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2013530',
      },
      {
        title: 'God’s Kingdom Removes Its Enemies — Near Future Chart',
        meta: 'God’s Kingdom Rules! (kr chap. 21 pp. 222–230)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1102014263',
      },
      {
        title: 'Who Is Gog of Magog? (Eze 38 & Re 20)',
        meta: 'The Watchtower (w15 5/15 pp. 29–30)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2015364',
      },
      {
        title: 'Har–Magedon (Armageddon)',
        meta: 'Insight on the Scriptures, Vol. 1 (it-1)',
        url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1200001884',
      },
    ],
  },
];
