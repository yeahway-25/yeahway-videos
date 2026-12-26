# Scene kits (added Dec 22, 2026)
Everything a run needs to start a Tall Tale 3D Short, collected from the draft-* branches (stories and full shot lists stay there).

`bash kits/new_short.sh <name> <set.js> [more sets]` -> `~/faceless-shorts/<name>/` with the extended engine (`base/`: toon.js with extra hats/moods/props, mix.py with extra cues, capture, voice_breath) and the chosen sets in `src/`.
Then: script.json -> `<SKILL>/scripts/py tools/voice_breath.py .` -> punch-up -> `<SKILL>/scripts/py <SKILL>/scripts/words.py .` -> `node tools/capture.mjs check|cues` -> `<SKILL>/scripts/py tools/mix.py` -> `node tools/capture.mjs frames review/x "0.05,1.2"` -> `setsid nohup bash tools/render.sh final.mp4 > renders/r.log 2>&1 &` (about 10 min; wait for DONE).
Prefix test frames with `SOFTWARE_GL=1 QS='&res=0.5&aa=0&shadow=1024'` (seconds per frame).
Thumbnail: `python3 tools/thumb.py frame.jpg thumb.jpg "WHITE LINE" "YELLOW LINE"`.
Worked example of shots + script: `example-shots/`. Reuse sets and props, never a story.
Other looks: `bash kits/new_look.sh <look> <name>`. Which shape and look comes next: `VARIETY.md`.

| Set | What it exports |
|---|---|
| snowhill.js | snowy street/hill, mailbox, hot tub, van, inflatable, parcels, giant snowball |
| airplane.js | airplane cabin with seats |
| orchard.js | backyard orange orchard with fence and spigot |
| hockey.js | indoor hockey arena |
| fireset.js | 1820s street, modern street corner with hydrant |
| tigerset.js | Card (2D animals): dog, monkey, plush; palms, farm, village |
| globeset.js | church, snow globe, operating room, market, living room |
| cupset.js | 1908 station, school, modern office with water cooler |
| pigset.js | pig and goose Cards, jet, airfield, cockpit, trailer |
| stopset.js | road, road signs, roadster, 1923 office |
| ratset.js | rat and bird Cards, sneakers, Sydney bush, sneaker store |
| courtset.js | court(E) bright courtroom with bench, witness box, pews and doors that burst open (`.doors(k)`, `.rays`); shack(E) fast-food counter with till, flying cash, night light; steps(E) courthouse steps |
| phoneset.js | (needs tigerset.js too) sunny modern suburb street, car(col,{open}) with rounded bodies, 200-phone stroller, lemonade stand that smashes, see-through ghost cars, farm with mud track, cow + snail Cards, phoneMap 2D map app |
| cartset.js | market(E, modern) old/modern grocery, main street, carts, baskets |
| duckset.js | bay(E, {fog}) turquoise animated sea with islands + lighthouse, red tug, tipping claw-foot bathtub, purple speedboat, rescue boat, pier, smoke puffs; cove(E, {dawn}) sandy cove with cliffs, palms, umbrella, lost hats/boats, `.scatter()`; ducks() instanced rubber ducks, lifeRing(), hull() for any boat, wave(). Shots incl. a 2D current map: `example-shots/rubber-ducks.shots.js` |
| pumpkinset.js | pumpkin() giant ribbed pumpkin with `.fill(k)` band-aids, underside lettering `.scar`, lifting `.straps`, `.ripe(k)`; patch(E, {night}) vegetable patch with picket fence; fair(E) county fair with ferris wheel, scale, crane `.hook(y)`, wagon; shed(E) tool shed with flying band-aids. Shots: `example-shots/pumpkin-band-aids.shots.js` (2D props: nail, trophy, lemonade, band-aid) |
| rockset.js | drive(E, {time}) mountain driveway day/night with cabin, pines, snowy peaks; granite boulder that `.rock.creak/.split/.fall/.bloom(k)` with drill holes full of red beans; orange digger `.digger.crush(k)`; ladder, giant watering can + `.pour(t)`, `.burst()`, `.puff()`, instanced beans(). Shots incl. 2D bean characters and rock cutaway: `example-shots/water-a-rock.shots.js` |
| castleset.js | (needs tigerset.js too) castle(E) purple throne room with open arch window onto hills, far wall that bursts (`.broken`, `.debris(t)`, `.puff`), throne + curtain, gold heap `.coins(t,x,z,s,w)`, `.pots` to hide heads in; DCard = big 2D dragon (moods menace/read/shock/happy/sly/chomp, crown, tail, bandage, phone); crown2d(). Shots incl. POV hands, crown rim, pizza box, schedule scroll: `example-shots/king-thursday.shots.js`, harpsichord score `king-thursday.score.py` (script music "audio/court.wav") |

