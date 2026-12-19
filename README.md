# DRAFT (not published): "The Real Reason Snow Globes Exist ❄️" (F1 TRUE FACT, Jay host)

Built by the Dec 18 AFTERNOON run. Tall Tale 3D. Copy `proj/` to `~/faceless-shorts/globe` (tools/*.sh cd there).
NEW in proj/src/globeset.js: `globe({R, base, trim, N, inside: 'church'|'q'|null, pile, bare})` = 3D snow globe (glass + blue water +
instanced snow; `.snow(t, stir)`), `church(s)`; sets `oproom(E)` 1900 operating room (mint tiles, table, globe LAMP with bulb/beam/flecks
`light(t, k, withGlobe, flecks, stir)`, tool bench, tin, stool, blue hero backdrop `bg`), `market(E)` Vienna Christmas market (stripy stalls
with bulbs, SHOES cobbler stall with water ball + candle + focused beam, SNOW GLOBES stall with shelves, `toss(t)`), `home(E)` Jay's living
room (tree, couch, shelf wall of 32 globes, SECRET SNOW jar with padlock, big globe + `?` globe).
Lying patient: Toon `mesh.rotation.z = PI/2`, group at (0.8, 1.2, -0.4), blob hidden (keep the cut-out IN FRONT of the table edge).
Render: tools/render.sh (2 parallel halves) ≈ 7 min per 45 s pass at res 0.75. proj/draft-v7.mp4 = last render (43.3 s, 36 cuts, gate a/b pass).

Facts (Smithsonian Dec 2024 + Wikipedia 'Snow globe'): Vienna 1900, Erwin Perzy (surgical-instrument maker) tried to amplify light for
operating rooms with a water-filled glass globe (shoemaker's trick) near an Edison bulb, added reflective flakes that fell like snow;
put a tiny Mariazell basilica inside; applied for a patent 'glass ball with snow effect'; family still makes ~300,000/yr; snow recipe secret.
Earlier snowy paperweights existed (Paris 1878) -> never say 'first'.

## Fresh-agent reviews (frame-0 / visual / surprise / narration / share)
- v1: 5 / 7 / 7 / 8 / 6
- v2: 6.5 / 7.5 / 6.5 / 7.5 / 6.5
- v3: 6 / 7 / 7 / 8 / 6  -> below the gate (frame-0 >= 8 / all >= 7). Slot skipped.

## Open fixes (all cheap; ~1 render pass + 1 review)
1. TITLE: retitle "Snow Globes Started as a Surgery Lamp ❄️" is NOT in the F1 'The Real Reason ___' pattern; use
   "The Real Reason Snow Globes Have Snow ❄️" or keep the title but never imply they didn't exist before.
2. 'WIEN' labels read as nonsense to English viewers -> change the base label to 'VIENNA' (globeset.js `glab` canvas).
3. FRAME 0 (6): too busy; the red base reads as a pet bowl and the patient is small. Re-frame TIGHT: whole glowing globe sharp in frame
   (top not cropped), surgeon squinting up, patient below, tag 'SURGERY LAMP?!'. Consider hiding the base for the lamp (`bare: true`) and
   making the water glow brighter so it reads as a light.
4. Line 'The surgeon? "It's snowing on my patient."' is an invented gag and physically wrong (flakes are sealed inside); replace with
   'The surgeon? "Cute. Still dark."' (keeps the joke, matches 'it didn't work'). In F23/F24 turn the beam flecks off.
5. 'Nineteen hundred:' sounds stiff -> 'It's nineteen hundred, and surgeons need more light...'. Keep CAPS words <= 5.
6. Hook frames 3-4 (F02 reverse angle) crop the surgeon/patient: pull the camera back ~0.4 m.

## Dec 18 EVENING run (2 more fix rounds) - still below the gate
Applied: VIENNA label, new frame 0 (upright globe-lamp lowered 0.4 m, camera high + tight, big centred 'THIS WAS A / SURGERY LAMP?!' tag held through 'lamp'),
flecks off everywhere, F02 pulled back, F03 = surgeon close-up WHY?, F23 re-framed (globe lamp above deadpan surgeon), 'It's nineteen hundred...',
'Cute. Still dark.', shorter patent + shoemaker lines, ending 'Worst lamp ever... best gift EVER.', title 'The Real Reason Snow Globes Have Snow'.
Fresh-agent reviews (frame-0 / visual / surprise / narration / share): 7/6/8/7/6 -> 7/7/6/8/6 -> 7/7/6/8/6.
VERDICT: surprise + share are capped at 6 by TOPIC SATURATION (Smithsonian Dec 2024 went viral; Mental Floss, Grunge, Euronews, Now I Know all cover it).
No craft fix moves it. Premise RETIRED. Reuse the globe/OR/market/home kit only.
Remaining craft notes if ever reused: lamp shows the gift base before it 'becomes' a snow globe; two near-identical shake close-ups at 10-12.5 s;
captions touch the surgeon's face at 0.5 s and 1.5 s; F02 globe glass makes people behind it look see-through.
