# DRAFT (not published): "Why Did Grandpa Turn His Orange Trees Into Ice? 🍊" (F2 STRANGE ACT)

Built by the Dec 13 AFTERNOON run. Tall Tale 3D, new BACKYARD ORCHARD set (src/sets.js: two Florida backyards,
picket fence, orange trees with ice shell + icicles + sparkles, Kyle's plaid blanket covers + fairy lights, patio heater,
yard hydrant with red wheel handle, lawn chair, palms, morning/dusk/night). 44.7 s, 34 scene cuts, gate a/b pass.
proj/draft-v3.mp4 is the last render (res 0.75, ~15 min per full pass with SOFTWARE_GL).

Story: grandpa sprays his orange trees all night until they're ice; neighbour Kyle blankets his + livestreams
"Grandpa's making orange popsicles!"; 3 a.m. Kyle shuts grandpa's hose off ("You're welcome."); grandpa sprints, water
back on; morning: Kyle's oranges frozen rocks, grandpa's perfect. Reason (real, UF/IFAS CH182): freezing water gives off
heat, the fruit stays near 32°F, oranges hurt at ~28°F; stop spraying and evaporation makes the tree colder than the air.

## Fresh-agent reviews (frame-0 / visual / surprise / narration / share)
- v1: 6 / 7 / 6 / 7 / 6
- v2: 5 / 7 / 6 / 7.5 / 5.5
- v3: 6 / 7 / 7 / 8 / 6   -> below the gate (frame-0 >= 8, all >= 7), slot skipped.

## Fixes still open (cheapest first)
1. Frame 0: the ice reads as soft glass bubbles / jelly. Make it HARD faceted ice (flat-shaded icosahedron detail 1,
   higher opacity, white frosty edges), oranges sharp inside, a fan of mist instead of bead-like drops, bigger 25°F badge,
   grandpa's mouth moving. Frame 0 and 0.5 s look identical: add a quicker camera move.
2. Hose water at 1-2.5 s looks like beads/clouds (InstancedMesh spheres): use stretched streak droplets or a tube.
3. "+HEAT" macro (~31 s) is an orange blur: make a clean diagram shot.
4. Narration: slow "See, when water freezes, it gives off heat" to ~1.0 with a 0.4 s gap.
5. Story engine is close to the pools engine (old person weird act + mocking young neighbour + morning reversal):
   reviewers flagged it. If finished, consider dropping the livestream beat.