| inside-out/ (flat 2D, added Dec 25) | after `new_look.sh inside-out <name>`: copy world.js and main.js to src/, score.py, audio.sh and r4.sh to tools/. world.js: person() rig (6 hair styles, wind, ear muffs, glasses, hats, props in hand), sun() with a face that can die, earth(), waves(), skyline(), bird(), skies, pill(), word(). main.js adds grain, vignette and `shake`. score.py is an example of a score built from data/shots.json (rewrite it per story); `bash tools/audio.sh` = cues + score + mix; `bash tools/r4.sh` = full render in about 70 s. Shots: `example-shots/screaming-sun.shots.js` |
| stick-story/ (flat 2D, added Dec 25) | after `new_look.sh stick-story <name>`: copy world.js and main.js to src/, inside-out/audio.sh and r4.sh plus score.py to tools/, `mkdir audio`, and set CAPLOOK in src/core/kit.js to y 1510. world.js: person() ink rig with hand and foot targets, big head, cream outline, nightcap, lady hair and glasses; room({ang, night}) that tilts; bed() with seat belts; nailed lamp; clothes and suitcase; hotel(); crab({top, naked}) that carries anything; beach(), palm(). main.js: `QS='&nocap=1'` renders caption-free frames for thumbnails. Shots: `example-shots/crab-hotel.shots.js` |
| frontier/ (3D, added Dec 25) | after `new_look.sh frontier <name>`: copy idaho.js and main.js to src/, toon.js and critters.js to src/core/, capture_kit.mjs to tools/ (its `cues` mode writes data/shots.json, which patch.py needs; copy base's patch.py too). idaho.js: green valley with mountains and pines, crag(), nuggets() of silver or coins, boulder(), welcome() sign with `.stage(n)`. critters.js: `bandana`, straw hat, `kick`. toon.js: bigger canvas so hats never clip, `ears` = donkey ears. Example: `example-shots/donkey-mine.shots.js` |
| paper-atlas/ (flat 2D, added Dec 26) | after `new_look.sh paper-atlas <name>`: copy world.js, geo.js and main.js to src/, score.py plus inside-out's audio.sh and r4.sh to tools/, `mkdir audio renders review`. geo.js: real coastlines (AUS, TAS, USA, BRA, ITA, WORLD). world.js: country() = any outline with a face, arms and running legs (moods run/guilty/smug/sly/shock/caught/bliss/grin); lady() mapmaker rig (hair, nails, cobwebs, props in hand); sea() world map at any place and scale; outline() picture frame; studio, sky, rope, puff, splash, speed, confetti, tag. main.js: `QS='&nocap=1'` for thumbnails. Set CAPLOOK y 1600 in src/core/kit.js. 35 s renders in 40 s. Shots: `example-shots/australia-running.shots.js` |
| night-file/ (flat 2D night sea, added Dec 26) | after `new_look.sh night-file <name>`: copy world.js and main.js to src/, kit.js and captions.js to src/core/, score.py plus inside-out's audio.sh and r4.sh to tools/, `mkdir audio renders review`; no 3D engine needed. In script.json set "music": "audio/score.wav". world.js: sky, sea, rain, beam, glow, splash, lighthouse, boat, whale; kid() giant (`lit` 0 = red-eyed silhouette, 1 = full colour; moods, tears, hug), asleep(), mom(); keeper() raincoat rig (eyes wide/dot/soft/squint, `back`); room, lamp, lever, sign. Captions: big typewriter, y 1500. 35 s renders in under 60 s. Shots: `example-shots/standing-in-the-ocean.shots.js` |

New set worth keeping: add the file to `sets/` and a line here in the same commit as the log.
Base additions Dec 22: hat 'bob' (hair) in toon.js, 'moo' cue in mix.py. `capture.mjs check` draws ~176 frames and can take minutes in software GL; test with one low-res frame per shot instead.
Base additions Dec 22 (afternoon): chicken suit in toon.js (look `mask: 'chicken'`, `pattern: 'feathers'`, `num`, `zip`, `wing`, `legCol`; state `headOnly`, `topR` = right arm in front of the face), props chickenHead, nugget, nuggetBucket, gavel, cashbag; cues 'cluck' and 'crickets'; `bash tools/sheet.sh name "0.05,1.2"` = labelled low-res sheet in seconds; `capture.mjs cues` also writes data/shots.json.
Base additions Dec 23 (afternoon): hats 'captain' and 'pigtails' in toon.js; `python3 tools/patch.py F00,F05 renders/v1.mp4 renders/v2.mp4` re-renders only the named shots and splices them in (235 frames in about 2-3 min); mix.py shriek no longer crashes under 0.72 s.
Base additions Dec 24: optional 5th and 6th arguments of tools/thumb.py set the y of the two text lines (default 1180 1380), to keep faces clear.
Base additions Dec 26: toon.js pattern 'boxers', extra 'beard' (`beardCol`), hat 'toque', laugh mouth outline fixed.
