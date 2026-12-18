# DRAFT (not published): "The Real Reason Snow Globes Exist ❄️" (F1 TRUE FACT, Jay host)

Built by the Dec 18 AFTERNOON run. Tall Tale 3D. Copy `proj/` to `~/faceless-shorts/globe` (tools/*.sh cd there).
NEW in proj/src/globeset.js: `globe({R, base, trim, N, inside: 'church'|'q'|null, pile, bare})` = 3D snow globe (glass + blue water +
instanced snow; `.snow(t, stir)`), `church(s)`; sets `oproom(E)` 1900 operating room (mint tiles, table, globe LAMP with bulb/beam/flecks
`light(t, k, withGlobe, flecks, stir)`, tool bench, tin, stool, blue hero backdrop `bg`), `market(E)` Vienna Christmas market (stripy stalls
with bulbs, SHOES cobbler stall with water ball + candle + focused beam, SNOW GLOBES stall with shelves, `toss(t)`), `home(E)` Jay's living
room (tree, couch, shelf wall of 32 globes, SECRET SNOW jar with padlock, big globe + `?` globe).
Lying patient: Toon `mesh.rotation.z = PI/2`, group at (0.8, 1.2, -0.4), blob hidden (keep the cut-out IN FRONT of the table edge).
Render: tools/render.sh (2 parallel halves) ≈ 7 min per 45 s pass at res 0.75. proj/draft-v3.mp4 = last render (44.94 s, 36 cuts, gate a/b pass).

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
