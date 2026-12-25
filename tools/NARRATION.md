# Yeahway narration: talk like a person, not a reader (user, Dec 11, 2026)
The user: "the voices are not the problem, it's the flow — ours don't know how to talk properly."
Old way (bad): written-style full sentences, one flat speed, the same ~0.45 s pause after every sentence -> sounds read aloud.

## Tool
`<SKILL>/scripts/py tools/voice_breath.py <project>` (this repo) instead of voice.py / voice_flow.py. Then the usual
ffmpeg punch-up and words.py. Voice: "am_puck:0.5,am_liam:0.5" (user's favourites, blended). script.json lines:
- a line may set its own "voice" (e.g. "af_bella") for character dialogue; it applies to its breath group.
- one line = one CUT (as before); a BREATH GROUP closes on a line with "para": true (or "break": true).
- each group is spoken in one pass at the "speed" on its FIRST line; "gap" on its LAST line is the pause after it.

## Writing the script for the ear
1. Tell it like a friend: contractions, fragments, "So...", "And get this —", "Honestly?", "Wait.", "Nope.".
   "Milo has been fighting a self-checkout for forty minutes" -> "Milo's been fighting this self-checkout for forty minutes... over ONE banana."
2. Breath groups of 3-12 words. Never 3 groups in a row with the same length, speed and gap.
3. Punctuation is direction: "..." = a beat of suspense, " — " = a quick turn, "?" = a lift, one CAPS word = stress (max 1 per ~3 groups), "!" rarely.
4. Speed map: setup 1.08-1.12 · action runs ("Down. Up. Down. Up.") 1.15-1.25 with gaps 0.05-0.12 ·
   the line before a reveal 1.0-1.05 then a 0.35-0.6 gap · punchline/reveal 0.95-1.02 · aside/comment 1.05-1.12.
5. Dialogue as a quick quote inside the narration ("Brad? Absolutely losing it.") instead of "He said that...".
6. End on a short spoken question or a 2-4 word punch ("Honestly? Worth it.").
7. Read the script out loud in your head at the speed map before rendering; cut any word you'd stumble on.
Demo of before/after: Dec 11 chat (banana story).
