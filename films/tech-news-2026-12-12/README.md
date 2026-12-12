# أبرز الأخبار التقنية | 12 ديسمبر 2026 — فيديو عمودي 1080×1920

| الملف | الدور |
|---|---|
| `TREATMENT.md` | المعالجة الإخراجية: الهيكل، اللقطات، الإيقاع، الصوت |
| `timeline.js` | مصدر التوقيت الوحيد (120 BPM) — الصورة والصوت يقرآن منه |
| `engine.js` | محرك نمط Dark Tech Keynote معدّل لمقاس 9:16 |
| `film.js` | المشاهد: المقدمة، الأخبار الثلاثة، الخاتمة، المنطقة الآمنة، النص العربي RTL |
| `main.js`, `index.html`, `fonts/` | صفحة العرض والخطوط |
| `script.json` | أسطر التعليق وتوقيتها (يقرؤها mix.py والترجمة) |
| `voiceover_script.txt` | نص التعليق لـ ElevenLabs |
| `mix.py` | موسيقى أصلية + مؤثرات + الصوت (إن وُجد في `voice/`) |
| `build.sh` | أمر واحد للإخراج الكامل |

## التشغيل
```sh
sh plugin/skills/lemo-opuscar/scripts/setup.sh deps      # مرة واحدة، من جذر المستودع
# (اختياري) ضع ملفات ElevenLabs: films/tech-news-2026-12-12/voice/v1.mp3 … v5.mp3
sh films/tech-news-2026-12-12/build.sh                   # → tech-news-2026-12-12.mp4
```
يتطلب ffmpeg 7 أو أحدث (للخطوة الأخيرة mux.sh).
