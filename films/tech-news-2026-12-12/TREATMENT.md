# TREATMENT — «أبرز الأخبار التقنية | 12 ديسمبر 2026»

**Style:** Dark Tech Keynote (`styles/dark-keynote/STYLE.md`), kept whole: near-black stage, 48 px hairline grid, one accent, Canvas-drawn original UI, snap-grid motion on a 120 BPM beat, UI expand/collapse transitions, a problem colour that lives only while the problem does.
**Format:** vertical 1080×1920, 24 fps, ~42 s, Arabic only (RTL), for TikTok / Reels / Shorts.
**Accent:** electric violet `#8B7CFF`. **Problem colour:** red `#FF4D5E`, only inside story 3 before the patch lands.

## Brief (summed up)

- Topic, headlines and facts: exactly as the user gave them (the user is the source; the film does not add facts). Company and product names appear as **text only**: no logos, no real interfaces.
- Voice: the user will generate it with ElevenLabs from `voiceover_script.txt`. The film is timed to that script; `mix.py` drops the voice files in automatically if they exist in `voice/`, otherwise the film plays with score and foley only.
- Subtitles: the on-screen cards already carry every headline, so captions are **not** burned in (the frame stays clean in the TikTok safe zone); an Arabic `.srt` ships for the platform's caption feature.
- Storyboard review: not requested — no stop.

## Safe zone (9:16)

TikTok overlays: top ~200 px (tabs), bottom ~420 px (caption, music, progress), right ~150 px (like/comment/share rail). Everything readable sits in **x 100–930, y 230–1480**; the optical centre is x 515. The stage, grid and glow fill the whole frame; only decoration goes outside the safe box.

## Three candidate structures

1. **A rundown that expands** — the bulletin opens on three numbered tiles; each story *is* its tile expanding to full frame, then collapsing back with a tick. Ends when the last tile collapses into a single "follow" button. Order you can see; the transition grammar of the style (UI expand/collapse) becomes the bulletin's grammar.
2. **One feed scrolling** — a single vertical notification feed; each story is a card that stops the scroll and opens. Natural on TikTok, but it is a screencast in disguise (the style says: not a screencast), and the camera would only ever pan.
3. **A countdown 3 → 1** — stories counted down as a giant number, each number glyph-scrambling into the next. Strong hook, but the number would have no meaning (it is not a statistic), and the style reserves the giant number for a number that *is* the message.

**Chosen: 1.** It gives the viewer a map in the first 6 s (why stay: three stories, short), every transition is an interface element, and the ending echoes the opening: the same three tiles, all ticked, put away until one accent element remains.

## Logline and arc

*A day's tech news arrives as three dark tiles; each opens, says one thing, and folds shut — until only one lit button is left: follow.*

- **Setup** — the date "12" scrambles out of glyph noise; the title lights up; three tiles snap into the grid.
- **Development** — tile 1 opens on a model name lit by a sweeping light; a "pace" slider is pulled back (the debate on slowing frontier models). Tile 2 opens on an assistant window whose three task chips (bookings, appointments, shopping) fly into a grid; a progress ring shows the *gradual* roll-out.
- **Turn** — tile 3 opens in red: QR codes multiply by rule, a scan line passes, a **freeze** (digital silence) on a red warning badge. Then the patch: server rows tick from red to violet one per beat; red never returns.
- **Ending** — back on the rundown, all three ticked; the put-away removes one part per beat until one violet "تابِع" button is left; a cursor presses it.

## Benchmark

- **A late-night product-launch vertical teaser** (the genre of 9:16 launch cutdowns from software companies): learn one line per screen, huge type centred high, a hard beat on every reveal, nothing in the bottom fifth. Don't take: their names, UI, fonts, music.
- **Evening-bulletin rundown menus**: learn the "here are today's three" contract and ticking items off at the end. Don't take: any channel's package, colours or idents.

## Shot list

| # | Time | Framing / move | What | Why |
|---|---|---|---|---|
| 1 | 0.0–2.0 | Locked extreme close-up | Giant "12" scrambles from glyph noise, digits lock on 16ths | Hook in the first second; the date is the bulletin's identity |
| 2 | 2.0–4.0 | Pull-back (log zoom out) | "12" shrinks into the dateline; title "أبرز الأخبار التقنية" light-reveals; "ملخص سريع | 12 ديسمبر 2026" types in mono | Scale reveal: the number becomes part of a page |
| 3 | 4.0–7.0 | Top-down plan over the grid, locked | Three tiles (١ ٢ ٣ with short labels) drop into the grid on beats | The contract with the viewer: three stories |
| 4 | 7.0–7.5 | Push-in + expand | Tile 1 expands to fill the frame | UI expand transition |
| 5 | 7.5–16.5 | Near-locked, object turns, light sweeps | "GPT-6.3 Astra" in giant Latin type revealed by a light band; headline in Arabic; a release card; then a "وتيرة التطوير" slider pulled back by a cursor | Presentation shot for a reveal; slider = the debate, shown not told |
| 6 | 16.5–17.0 | Collapse → expand | Story 1 collapses to its tile (tick), tile 2 expands | Rhyme with shot 4 |
| 7 | 17.0–26.0 | Slow lateral track across a UI plane | Assistant window "Muse", label "السعودية"; three chips fly in on curved paths and snap into a grid; progress ring fills partially ("إطلاق تدريجي") | Order read by the eye; snap grid is the native move for "does many tasks" |
| 8 | 26.0–26.5 | Collapse → expand, Dutch 2° | Tile 3 opens with a tremble | Disorder enters |
| 9 | 26.5–31.0 | Half-second inserts expanding from source | QR codes generated by rule, faster and faster; a red scan line; **freeze** at 30.0 on the badge "تحذير أمني عاجل من غوغل" | Overload, then time stopped |
| 10 | 31.0–36.5 | Whip pull-out in one beat, then locked | A rack of server rows; each row ticks from red to violet, one per beat; "تحديثات طارئة من مايكروسوفت" | Cause and effect at once; the red leaves for good |
| 11 | 36.5–42.5 | Return to shot 3's framing, then put-away | Rundown with three ticks; tiles retract one per beat; one violet button "تابِع" + line "تابع الحساب ليصلك جديد التقنية يومياً"; cursor press, felt mallet + sine drop | Echo of the opening; one accent element left |

