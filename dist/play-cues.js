// Reviewed Modern Hebrew and English lines for the four hands-on activities.
const hebrew = [
  ['bridge-goal', 'כַּמָּה מִשְׁבָּצוֹת נְכַסֶּה?', 'kˈama miʃbetsˈot neχasˈe?'],
  ['movement-watch', 'הַבִּיטִי בַּחַיָּה וְהַקְשִׁיבִי לַמִּלָּה.', 'habˈiti baχajˈa vehakʃˈivi lamilˈa.'],
  ['detective-start', 'קִרְאִי אֶת הַמִּשְׁפָּט. מָה צָרִיךְ לְתַקֵּן בַּצִּיּוּר שֶׁל סְטִיץ׳?', 'kiʁʔˈi ʔet hamiʃpˈat. mˈa tsaʁˈiχ letakˈen batsijˈuʁ ʃel stˈitʃ?'],
  ['detective-move', 'נָזִיז אֶת הַחֵפֶץ לַמָּקוֹם הַמַּתְאִים.', 'nazˈiz ʔet haχˈefets lamakˈom hamatʔˈim.'],
  ['detective-color', 'אֵיזֶה צֶבַע כָּתוּב בַּמִּשְׁפָּט?', 'ʔˈejze tsˈeva katˈuv bamiʃpˈat?'],
  ['detective-object', 'מַה צָּרִיךְ לִהְיוֹת בַּצִּיּוּר?', 'mˈa tsaʁˈiχ lihjˈot batsijˈuʁ?'],
  ['bridge-build', 'בַּחֲרִי קֶרֶשׁ. נִבְנֶה גֶּשֶׁר לְרַאבֶּל.', 'baχʁˈi kˈeʁeʃ. nivnˈe ɡˈeʃeʁ leʁˈabel.'],
  ['bridge-more', 'נִשְׁאַר מָקוֹם. בַּחֲרִי עוֹד קֶרֶשׁ.', 'niʃʔˈaʁ makˈom. baχʁˈi ʔˈod kˈeʁeʃ.'],
  ['bridge-shorter', 'הַקֶּרֶשׁ אָרֹךְ מִדַּי. נְנַסֶּה קֶרֶשׁ קָצָר יוֹתֵר.', 'hakˈeʁeʃ aʁˈoχ midˈaj. nenasˈe kˈeʁeʃ katsˈaʁ jotˈeʁ.'],
  ['bridge-cross', 'הַגֶּשֶׁר מוּכָן! רַאבֶּל עוֹבֵר.', 'haɡˈeʃeʁ muχˈan! ʁˈabel ʔovˈeʁ.'],
  ['movement-listen', 'הַקְשִׁיבִי לַמִּלָּה בְּאַנְגְּלִית. בַּחֲרִי מָה הַחַיָּה עוֹשָׂה.', 'hakʃˈivi lamilˈa beʔanɡlˈit. baχʁˈi mˈa haχajˈa ʔosˈa.'],
  ['post-recipient', 'לְמִי נִשְׁלַח גְּלוּיָה?', 'lemˈi niʃlˈaχ ɡlujˈa?'],
  ['post-picture', 'בַּחֲרִי תְּמוּנָה לַגְּלוּיָה.', 'baχʁˈi tmunˈa laɡlujˈa.'],
  ['post-sticker', 'בַּחֲרִי קִשּׁוּט לַגְּלוּיָה.', 'baχʁˈi kiʃˈut laɡlujˈa.'],
  ['post-mode', 'אֵיךְ תִּרְצִי לִכְתֹּב?', 'ʔˈeχ tiʁtsˈi liχtˈov?'],
  ['post-write', 'כִּתְבִי אֶת הַמִּלָּה.', 'kitvˈi ʔet hamilˈa.'],
  ['post-send', 'הַדְבִּיקִי בּוּל וְשִׁלְחִי אֶת הַגְּלוּיָה.', 'hadbˈiki bˈul veʃilχˈi ʔet haɡlujˈa.'],
  ['post-arrived', 'הַגְּלוּיָה הִגִּיעָה!', 'haɡlujˈa hiɡˈiʔa!'],
];
export const PLAY_CUES = Object.fromEntries([
  ...hebrew.map(([id, text, speech]) => [id, {lang:'he-IL',text,speech}]),
  ...['jump','sleep','eat','swim'].map(text => ['movement-en-' + text, {lang:'en-US',text}]),
]);
