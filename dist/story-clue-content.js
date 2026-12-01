const clues = [
  ['direct', 'בחרי איפה לשים את החפץ. אפשר לשנות שוב.', 'בַּחֲרִי אֵיפֹה לָשִׂים אֶת הַחֵפֶץ. אֶפְשָׁר לְשַׁנּוֹת שׁוּב.', 'baχʁˈi ʔˈejfo lasˈim ʔet haχˈefets. ʔefʃˈaʁ leʃanˈot ʃˈuv.'],
  ['letters', 'איזו אות שונה?', 'אֵיזוֹ אוֹת שׁוֹנָה?', 'ʔˈejzo ʔˈot ʃonˈa?'],
  ['look-color', 'איזה צבע רואים בתמונה?', 'אֵיזֶה צֶבַע רוֹאִים בַּתְּמוּנָה?', 'ʔˈejze tsˈeva ʁoʔˈim batmunˈa?'],
  ['look-count', 'כמה יש בתמונה?', 'כַּמָּה יֵשׁ בַּתְּמוּנָה?', 'kˈama jˈeʃ batmunˈa?'],
  ['look-action', 'מה קורה בתמונה?', 'מָה קוֹרֶה בַּתְּמוּנָה?', 'mˈa koʁˈe batmunˈa?'],
  ['place', 'איפה זה נמצא?', 'אֵיפֹה זֶה נִמְצָא?', 'ʔˈejfo zˈe nimtsˈa?'],
  ['color', 'איזה צבע כתוב?', 'אֵיזֶה צֶבַע כָּתוּב?', 'ʔˈejze tsˈeva katˈuv?'],
  ['count', 'קראי שוב את המספר.', 'קִרְאִי שׁוּב אֶת הַמִּסְפָּר.', 'kiʁʔˈi ʃˈuv ʔˈet hamispˈaʁ.'],
  ['action', 'מה קורה במשפט?', 'מָה קוֹרֶה בַּמִּשְׁפָּט?', 'mˈa koʁˈe bamiʃpˈat?'],
  ['detail', 'שימי לב לחלק המודגש.', 'שִׂימִי לֵב לַחֵלֶק הַמֻּדְגָּשׁ.', 'sˈimi lˈev laχˈelek hamudɡˈaʃ.'],
];

export const STORY_CLUE_CLIPS = Object.fromEntries(clues.map(([name, plain, text, speech]) => [
  `story-clue-${name}`, { lang: 'he-IL', plain, text, speech },
]));
