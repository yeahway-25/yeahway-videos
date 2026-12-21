# DRAFT 2026-12-20 evening — F2 "Why Did This Airport Hire 20 Pigs?" (failed review gate, NOT uploaded)
Story (TRUE; DutchNews 25 Sep 2021, Modern Farmer 8 Dec 2021, CNN/The Register/Time Out; NTSB DCA09MA026 for the 2009 Hudson ditching): Amsterdam Schiphol, 2021: 20 pigs from farm Buitengewone Varkens put on former sugar-beet fields between runways to eat the harvest leftovers before geese come -> fewer bird strikes. Gags (vests, pilot radio line, pig co-pilot) are illustrations.
Tall Tale 3D, NEW kit proj/src/pigset.js: airfield (beet field z -9..5, grass strip, runway 18C along x at z -26 with lights, black/yellow RWY sign, tower, terminal, windsock, FREE BUFFET board, instanced beets .beets(k), PIG TAXI trailer + pickup with ramp, river toggle), jet() (fuselage texture, fin 'YW', engines with spinning fan texture, gear), cockpit() (dash/screens hideable via .dash/.scr), Card + pigDraw (run cycle, vest STAFF, pilot cap, moods grin/smug/wink/chew/shock, mud, beet) + gooseDraw (fly/stand/eat, honk). mix.py: new 'oink' + 'goose' cues.
43.6 s, 34 cuts, gate a/b pass. Render: copy proj/ to ~/faceless-shorts/pigs, `bash tools/render.sh vN.mp4` (~11 min at res 0.75).
Reviews (frame0/visual/surprise/narration/share): v2 6/6/7/8/6 -> v3 7/7/6/8/6 -> v4 6/5/7/8/6.
## Open fixes (from the reviewers)
1. Frame 0: pig stands side-on and calm; the jet is a cropped tube. Wanted: pigs BOLTING mid-stride past the RWY sign with a WHOLE jet landing low overhead (pull the jet further back so wings read).
2. Middle drags: ~6 near-identical brown beet-field shots (13-19); cut 2-3, add variety (bird controller, radar screen, goose close-ups).
3. Cut "Amsterdam. Twenty twenty-one." (reads like a caption) and say "into the Hudson River".
4. Pigs/boss read flat; jet/tower untextured -> add panel lines, window rows visible from below, textured tower.
5. Share stayed 6 in all reviews: the reason is "clever" not "no way" (two-step chain). Premise probably capped; reuse the KIT, not the story.
