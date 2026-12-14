# DRAFT (not published): "The Real Reason Fire Hydrants Exist 🚒" (F1 TRUE FACT, Jay)

Built by the Dec 14 AFTERNOON run. Tall Tale 3D. NEW SETS in proj/src/fireset.js:
`oldStreet(E)` = mainStreet (no cars/extras) with a real PIT cut into the road + grass (x -1.3..1.3, z -7..-5.2, floor -1.15),
a hollow LOG water main across it (bark + ring/hollow end-grain textures, sprout), a 3D hand AUGER, a GEYSER (column + foam +
droplets + crown; `A.gb` bits), pit water + spill puddle, a wooden PLUG, a blue house at the street end with cartoon FLAMES + outlined
SMOKE puffs, a stack of spare hollow log pipes on the boardwalk, a 3D red HYDRANT that grows out of the road + street hydrants,
`paved()` (pit filled in). `modernCorner(E)` = asphalt + concrete sidewalk + glassy shopfronts + hydrant.
Cast: JAY in 3D = { body '#FF5A5F', hat 'quiff', hatCol '#3A2418' }; 1820s firefighter (navy, red helmet, mustache, yellow scarf);
top-hat guy, apron lady, overalls kid; modern firefighter (dark coat, reflective stripes, yellow helmet). New 2D props: mallet, peg.
Render: SOFTWARE_GL res 0.75 ≈ 11.5 min per 40 s pass. proj/draft-v4.mp4 = last render (40.4 s, 28 cuts, gate a/b pass).

Story (true; FFAM 'Saga of the Fire Hydrant' + Hackaday 'Tech In Plain Sight: Fire Hydrants'): 1800s water mains were hollow logs;
at a fire, crews dug down, bored the log, water filled the hole for buckets/pumps, then they hammered in a wooden plug; next fire
they pulled the plug -> "fire plug"; later post hydrants meant no digging; firefighters still say "plug". Ending: "hydrant, or fire plug?"

## Fresh-agent reviews (frame-0 / visual / surprise / narration / share)
- v2: 5 / 6 / 6 / 8 / 5
- v3: 6 / 7 / 6 / 8 / 6
- v4: 5 / 7 / 6 / 7 / 5  -> below the gate (every score >= 7 after a skipped slot), slot skipped.

## Why it failed / open fixes
1. SURPRISE stuck at 6: "fire plug" naming is trivia many viewers never say; the title "why hydrants exist" over-promises.
   Better title: "The Real Reason Firefighters Call It A Plug". The no-way image is "city water pipes were hollow TREES".
2. FRAME 0 (5-6): in a still, the auger reads as a pole and the log is hidden by water; fire is cut off at the top. Needs one
   readable picture: firefighter cranking a T-auger INTO a visible log in the trench, big flames right behind, Jay pointing.
3. "GUSH" geyser overstated: low-pressure wooden mains filled the hole; show welling water, not a 3 m jet.
4. Narration repeats "tree/logs/trees" three times; cut to "Back then? City water pipes were hollow logs."
5. Weak shots: TREE TRUNK (flat plank + sprout), hydrant growing on empty orange, top-hat push-in at 1.5-3 s.
