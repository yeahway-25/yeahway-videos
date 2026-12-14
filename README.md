# DRAFT (not published): "Why Did She Pour Hot Water On The Hockey Rink? 🏒" (F2 STRANGE ACT)

Built by the Dec 13 EVENING run. Tall Tale 3D, new INDOOR HOCKEY ARENA set (src/sets.js `arena(E)`: rink with painted
lines/faceoff circles, boards with coloured ad panels + glass, mirrored-board reflections, stands with 46 cut-out fans,
4-sided scoreboard, banners, generic teal resurfacer with OUT OF ORDER sign, puck, steam sprites, puddle, cold flood sheet,
ice modes 'scratched' and 'split' = Nia's half GLASS (glossy blue + mirrored cut-outs via addMirror) / Rick's half BUMPY
(displaced cloudy mesh)). New toon bits (src/core/toon.js): `skates`, hat 'helmet', PROPS.bucket(tip, pourOn, ph, free)
(red HOT bucket with a 2D pour stream), stick, clipboard, hose, whistle. shots.js: screen-space bucket overlay
(`bucketOver`), cartoon steam `puffs`, `aimBody` for fallen cut-outs (fall = mesh.rotation.z in-plane), diagram cards.
proj/draft-v4.mp4 = last render (res 0.75, ~10 min per full pass with SOFTWARE_GL).

Story: the ice machine is broken the night before the big game, so rink kid Nia pours steaming hot water over the rink;
Coach Rick panics and floods "his" half with cold water ("Cold water. Like a normal person."); game day: the puck hops
on Rick's side, his captain, goalie and Rick fall; Nia's half is glass. Reason (real): hot water melts into the scratched
top and bonds into one sheet; less dissolved air -> clearer ice; resurfacers lay ~140-145F / 60C water.

## Fresh-agent reviews (frame-0 / visual / surprise / narration / share)
- v2: 5 / 6 / 5 / 7 / 5
- v3: 6 / 6 / 5 / 7 / 5
- v4: 6 / 6 / 5 / 7 / 5  -> below the gate (every score >= 7 after a skipped slot), slot skipped.

## Why it failed / fixes still open
1. SURPRISE capped at 5 in all 3 reviews: "Zambonis use hot water" is well-worn trivia and not an everyday thing. Not fixable
   with polish -> retire this premise (keep the arena kit).
2. Frame 0: Rick is small in the background; reviewers want the CONFLICT big in frame 0 (Rick yelling in the foreground,
   Nia calmly pouring behind) and the stream white/steamy, not thin blue.
3. Look reads pale/hazy (white ice + white steam): needs a warmer key light, stronger contrast/saturation, less haze.
4. Script: line 2 "all over a hockey rink" contradicts the half-rink payoff; "cold water freezes bumpy" overstates it.
