**PAUSED since Dec 27, 2026: kits/OUTLIERS.md decides what we make. The notes on looks below still hold.**

# Variety: no two Shorts in a row may feel the same (Dec 25, 2026)
Why: the last 5 Shorts built were one recipe (a strange act, a loud mocker, a hidden reason, the 3D cartoon town, a "Why Did She" title, a question at the end). Viewers' feedback: too repetitive. Numbers (Studio, Dec 24): phones 67% viewed, chickens 66%, pumpkin 72%, against 79% for the whole channel, and 1 subscriber between them.
Other recipes have held viewers at least as well, though most are single examples: Wild West wagon of cats 100% viewed, never-clap flight 87%, log-dragging rancher 87%, "We Say OK" fact 85%. What the holders share is a picture that needs explaining and a story that keeps changing, not the recipe.

## Story shapes
| Code | Shape | How it moves | Looks that suit it |
|---|---|---|---|
| ACT | Strange act | someone does something crazy, the reason turns out clever | tall-tale, stick-story |
| WHATIF | What would happen if... | one silly change to the world or body, pushed further every few seconds, true science | inside-out, deep-dive |
| RULE | One weird rule | a place with one odd rule, a newcomer breaks it, we learn why it exists | stick-story, tall-tale, night-file |
| WEST | True tall tale | a real, little-known event with a stubborn hero | frontier, paper-atlas |
| POV | You are... | the viewer is the character, everyone talks to the camera | tall-tale, inside-out, stick-story |
| CREEPY | Clean creepy twist | something small is wrong, then it is worse, then a twist (no gore) | night-file, stick-story |
| DUEL | Two people arguing | dialogue only, two character voices, no narrator, a funny power shift | tall-tale, inside-out |
| OBJECT | Told by a thing | an elevator, the last slice or a lost sock tells its own story | inside-out, stick-story, tall-tale |
| COUNT | Countdown or ladder | 5 levels or days, each clearly bigger than the last, the last flips it | any |
| RIDDLE | Can you solve it | a puzzle scene with every clue on screen, a pause, a satisfying answer | stick-story, paper-atlas, night-file |
| FACT | True fact about daily life | something everyone uses, with an answer that sounds made up | inside-out, paper-atlas |
Invent a new shape whenever a better one comes up, and add it here.

## The rule
Compare with the last 5 lines of the log below. A new Short must have:
- a SHAPE not used in the last 4, and a LOOK not used in the last 2 (tall-tale at most 1 in 3, ACT at most 1 in 5);
- a different TITLE pattern from the last 4. "Why Did/Does She/He" is banned until Jan 8, then at most 1 in 6;
- a different ENDING type from the last 2: question to the viewer, punchline, twist, perfect loop, cliffhanger-free quiet moment, or a line of dialogue;
- a different OPENING from the last 2: the act, a line of dialogue, a number, a sound with no words, "you", or a claim that sounds false;
- no loud mocker who gets shown up in 4 out of 5 Shorts;
- its own lead character, main colours and music. The narrator blend stays the main voice; DUEL, POV and OBJECT may use character voices.

## Looks
`bash kits/new_short.sh <name> <set.js>` = tall-tale. `bash kits/new_look.sh <look> <name>` = the other six, with frame 0 lit, whoosh cues dropped and the Yeahway tools in place (all six tested Dec 25: voice, words, sound and frames). Read that look's STYLE.md in full. Rewrite script.json and src/shots.js completely; never ship the example's story or drawings.
- inside-out, stick-story, paper-atlas: flat 2D. A full 30 s render took 26 s, so spend the saved time on more shots, better acting and more props.
- deep-dive, night-file, frontier: 3D, about 20 s of work per second of video; `tools/render.sh` runs two halves at once. Render test frames with `SOFTWARE_GL=1 QS='&res=0.5&aa=0&shadow=1024'`.
- The examples' own openings are too quiet for a feed. Frame 0 still needs one big, clear, strange picture in every look; in night-file the subject must be bright against the dark.
- For fact, science and true stories: 2 independent sources. Follow the look's captions, but keep them off faces.

## Log (newest first): date | shape | look | title pattern | opening | ending | mocker
- 2026-12-27 moon thief (QUEUED, not yet published) | RIDDLE | paper-atlas | Can You Catch X (question to the viewer) | claim that sounds false | quiet moment | no
- 2026-12-27 my parachute said no | DUEL | stick-story | My X Said Y (first person) | line of dialogue | line of dialogue (callback) | no
- 2026-12-27 they fired Monday | COUNT | inside-out | They Finally Did X (news statement) | the act | punchline | no
- 2026-12-26 giant in the ocean | CREEPY | night-file | There's Something X (statement) | claim (scary statement) | twist | no
- 2026-12-26 Australia runs off its map | FACT | paper-atlas | X Keeps Doing Y (claim) | claim that sounds false | line of dialogue | no
- 2026-12-26 king until Thursday | POV | tall-tale | POV: You're X Until Y | "you" | perfect loop | no
- 2026-12-25 donkey mine | WEST | frontier | He Did X. It Cost Him Y (two sentences) | the act | punchline | no
- 2026-12-25 crab hotel | RULE | stick-story | Never Do X At This Place (warning) | line of dialogue | line of dialogue (twist) | no
- 2026-12-25 screaming sun | WHATIF | inside-out | The X Is Doing Y At You (claim) | claim that sounds false | quiet moment | no
- HELD, not published: Dec 24 water-a-rock | ACT | tall-tale | Why Does She | act | question | yes
- 2026-12-24 rubber ducks | ACT | tall-tale | Why Did She | act | question | yes
- 2026-12-23 pumpkin | ACT | tall-tale | Why Did She | act | question | yes
- 2026-12-22 chickens | ACT | tall-tale | Why Did She | act | question | yes
- 2026-12-22 phones | ACT | tall-tale | Why Does She | act | question | yes

## Line-up for the first six (then follow the rule)
| Slot | Shape | Look |
|---|---|---|
| Dec 25 early (DONE) | WHATIF | inside-out |
| Dec 25 morning (DONE) | RULE | stick-story |
| Dec 25 noon (DONE) | WEST | frontier |
| Dec 26 early (DONE) | POV | tall-tale |
| Dec 26 morning (DONE) | FACT | paper-atlas |
| Dec 26 noon (DONE) | CREEPY | night-file |
A slot that is missed or refused passes its line on to the next run. Swap two lines if a much better idea turns up, but keep the rule.
