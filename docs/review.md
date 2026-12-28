# Puppy Adventures review · 2.46.0

The original curriculum survey below covers 2.8.0. The release table and review walks track later work.

## Curriculum and play

| Area | What the review covered |
| --- | --- |
| Hebrew reading | All ten stages and mixed review, including picture choices and acting out a sentence. Inventory and test checks cover 1,477 targets, including 666 short sentences, as well as their picture facts, distractors and narration IDs. |
| Hebrew words and stories | All four Word Workshop stages and all eight playable stories. The workshop has 64 words. Browser rounds included building a word, filling a missing letter and moving an object in a scene. |
| English | Single-word listening, the classic vocabulary game, two-word combinations, initial sounds and blending. The first screen now groups these in teaching order. |
| Letters | Hebrew and English recognition, all four writing forms, and the tracing, copying, memory and paper activities. Automated checks cover the 26 English letters, 22 Hebrew letters and five Hebrew final forms. |
| Numbers | Counting, adding, taking away and tens/ones. Checked the number-writing and hidden-answer dictation flows and all six fruit-cutting challenges. Both writing paths cover 0–100. |
| Clocks | All ten lesson entries, the 60-minute model, changes of one minute on the free clock, and full rounds at each of the four quiz levels. Automated checks cover hand angles, exact minutes, guided practice and saved lessons. |
| Science | All six steps in each of the four simulations, including predictions and observed results. The pepper activity compares a water drop with a drop of soap. [American Chemical Society explanation of surface tension](https://www.acs.org/middleschoolchemistry/lessonplans/chapter5/lesson2.html) |
| Characters and Pikachu | Both character collections, their six levels and all directions of name matching. Image checks use the credited source files. Played Pikachu matching and the hop interaction. |
| Album and park | Earned stickers and reopened a park decoration in a browser fixture that began with 26 stickers. Family pairing, older clients, retries and the album limit are covered by automated tests. Production family data was outside the test fixture. |

New scored rounds use six steps. The compatibility tests also cover saved ten-step rounds. Automated checks verify answer shuffling, distinct questions, and valid saved choices. The browser runs exercise representative content within the paths above. The release has 176 passing automated tests. The asset check verifies the scripts and hashes of 2,627 narrated MP3s. The existing phonetic diagnostics give a listening shortlist, including short Hebrew letter names and the nine-minute clip. The review covered supported layouts with browser emulation. Listening to the flagged clips and testing physical iPad and Android devices are still open.

## First release

- Replaced the old bilingual guide with a current overview that includes Science Lab, Pikachu and the number-writing activities. Clarified which activities earn stickers and when the alphabet games introduce reading.
- Fixed placement targets in Little Stories with reduced motion. Closing settings now preserves an open clock, writing pad or Pikachu session. Enlarged the text used for instructions and progress.
- Replaced continuous home motion and screen-wide confetti with brief feedback around the selected answer or earned sticker. Science and story motion ends with the outcome visible. The app respects both the browser’s reduced-motion preference and the in-game motion setting. [Web.dev animation guidance](https://web.dev/articles/animations-guide)
- Bundled startup JavaScript and CSS, compressed the local fonts, and made the complete audio pack an explicit offline download. New recordings cache on demand. An older installed copy can reuse the recordings it already has when their bytes still match. [Web.dev service worker caching guidance](https://web.dev/articles/service-worker-caching-and-http-caching)

| Cold start in Chrome | Previous release | 2.8.0 |
| --- | ---: | ---: |
| Median time until the home heading rendered | 3.1 s | 1.7 s |
| Median Largest Contentful Paint | 3.6 s | 2.2 s |
| Startup JavaScript and stylesheet requests | 87 JS and 20 CSS | 1 JS and 1 CSS |
| Transfer through first offline setup | 61 MB | About 3.6 MB |
| Recordings fetched on first visit | 2,628 | 11 |

Timing compares three fresh visits per version on the same 390-pixel phone emulation with 80 ms latency, 360 KB/s throughput and CPU throttled 4×. Transfer through offline setup was measured separately with registration enabled. The test also downloaded the entire library on request and upgraded an installed copy, then played recordings offline and reopened the existing 26-sticker fixture.

## Current improvement plan

| Phase | Focus | Review point |
| --- | --- | --- |
| 1 · Album safety | Keep earned stickers through upgrades, retries and rollback. Provide a parent backup and restore flow. | 2.28.0 on main |
| 2 · Continue and feedback | Resume active lessons, make writing and controls easier to reach, and show more precise learning feedback. | 2.29.0 on main |
| 3 · Interactive stickers | Turn a tap on any earned sticker into a large, illustrated play space. Let Ariel move it, gather three objects, celebrate and play again. | 2.30.0 confirmed live in the app |
| 4 · Game guide | Browse topics, find a game in Hebrew or English, hear a sample and start it directly. Show which games earn stickers. | 2.31.0 deployed from main |
| 5 · Story and shadows | Carry a personal stamp through a story. Explore how a moving puppet changes the size of its shadow. | 2.32.0 deployed from main |
| 6 · Personalized learning | Keep Continue first and offer Luli’s suggested practice, review and next steps in English, Hebrew and math. | Included in 2.34.0 on main |
| 7 · Living stories | Carry earlier choices into the other ten stories. | 2.34.0 deployed from main |
| 8 · Interactive laboratories | Add free play to five experiments, three boat activities and two puppet shows. Save scenery in the studio. | 2.35.0 deployed from main |
| 9 · Ariel’s world | Explore surprises in twelve decorations, build on the original grid and open playable postcards at sticker milestones. | 2.36.0 in combined preview |
| 10 · Parent dashboard | Compare distinct items by subject, inspect recent examples and open suggested practice from the parent dashboard. | 2.37.0 in combined preview |
| 11 · Performance and reliability | Load smaller artwork on phones, resume verified audio downloads, replay speech and preserve activity links during keyboard navigation. | 2.38.0 in combined preview |
| 12 · Sticker shelf | Save favorites, browse by theme and keep the original sticker numbers. | Batch A |
| 13 · Travel buddy | Choose an earned sticker to come along and encourage the player. | Batch A |
| 14 · New adventures | Build a doghouse with Bob’s crew and a bridge with Neta. Find the picnic basket. | Batch A |
| 15 · Animal station | Listen for one animal in English, then two passengers in order. | Batch B |
| 16 · Carriage lights | Switch stars on or off and check the sum against the target. | Batch B |
| 17 · Hebrew signs | Build words from tiles, first with a model and then with a picture and recording. | Batch B |
| 18 · Saved rounds | Share final-step checks and preserve concurrent draft edits. | Batch C · 2.46.0 |
| 19 · Backpack | Open a specific unfinished game and see its step count. | Batch C · 2.46.0 |
| 20 · Discovery and reading | Preview a recommendation, draw surprises and try reading after listening. | Batch C · 2.46.0 |
| 21 · Startup | Load static vocabulary pictures separately and cache them for offline play. | Batch D · 2.46.0 |
| 22 · Count together | Add, take away or count bundles with reversible steps. | Batch D · 2.46.0 |
| 23 · Sticker Studio | Arrange earned stickers, choose a scene and put on a show. | Batch D · 2.46.0 |

### Reviewing 2.46.0

Use a separate sample profile for exercises that earn stickers. Check both themes on a narrow phone and a tablet. Try muted sound, reduced motion and both Hebrew spelling settings.

1. Pack one star in the delivery, leave, then start building a wall. Reload. **התיק שלי** should show both games and their steps. Reopen the older game. The packed star should still be selected. Try the speaker on a row.
2. Try the speaker beside Play, then open **הפתעה**, choose stories and draw again. Each subject has its own shuffled list. A preview alone leaves learning history unchanged.
3. Complete `#play/english-listening`. Tap the reading invitation and check that the pictures match the first two supported words in the listening round. A previously saved reading round takes precedence.
4. Open `#play/numbers-left` and try **נספור ביחד**. Give one apple to Luli, reverse the move and finish the demonstration. Return to the question and choose a number. Check counting, addition and tens too. The board gives help and never submits an answer.
5. Visit `#play/sticker-studio`. Tap a sticker, then the stage. Try moving it by touch or with the arrow keys. Change size and angle, remove a sticker and undo. Switch scenery, play the show and reload. The scene is local to this child and device. Nothing in the studio grants, removes or uploads a reward. An empty album can play with Luli.
6. After the offline cache is ready, repeat the checks without a network. The two production SVG sheets contain 314 pictures. Editable and home illustrations remain inline. The production startup script went from 1,778,502 bytes in 2.45.0 to 1,298,189 bytes in 2.46.0, before compression. The offline cache still includes the complete picture set.

### Super Wings in 2.45.0

Open **מטוסי על** on Home or My Journey, search for Jett or Dizzy in the guide, or follow `#play/flight`. Tap the aircraft to visit the crew. Choose any flyer and tap the large picture to replay the trick. Close the crew and check that the same question is waiting.

On the first trip, choose the rabbit and pack three stars. Try adding an extra star and removing it before checking. Fill the missing **ס** in **מסוק**. Pick the mountain, reload, choose Continue and visit the island. Choose the blue parachute and any stamp. Look for that stamp when the parcel lands. After finishing, tap Jett and Dizzy separately or replay with **עוד נחיתה**. A test album starting at 173 should still have the same first 173 stickers and one new sticker after every replay.

The game keeps the unfinished flight on this device. Only the five learning steps contribute to the parent report. Test both themes, reduced motion, muted sound and an offline reload after installation.

### Reviewing both batches in 2.44.0

Use a separate test profile. No pairing is needed. On the sticker shelf choose an earned sticker, tap **לאהובות** and **לקחת איתי**, and look for its original number and its picture in the header. These preferences and unfinished games stay on this device.

| Activity link | What to try |
| --- | --- |
| `#play/bob` | Tap Bob for a clue and tap the machine for a visit with all six vehicles. Listen to their colors and return to the same question. Finish the doghouse and choose a decoration. |
| `#play/neta` | Lay the planks, leave halfway through and resume. Fasten the bolts in order and watch the rabbit cross. |
| `#play/basket` | Follow the clues, complete the pattern on the lock and pick something to share. |
| `#play/train-animals` | On the fourth question, seat one passenger, leave and tap the large train picture on Home. The second seat should still be empty. |
| `#play/train-lights` | Toggle a star twice. Compare the two groups of stars with the equation. An incorrect check gives a hint. New rounds use totals up to five with the parent limit of five, and up to ten otherwise. |
| `#play/train-signs` | Build from right to left. The first two words have a model and count as practice. For later words, the hint reveals the word and speaks the next letter. Each tile can be used once, including words with repeated letters. |

Each stop has six steps. Reopening a completed ticket or tapping **עוד נסיעה** keeps the album unchanged. On a test album with 173 stickers, finishing each of the six adventures once should leave the original 173 in order followed by six new stickers. Open the app offline after the first installation to check the starter recordings. Try both themes and switch off vowel marks, sound and motion.

### Reviewing the park, parent dashboard and offline play

Use a separate sample album with 173 stickers. Keep family sync disabled during these checks.

1. Open `#play/park`. Tap the tree or a question mark, then the speaker to hear the last discovery again. Find all three items under the rocket. A tick marks each completed set during this visit. The first three decorations are available with an empty album.
2. Choose **בונות**. Place a flower, replace it and undo the change. Reload and check that the flower remains. In **גלויות**, look for the 150-sticker postcard and a count of 173 toward 175. Tap its sticker, play and return. The album should still have exactly the same stickers.
3. Open **להורים** with a sample learning history. Filter by subject, expand recent examples and open a practice suggestion. The chart counts distinct items. Independent recall across days requires two different dates and a gap of at least 20 hours. Without history the panel explains when results will appear.
4. Open **בלי אינטרנט**. Try both audio samples with the game muted, then close the panel and check that the game stays muted. Start the full download only when you want all recordings on that device. Interrupt it, reopen the panel and choose **המשך ההורדה** after reconnecting. A completed pack should show all 4,326 recordings after an offline reload.
5. Tab to **דילוג למשחק** and press Enter on an activity link. Focus should move to the game and the URL should keep its `#play/…` fragment. Back should return to the guide in one step.

The combined build was exercised in Chromium using emulated touch screens at 320, 390 and 768 CSS pixels. In three cold runs per release at 390 × 844, with 4× CPU throttling, 80 ms latency, 360,000 bytes/s down and no service worker, median Largest Contentful Paint fell from 6.02 s in 2.35.0 to 3.65 s. Initial resource transfer fell from about 1,895 to 1,337 KB. These results cover the local release builds. Actual Safari timings can vary.

A separate upgrade test installed 2.35.0, moved to 2.38.0, rolled back to 2.35.0 and upgraded again. It checked the exact 173 sample sticker IDs, the park layout, the simulated pairing and two different unfinished rounds offline. Finishing the saved counting round brought the album to 174 stickers and both themes retained them after reload.

### Reviewing interactive laboratories

Use the isolated test album. Open **ניסיון**, select a guided science, boat or theatre activity, and answer one question. Choose **משחק חופשי**, try the controls, then choose **חזרה למשחק**. The result and **ממשיכות** button should still be there. Finish all six steps and try free play again from the finish screen. Check that all the original sticker IDs are unchanged.

| Activity links | What to try |
| --- | --- |
| `#play/trial-floating` | Tap or drag five items into the tank. Three float and two sink. Tap an object in the tank to remove it. |
| `#play/trial-liquids`, `#play/trial-pepper` | Stir with soap in one glass and then neither. Compare water and soap drops near the edge of the pepper dish. |
| `#play/trial-melting`, `#play/trial-shadow` | Drag time back and forth. Compare the same puppet near the lamp and near the screen, then turn the lamp off. Try the end buttons without dragging. |
| `#play/trial-boat-shape`, `#play/trial-boat-load`, `#play/trial-boat-delivery` | Launch the clay ball and reshape it. Flood a narrow boat with three packages, lift it and remove one. Deliver three, six and two packages with different boats. |
| `#play/trial-visit`, `#play/trial-concert` | Pass the ball three times. Swap guests, arrange up to six sounds, undo one, play the score and stop midway. Check with sound off and motion reduced. |
| `#play/trial-studio` | Save a garden show and a night show. Reload, open each and replay it. Older shows still use the theatre curtains. |

Free play keeps its state in memory until exit. Guided rounds and the studio keep their existing per-browser keys. A saved show can include an optional garden or night background. The album, family sync and sticker rules are unchanged.

### Reviewing living stories

Use a test album and open **סיפור שמשחקים**. Answer the opening question and try two pictures. The last selection stays on the bookmark after leaving and resuming on the same browser. Complete the last question, play the ending twice using **שוב**, then choose **למדבקה שלי**. Only finishing the round earns a sticker, while the album has space. You can skip the picture tray or the ending.

| Story link | What the first choice changes |
| --- | --- |
| `#play/story-picnic` | Share your fruit with the three puppies. |
| `#play/story-lost-ball` | Find the ball with your symbol. |
| `#play/story-garden` | Water three sprouts to grow the flowers you chose. |
| `#play/story-shared-book` | Turn the pages to follow your animal to the bridge. |
| `#play/story-toy-workshop` | Fill a shelf with three matching toys. |
| `#play/story-fruit-stand` | Pack your fruit and an orange for Luli. |
| `#play/story-after-rain` | Clear the sky and fly a kite with your drawing. |
| `#play/story-little-party` | Pop the balloons to reveal your decorations. |
| `#play/story-garden-concert` | Play the instruments from this route in order, then your encore. |
| `#play/story-treasure-map` | Look for the chosen landmark and open the box. |

Only the picture ID (`storyChoice`) goes into the existing local draft. Older versions can discard the picture when saving. Skipping a choice or resuming an older draft gives a stable default picture. Reopening a solved last page starts the free activity again. The story questions, hints, recorded sentences and sticker rules stay the same. Check a ten-page draft, sound off, reduced motion, unpointed Hebrew and keyboard input.

### Reviewing Luli’s picks

The game chooses up to one activity per subject from existing learning records. No suggestion is saved or sent to another service. A started game keeps its ID, questions, options and hints. The newest played draft stays first on Home. The other cards can reopen earlier drafts. The game map stays available, and choosing a card never changes how a sticker is earned.

- **Practise together.** For each activity, take up to six recent items from the past week. Prioritize practice if at least two items and at least half of that set have support recorded without independent success. This is an invitation to practise, never a rating. Seeing a new question or hearing a preview alone does not qualify it.
- **Try a next step.** Four different recent independent counts can suggest a first addition round up to five. Hebrew reading follows the existing progression after a completed round. A two-word English suggestion needs independent recall of both the color and the object on two dates at least 20 hours apart.
- **Revisit.** Independent recall becomes due after 1, 2, 4, 7 or 14 days as successful practice days accumulate. A pick can reserve up to two English words, one Hebrew reading target or a number case in its normal difficulty range. Little Stories keeps its own sequence. Other choices rotate by recency.

For a repeatable check, use a separate album with supported answers for cat and dog, several independent counts today and an independent reading of דג three days ago. Open **עוד רעיונות** and listen. Check that the album and learning history stay unchanged. Start English, answer cat, leave on dog, reopen and continue. Finish the six steps and verify one sticker. The suggested addition round should stay within five while the parent limit remains unchanged. Test a saved game and cached speech offline, both themes, larger text, keyboard controls and vowel marks off.

### Reviewing the picture and shadow experiment

Use a test album. In **ציור לסבתא** (`#play/story-grandma-letter`), choose the pencil. Pick a stamp, change it, then leave and resume the story. The picture should show the latest stamp and only the details from the pages played. One route draws the sun, clouds and a butterfly. The other draws a heart and flowers. Tap the envelope twice, answer the last question and check that Grandma’s star appears. Finishing the story earns one sticker while space remains. Reopening the envelope earns none.

The optional `letterStamp` stays on the existing story draft in this browser. Older versions can discard the stamp if they resave the draft. The page, round ID, answers and album do not depend on it.

In **גדול וקטן באור ובצל** (`#play/trial-shadow`), turn on the lamp. Move the duck towards the lamp and then towards the screen. After step three, tap the two pictures or drag the handle below the puppet. The screen and lamp stay fixed. Try the same comparison with the cat or rabbit after the final answer. Check the spoken explanation and both sizes with reduced motion. Reopening returns to the saved answer. The trial uses its own six steps and earns no stickers.

### Reviewing the guide

Open **מדריך** from Home. Search for **treasure** in either language. With **Earn a sticker** selected, the result is Tofi’s treasure map. With **Free play** selected, it is the sticker album. Search for **סיפורים קטנים** with or without vowel marks. Try a speaker, launch a game and use the browser’s Back button to return to the results. Try closing the guide in the middle of a round and switching to another game after a hint.

The game list in `dist/activity-catalog.js` uses stable IDs for public links, shared titles, teaching goals, routes, optional Hebrew recordings and reward information. An ID represents a playable activity or entry point, so settings such as the character collection stay in that activity. Unavailable chapters and the optional delivery bonus stay outside public links. A guide visit stores no new album or learning fields. Search text stays in memory. Only a completed scored round can earn a sticker.

## Design notes behind batches C and D

These three recommendations guided the breakdown above. The release separates the large picture banks while keeping lesson text and saved-question validation available at startup.

1. **Share the round lifecycle, then split by subject.** The main entry currently owns routing, rendering, settings, draft management and reward decisions. Scored games need one contract for starting, checkpointing, resuming and awarding exactly once. Clock lessons and open-ended play can keep their own completion rules. Keep the existing save keys and identifiers while moving one game at a time, beginning with a scored path. Test old rounds, reload, a second tab, and delayed sync before migrating the next path.
2. **Review the child’s next step.** On the home screen, check whether a child can resume, hear a suggestion and find another activity independently. Watch for suggestions that repeat too often. Continue offering optional English reading after listening. [What Works Clearinghouse guide to early math progression](https://ies.ed.gov/ncee/WWC/PracticeGuide/18)
3. **Load each subject when chosen and sharpen its feedback.** Once catalog and save contracts are in place, split the larger story and reading banks behind their activity entry points. Measure first screen and first round separately. Use an animation to explain a change, such as a hand moving one tick or soap moving the pepper. Give movable objects large targets and a tap-select/tap-place option. [W3C guidance on alternatives to dragging](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements)