Camera moves used: locked ECU, pull-back, top-down plan, push-in/expand, near-locked light sweep, lateral track, whip pull-out, return framing — eight.

## Beat sheet (120 BPM, 1 beat = 0.5 s)

- 0.0 first sound: a single glass tap + low sine pulse; glyph noise.
- 0.5–1.5 digits lock (two digits, one per 16th, small bounce).
- 2.0 pull-back starts on the downbeat; 2.5 title light sweep (1.2 s).
- 3.5 dateline types (mono clicks).
- 4.5 / 5.0 / 5.5 tiles drop (one marimba note each: an additive build).
- 7.0 expand whoosh; 7.5 light sweep on "GPT-6.3 Astra"; 9.0 headline; 10.5 card; 12.5 slider appears; 13.5–15.0 cursor drags slider back (bowed-vibes swell falls).
- 16.5 collapse + tick (glass tap in key), 17.0 expand.
- 17.5 window; 19.0 / 19.5 / 20.0 chips fly and snap (three notes of one chord); 21.5 ring starts; 23.0 "إطلاق تدريجي".
- 26.0 collapse/expand, tremble; 26.5–30.0 QR storm accelerating (detuned blips, random pans — the disorder family).
- **30.0 freeze: digital zero for 0.5 s** (silence #1). 30.5 warning badge hits (the first sound after silence: a low thump + red stab).
- 32.0 whip pull-out; 32.5–35.0 server rows tick to violet one per beat (one in-key family, shimmer builds).
- 36.0 near-silence breath (−60 dB room) for 0.5 s (silence #2).
- 36.5 return to rundown; ticks shimmer; 38.0–39.5 put-away, one retract per beat; 39.5 button lands; 40.5 cursor press (felt mallet + sine drop); hold to 42.5.

## Cue map

| Section | Time | Beats | Music |
|---|---|---|---|
| Intro | 0–7 | 14 | sine pulse on quarters; additive marimba (one note per tile) |
| Story 1 | 7–16.5 | 19 | pad (A minor add9) + phased marimba pattern (two voices, one drifting) |
| Story 2 | 16.5–26 | 19 | same pattern, vibes added; chord lands on each chip |
| Story 3a | 26–30 | 8 | pattern detunes, shaker, coil whine rises; noise blips |
| Freeze | 30–30.5 | 1 | digital zero |
| Story 3b | 30.5–36 | 11 | low pulse, then glock ticks in key, pad returns brighter |
| Breath | 36–36.5 | 1 | room only |
| Outro | 36.5–42.5 | 12 | subtractive: pattern loses a note per beat until one; final felt mallet |

All cut and hit times live in `timeline.js` (the page, the mixer and `cues.json` read the same numbers).

## Sound design table

| Section | Ambience | Foley | Music |
|---|---|---|---|
| Intro | quiet room | glyph grains, glass tap, mono key clicks, tile thumps | pulse + additive marimba |
| Story 1 | room + faint fan | expand whoosh, light-sweep shimmer, cursor tick, slider drag | pad + phasing marimba |
| Story 2 | room | window whoosh, chip flights, snap taps in key, ring tick | + vibes |
| Story 3 | fan + coil whine rising | QR blips (detuned, panned), scan sweep, freeze cut, warning thump, row ticks | detuned → zero → in-key glock |
| Outro | room | retract clicks, button landing, press (mallet + sine drop) | subtractive to one note |

Voice (ElevenLabs) ducks music ~8 dB and foley ~4 dB.

## Titles and subtitles

- Arabic: **IBM Plex Sans Arabic** (OFL) 700 for headlines, 500 for body — a clean geometric sans that pairs with Inter; drawn with `direction = 'rtl'` so the browser shapes and orders the letters (Latin names such as "GPT-6.3 Astra", "Meta", "QR" sit inside the Arabic line correctly).
- Latin: **Inter** for the giant product name; **JetBrains Mono** for small labels (dateline, tags) — the style's faces.
- One headline per screen, right-aligned to the safe box, max two lines; body ≤ two lines.
- No burned-in captions (see Brief); `subtitles_ar.srt` from the same timings.
