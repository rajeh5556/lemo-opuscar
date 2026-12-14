# أبرز الأخبار التقنية | 12 ديسمبر 2026 — Tabletop App Flythrough

Vertical 1080×1920, 30 fps, Arabic voice (ElevenLabs, Rawi, eleven_v4: the files already recorded for the lantern film, used at their natural speed). The film is timed to the voice, not the other way round.

## Idea
The day's news is a route across one sunlit desk. A small pixel courier (a round robot with a satchel, one warm orange against the cool lilac mat) pops up from the "today's tech" feed card and carries the day's three stories to three app cards. At each stop the card's interface comes alive and says the news. At the end the camera pulls back over the whole desk and the cards take a bow.

## Three structures considered
1. **The courier's round (chosen).** One character travels card to card and something changes at each stop: feed → model console → chat app + map → QR scanner → server tower → curtain call. It is the clearest for a digest: one stop per story and one route the viewer can follow.
2. **Two halves of the desk.** New features (OpenAI, Meta) on the left and threats (Google, Microsoft) on the right, the courier crossing the middle. It is good for contrast, but in a 9:16 frame the two halves never share the screen until the end.
3. **One notification grows into a desk.** A macro on a single bell icon, pulling out to reveal more and more cards. It is elegant, but the first story arrives late and the 50 s budget is tight.

Structure 1 wins: each news item owns a station, and the vertical frame suits a zigzag route that runs away from the camera (stations further back read higher on screen).

## Desk layout (zigzag in depth, portrait)
- **S0 Feed** (front, centre): a phone card "TODAY · أبرز الأخبار" listing three headline rows with icons. A tent card beside it: «أبرز الأخبار التقنية» / «ملخص سريع | 12 ديسمبر 2026».
- **S1 Model console** (back-left): a dark-headed console card "MODEL RELEASE · إطلاق نموذج", header «GPT-6.3 Astra». An eight-pointed star sticker pops out (Astra). A "pace" slider rises out of the card and its knob is eased back (the debate about pacing advanced models).
- **S2 Muse** (back-right): a phone card with a chat app «Muse» and a small Saudi map card beside it. A pin pops on the map; three task bubbles type in (الحجوزات · المواعيد · التسوق), each with a tiny voxel icon (calendar, clock, bag) that hops out.
- **S3 QR scanner** (further back-left): a phone card with a camera viewfinder over a printed QR poster card. A red voxel warning triangle slams down (red = trouble), the screen banner drops «تحذير أمني عاجل · غوغل», and the QR cracks into debris.
- **S4 Server tower** (further back-right): a stacked "SERVERS" tower with red windows (vulnerable). A Data run of bright patch cubes from a small «تحديث طارئ · مايكروسوفت» card; the drawers slide, and the windows turn green one by one.
- **Open desk** in the middle back: room for the closing title card.

## Shot list (one take; times = voice)
| t (s) | Voice | Camera | Action |
|---|---|---|---|
| 0.0–1.0 | — | falls onto the desk, lands on beat 1 | the mat, the tent card, the feed phone |
| 1.0–7.1 | v1 | macro glide around the feed + tent | the courier pops up on beat 1; three headline rows tick in; badges 01 02 03 |
| 7.4 | — | whip, low, after the courier's hops | the courier hops to S1 |
| 8.0–20.8 | v2 | rise to 60° over the console, slow orbit | star pops (Astra) and glows; «GPT-6.3 Astra» types; pace slider rises, knob eased back; pill «01 إطلاق» |
| 21.0 | — | whip right | hop to S2 |
| 21.5–31.8 | v3 | macro on the chat phone, then rise over the map | pin pops on Riyadh; three bubbles + voxel icons; pill «02 السعودية» |
| 32.0 | — | whip back-left | hop to S3 |
| 32.5–39.0 | v4 (1st half) | low, then shake on the slam | QR viewfinder, red triangle slams, banner, debris; pill «03 احتيال QR» |
| 39.0–45.0 | v4 (2nd half) | ride along with the data run to S4 | patch cubes run; windows red → green; ding |
| 45.3–53 | v5 | pull back over the whole desk | curtain call: each station hops once; the closing card drops in open space: «تابع الحساب» + «جديد التقنية يومياً» with a follow button pressed on a downbeat |

## Words on screen
- On cards only keywords, names and numbers (two-line heads: English mono caps over Arabic bold), all at 55–70° when meant to be read.
- Subtitles: the spoken Arabic in a quiet ink bar, one line per cue, split at phrase boundaries using the ElevenLabs word timings. The bar sits at about y 1330–1440 (above the TikTok caption and buttons), and the camera's vertical offset keeps subjects higher.
- TikTok safe zone: important things within x 100–930, y 230–1480.

## Look
- Palette: "lilac and violet" (paper #e7e4f3, accent #6b4ce6, support apricot / sky / lemon), red only for the warning and the vulnerable windows, green only for the patch. The courier is apricot.
- Fonts: JetBrains Mono (labels), Inter heavy (Latin), IBM Plex Sans Arabic (Arabic: the third role, which both fall back to).
- No real logos: company names appear as words only.

## Sound
120 BPM, D major: marimba + vibraphone, plucked bass, soft kick, claps, shaker, a quiet pad; ducked about 16 dB under the voice and lifted in the gaps (the opening fall, the whips, the curtain call). Foley for every action: pop, hop tick, landing thump, typing clicks, slam with a crumble, ding, whooshes sized by camera speed.

## Risks
- WebGL here is software (SwiftShader): use few sub-frames per frame, and keep depth of field light.
- Arabic print on canvases must be set RTL and checked in close-ups.
