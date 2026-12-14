# TREATMENT — «أبرز الأخبار التقنية | 12 ديسمبر 2026» · Paper-cut Lightbox

**Style:** Paper-cut Lightbox (`styles/paper-lantern/STYLE.md`), kept whole: 6–8 flat cut sheets in a shallow box, warm backlight through translucent back layers, a dark opaque front, soft shadows from every layer onto the one behind, warm rim on top edges, emissive holes that bloom, paper-on-a-stick motion only (slide, rotate on a pivot, grow from an edge, light up). One ladder (temperature) per place; light is warm gold; one accent: **seal red**, for what demands attention (the security warning, then the "follow" seal).
**Format:** vertical 1080×1920, **30 fps** (the style's rate), 43.25 s, Arabic only. Same news content, same voiceover lines and the **same timings as the Dark Keynote cut**, so one set of ElevenLabs files (`voice/v1…v5`) serves both films.
**Stack:** Canvas 2D (own stack, allowed by TECHNIQUE.md): every sheet is pre-cut once into an offscreen canvas (lit and unlit versions, rim, bottom shade, fibre grain, blurred shadow); each frame only composites them with parallax, light levels and emissive windows. The demo's three.js engine needs a GPU; this container renders WebGL in software (~6× slower), so 2D keeps the render to minutes.

## Brief (unchanged from the first film)
- Headlines and facts exactly as the user wrote them; company names as text only, no logos.
- Voice: user's ElevenLabs files, optional; `mix.py` places them.
- Text: **words that appear as paper are not subtitled** (STYLE §4): each story's headline and facts are cut paper strips, so no burned subtitles; an Arabic `.srt` ships for the platform's captions.
- Safe zone (TikTok): readable content in x 100–930, y 230–1480.

## Type
Paper strips are **dark card with the letters cut out**, so the backlight burns through them (always readable, whatever the ladder behind). Titles: **Reem Kufi** (OFL) — a geometric Kufic that reads as something cut with a blade. Secondary lines: **Amiri** (OFL), a Naskh serif, the style's "serif for subtitles" role. Strips grow from their **right** edge (the anchor edge of Arabic).

## Three candidate structures
1. **One lamp, three chapters** — a paper night city lights up; three paper lanterns hang down (the rundown); each story is a new stack (a new ladder = a new place) behind a paper curtain; the film returns to the city, then pulls out to the lamp on a table. Clear order, and the ending (box as keepsake) says "this was today's lamp".
2. **A vertical stack** — the camera tilts down through sky (AI), city (assistant), underground (servers). Elegant, but the three stories are not "above/below" each other; the geography would be false.
3. **One window, one year** — a locked lamp whose single scene changes; light the only transition. Too static for 43 s of TikTok, and three unrelated topics in one scene muddle.

**Chosen: 1.** Opening: *darkness and one pinhole* that widens into the crescent moon, the lamp's light. Ending: *pull out to the lamp on a table*.

## Logline and arc
*A paper lamp lights up over a night city, opens three small windows onto the day's tech news, and is left glowing on a table.*
Setup: the moon burns through, the city lights up, three lanterns descend. Development: a star rises (Astra) while a metronome slows (the pace debate); in a desert dusk the windows of a city light one by one (a gradual roll-out). Turn: QR codes multiply on a cold wall, **the lamp cuts out** (silence), a red seal lands: «احتيال»; the camera travels along to server towers whose red windows turn gold one by one. Ending: back to the city, the lamp goes dark and comes back, a red seal «تابِع» stamps, the camera pulls out to the lamp in a dark room.

## Benchmark
- **Commercial shadow-box lamps** (the object itself): learn the 6–9 layer value ladder, how a top spot throws soft shadows, how holes burn. Don't take any specific lamp design.
- **Silhouette animation (Reiniger's grammar)**: learn that pivot-jointed flat parts are enough to act (the metronome arm, a seal). Don't take figures or frames.

## Shot list
| # | Time | Framing / move | What | Why |
|---|---|---|---|---|
| 1 | 0.0–1.3 | Locked, full-bleed, black | one pinhole widens into a crescent moon | hook: a single point of light in the first second |
| 2 | 1.3–6.6 | Slow dolly in, nearly frontal | layers light up in a 0.4 s stagger, windows one by one; title + date strips grow; three lanterns descend on threads with their topics | the lamp turns on = the bulletin opens; the lanterns are the rundown |
| 3 | 6.6–7.45 | Near-plane curtain | two cut-paper halves meet, part on a new stack | chapter change |
| 4 | 7.45–16.5 | Tilt up then rack focus to the front | an eight-point star (Astra) slides up from behind violet hills and bursts; title strips; a paper metronome rises in front, its arm swinging then slowing | a reveal is light; the debate on pace is a beat being slowed |
| 5 | 16.5–26 | Lateral travel with depth parallax | desert dusk; a city on the horizon; three arched windows light with cut icons (bookings, appointments, shopping); the city's windows light one by one | journey into a new place; "gradual roll-out" shown as lights coming on |
| 6 | 26–32.3 | Locked → light change | cold wall, QR codes burning through and multiplying; flicker; **lamp off 30.0–30.5**; a red seal «احتيال» lands | the threat; silence before the turn |
| 7 | 32.3–36.0 | Lateral travel alongside | server towers, red windows turn gold one per beat; red seal slides away | the fix, red leaves for good |
| 8 | 36.0–36.5 | Light off | darkness, room tone | breath |
| 9 | 36.5–41.4 | Return to shot 2's framing | lanterns, each now with a cut tick; the closing strips; the red seal «تابِع» stamps on the word | echo of the opening |
| 10 | 41.4–43.25 | Pull out of the box | the lamp on a dark table, its spill on the wood | the box as keepsake |

Camera moves used: locked, dolly in, curtain, tilt up, rack focus, lateral travel, light-only change, return, pull-out.

## Beat sheet / cue map (120 BPM grid, cuts on beats; same section times as the first film)
| Section | Time | Music | Light |
|---|---|---|---|
| Intro | 0–7 | music box alone (D Hijaz), then felt-piano chord as the city lights | moon → layers → windows |
| Story 1 | 7–16.5 | celesta + harp arpeggio, ticks of a woodblock that slow with the metronome (13.5–15) | star burst at 8.0 |
| Story 2 | 16.5–26 | **a plucked oud-like solo** enters (the topic's place), hand-drum single strokes | sun low; windows on 19 / 19.5 / 20, city 21–25 |
| Story 3a | 26–30 | harp tremolo, detuned music-box notes, wind | QR flicker, accelerating |
| Lamp off | 30–30.5 | **room tone only** | black |
| Story 3b | 30.5–36 | small gong on the seal; then one celesta note per tower (in key) | red → gold |
| Breath | 36–36.5 | room tone only | off |
| Outro | 36.5–43.25 | music box theme returns; felt-piano chord on the seal (40.75); the last note rings into the pull-out | on, then spill |

## Sound design table
| Section | Ambience | Foley | Music |
|---|---|---|---|
| Intro | night city hum, crickets | switch click + rising shimmer, paper slide (lanterns), thread creak | music box → piano |
| Story 1 | night wind | curtain whoosh, card tap, burst chime, metronome ticks | celesta, harp |
| Story 2 | desert wind | paper slides, window chimes | oud solo, hand drum |
| Story 3 | street hum + wind | QR paper taps (scattered pans), lamp-off click, seal thump, card taps | harp, gong, celesta |
| Outro | room tone | switch, paper rustle, seal stamp, box-lid knock on the pull-out | music box, piano |

Mix: voice forward, music ducks ~6 dB under it, foley low; −14 LUFS.
