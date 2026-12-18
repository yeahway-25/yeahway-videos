# DRAFT (not published): "Why Did He Paint His Dog Like A Tiger? 🐯" (F2 STRANGE ACT, true story)

Built by the Dec 17 EVENING run. Tall Tale 3D. NEW in proj/src/tigerset.js:
`Card` = generic camera-facing 2D cut-out (draw fn + blob shadow) for animals; `dogDraw` (sit/walk/roar poses, stripes 0..1,
`half` = half-painted split, fur/furD colours, tongue, wag, sweat, blush), `monkeyDraw` (sit/run, grin/chew/scream/bored/shock,
holds lunch/hat/banana/cherry, hatOn), `plushDraw` (stuffed tiger, `fade` 0..1 sun-bleached), `strawHat`, `rays`, `palm` (areca),
`coffeeRow` (bushes with red cherries). Sets: `farm(E)` terraced coffee hill + palms + farmhouse + HAIR DYE bucket + bench/lunch,
`toss/fall/dust/shakePalm`; `village(E)` lane with colourful houses. toon.js has the wide 896x1152 canvas. mix.py: squish, rustle, shriek, roar cues.
Render: tools/render.sh (2 parallel halves) ≈ 7-8 min per 42 s pass at res 0.75. proj/draft-v5.mp4 = last render (42.3 s, 34 cuts, gate a/b pass).

Story (true; The Week/ANI 3 Dec 2019 + Fox News/ANI): Karnataka coffee/areca farmer, monkeys raid in winter, a tiger scarecrow/stuffed
tigers worked until the colour faded, so he painted his dog Bulbul with hair dye stripes (lasts over a month), walks him to the fields
morning and evening, monkeys run, the village copied.

## Fresh-agent reviews (frame-0 / visual / surprise / narration / share)
- v2: 4 / 6 / 6 / 7 / 5
- v3: 6 / 7 / 7 / 8 / 6
- v5: 6 / 7 / 6 / 8 / 6  -> below the gate (frame-0 >= 8, others >= 7). Slot skipped (afternoon slot was published).

## Why it failed / open fixes
1. SURPRISE 6: the title says "tiger", so "monkeys fear tigers" is guessable; the reveal answers the title instead of escalating.
   This premise is a cute news item, not a "no way" reason. Probably retire it; reuse the animal/Card kit only.
2. FRAME 0 (4-6): a dog in cartoon form with orange fur reads as a tiger cub. If reused: cream/white dog, clearly half painted, caption off the face.
3. 1.0-2.0 s: two near-identical close-ups; needs a push-in or a stripe landing.
4. Every farm shot uses the same bush backdrop: vary sets (house porch, road, market).
