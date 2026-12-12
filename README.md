# Staff Training

Practice games, Stand or Sit, printable handouts, and cue and response cards for staff training. Same layout as PATHS Extended and Behavior Lessons, with its own lessons.

Live site: https://cap136.github.io/staff-training/

- `index.html`: the app (games, Adapt panel, worksheets, cards, warm-ups and closings, ways to respond)
- `data/unitNN.js`: one file of lessons per unit. Starter units:
  1. Behavior Basics: observable behavior, the ABCs (Lessons 1 to 2)
  2. Why Behavior Happens: the four functions, reinforcement (Lessons 3 to 4)
  3. Staying Calm in Hard Moments: de-escalation, following the plan (Lessons 5 to 6)
  Add a lesson by copying a `{n:..}` block. Lesson numbers keep counting up across units. To add a unit, make `data/unit04.js` and add `<script src="data/unit04.js"></script>` after unit03 in `index.html`.
- Unit looks: change a unit's look, colors or picture in `UT` in `index.html`.
- Slides, books and videos: `data/resources.js` (`DECKS`, `DECKNAME`, `SLIDE`, `RES`). Empty for now.
- Saved settings and pictures are kept separate from your other sites (they use their own `stt-` names in the browser).
- Lesson Planner buttons are off for now. `planner/staff-training.json` is ready if you hook it up later: `node tools/build-planner-feed.js . planner/staff-training.json`

Ways to respond and warm-up ideas adapted from the OTR Mini Poster and OTR Slide Template Menu (St. Croix River Education District, CC BY-NC-SA 4.0).
