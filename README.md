# חבורת ההרפתקאות · Puppy Adventures

[Play Puppy Adventures](https://puppy-adventures.vercel.app/) · [Pre-3.0 version and guide](https://github.com/edanperetz2/puppy-adventures/tree/backup-before-simplification-v2.46.0)

## Learning in version 3.0

Home has four cards. Each subject opens a short menu. Familiar characters take turns helping inside each activity. Tap the character to play, or use **רמז** for learning help.

| Home | Activities |
| --- | --- |
| **עברית** | Read a pointed sentence and arrange a scene. Build a spoken word from letters. Match print and handwriting, then read handwritten words. |
| **אנגלית** | Listen for familiar animals and colors, pair uppercase and lowercase, read short words or enter a spoken number. |
| **חשבון** | Add, subtract within 20, count tens and ones or solve narrated stories including equal sharing. |
| **המדבקות שלי** | Tap an earned sticker to animate it. Pick favorites or choose a travel buddy. |

The pink button at the top shows the current sticker count. Tap it to open the album from any activity, or use **המדבקות שלי** on Home.

Letter practice alternates directions in both languages. Drag a tile to its partner or tap the tile and then its partner. Pairs can be made in any order and swapped before checking. English reading starts with *cat* and *dog*. In tens and ones, each rod is worth ten and each star is worth one. Enter the total on the keypad. The parent setting controls how high the numbers can go.

A round has six positions. Build the whole answer, edit freely and tap **בדיקה**. An unchanged guess cannot be checked twice. The second miss brings a hint. After the third, watch a demonstration and solve a new example in the same position. Finishing all six awards one sticker while there is space, including rounds completed with help. Leaving an activity starts a new round next time.

Spelling, listening and story questions wait for the essential recording. Tap **שוב** to hear it again. Reading starts silently and pronunciation is optional help. Missing audio can be retried. If a harder spelling recording is unavailable, **מילה אחרת** offers an installed starter word for assisted practice.

A skill advances in small steps after two sets of six at that level, with at least five independent first checks in each and an independent final answer. Only completed rounds contribute. Review questions from earlier steps do not advance a harder step. The current practice level is local to each device. Family rewards and learning history keep their existing sync formats.

In **להורים**, choose **בהדרגה עד 100** separately for **ספירה וחיבור עד** and **מספרים באנגלית עד**, then save. Existing limits stay in effect until changed.

## Save and play offline

Open **להורים** and pass the parent gate to see a breakdown of distinct learning items by subject, recent examples and a practice suggestion. Choose a suggestion to begin a new round. The chart counts each item once at its highest observed stage. Independent answers on different days appear in a separate segment when they are at least 20 hours apart. These counts describe play history and do not measure ability.

Open **להורים** to change sound, motion, vowel marks and practice ranges. Progress starts in the current browser, and the welcome says Ariel on every device. To share her album, create or open the existing **אלבום משפחתי** in the browser that already shows her stickers, then enter that same family code in the other browser or installed app. Paired devices share earned stickers and recorded progress. Legacy drafts stay in their original browser. Keep the family code and pairing link private. [Album security and server limits](SECURITY.md)

Open the game online once to install the offline game and starter sounds. Additional recordings cache as they play. For the complete voice library, use **להורים → משחק בלי אינטרנט → הורדת ההקלטות** on each device. The meter counts recordings saved on this device. If a transfer stops, check the connection and free space, then choose **המשך ההורדה** to fetch the missing recordings. The two buttons under **בדיקת קול** play a Hebrew or English example without changing the game’s sound setting.

### Back up and recover an album

In the browser that shows the earned stickers, open **להורים → שמירה וגיבוי → גיבוי ושחזור של האלבום → שמירת קובץ גיבוי**. Check the sticker count in the download name and keep the JSON file private. The panel shows the game version and, when available, the last family confirmation.

The parent panel offers a sync check if a linked album has no known confirmation or its last confirmation is at least three days old. A backup reminder appears with the first stickers on this device, after 14 days, or after 10 more stickers. Check that the file really arrived before selecting **בדקתי שהקובץ נשמר**. That records only a date and count in this browser. Canceling a download leaves the reminder active.

If a save warning appears, leave the game open. Download a copy, free up space without clearing the game's site data, then tap **לנסות לשמור שוב**. Offline play can still save locally. A pending family update will retry when the connection returns.

For another device, use the existing family code first. An unpaired browser can also load a backup with **בחירת קובץ לשחזור**. Compare the date and both sticker counts, then confirm. The game refuses a damaged file or one that would remove existing progress. Recovery does not require a reset. After restoring, joining an existing family requires it to already contain the saved totals. Only progress earned since the backup is added.

The file contains stickers, summary counters and recent round IDs for preventing duplicate awards. Individual learning records, park layouts, drawings, audio, settings and unfinished rounds stay outside the file.

## Develop and deploy

When Ariel reports a problem in one activity, use her example to reproduce it. Trace the shared behavior, check the other games that use it, and verify the fix in both the reported activity and another affected path.

Ava’s Hebrew and English recordings play with a short silent lead-in, including on replay. During a build, the game checks eligible recordings for a quiet opening consonant followed by a much louder vowel. It raises the consonant only when decoding confirms that the vowel stays at its original level. The offline library stores the reviewed masters. The service worker applies the same adjustments as online playback. Supplementary spoken sentences, stories and English prompts live in `dist/assets/lessons/`. The matching scripts and audio checksums are in `scripts/lesson-recordings.json`.

New English recordings default to English-only Ava. The generator keeps approved takes and applies the voice and pace choices in `scripts/english-voice-settings.json`, including multilingual Ava for “coat,” “wheel,” and “I see one boat.” The Hebrew generator uses the reviewed phonetic spelling and take for each recording.

Use Node.js 20 or newer.

```sh
npm ci
npm run dev
```

The development server uses `dist/` as source. Set `PORT` to override 4173. Regenerate the checked-in offline inventories after changing the assets. If testing offline from the development server, update the shell version in `dist/sw.js` when changing the startup assets.

The active route map is in `dist/lesson-routes.js`. Older bookmarks open the nearest activity, subject, album or Home. Do not put a family invitation or a downloaded backup in a test fixture. Use disposable profiles for upgrade and rollback tests.

For an app rollback, switch delivery to the previous known deployment. The source checkpoint is `backup-before-simplification-v2.46.0`. It contains no family backup. Keep the paired browser, site data and pending updates. Confirm both the existing collection and any later awards after reopening. Avoid resets, unpairing and restoring an older copy over a newer album.

```sh
npm run prepare-offline
npm run check
npm test
npm run build
npm run preview
```

Vercel uses `vercel.json` to build the content-hashed game and offline worker in `site/`. The game runs in the browser; Supabase handles family sync when a code is paired. The browser uses only a publishable key, and credentials stay out of the repository. [Earlier releases and developer notes](https://github.com/edanperetz2/puppy-adventures/blob/da704b2b9dc33f1004b4dfb53b3392f3ade1faf7/README.md)
