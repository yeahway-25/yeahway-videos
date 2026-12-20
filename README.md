# DRAFT 2026-12-20 afternoon — F1 "The Real Reason Stop Signs Have 8 Sides" (failed review gate, NOT uploaded)
Story (TRUE; FHWA MUTCD history + 99% Invisible, in proj/script.json): 1923 highway engineers rank sign shapes by danger, "the more sides, the more danger": diamond = careful, octagon = STOP, circle (infinite sides) = railroad crossings. 1924: STOP signs are YELLOW because red was too hard to see at night; 1954 fade-resistant reflective red. US railroad advance-warning signs (W10-1) are still round. Gag: "your pizza? Maximum danger." Ending: "what round thing in YOUR house is the scariest?"
Tall Tale 3D, sets in proj/src/stopset.js: ROAD (era old = 1920s dirt crossroads with rails, round RR sign, open roadsters, dust; night variant with a headlight spot; era new = asphalt, lane lines, sidewalks, crossbuck), OFFICE 1923 (drafting table, sign stands, DANGER LEVEL wall chart). roadSign(kind, col, text) = any sign shape on a post with swappable faces (+ 'HALF' = half painted red); roadster() = open car with a seated driver (drive() in shots.js).
42.9 s, 30 detected cuts, gate a/b pass. Render: copy proj/ to ~/faceless-shorts/stop, `bash tools/render.sh vN.mp4` (~14 min at res 0.75).
Reviews (frame0/visual/surprise/narration/share): v2 7/7/6/7/6 -> v3 7/7/5/7/5 -> v4 7/7/6/8/6.
## Why it failed / open fixes
1. Topic saturation: "why stop signs are octagons" is widely covered (Mental Floss, 99PI, Vox, many Shorts) -> surprise/share cap at 5-6. Premise effectively RETIRED; reuse the road/sign/roadster kit only.
2. Frame 0 sells "yellow", the title sells "8 sides": pick one promise.
3. Reviewers expect "what about YIELD (triangle)?" comments; the red-faded detail is simplified.
