# SGE AI Video Studio Workflow (`/Volumes/HP_P500/ResolveStudio`)

> **Purpose:** Documents how we transcribe, audit, clean, brand, and master promotional & training videos using DaVinci Resolve, Faster-Whisper, Pillow, and FFmpeg so any future video task follows the proven zero-bug pipeline.

---

## 1. Studio Directory Layout (`/Volumes/HP_P500/ResolveStudio`)
- `raw/` — Unedited camera & screen recordings (e.g., `raw/super profile/{1,2,3,4}.mov`)
- `assets/graphics/` — Transparent `1920x1080` RGBA overlays, channel branding frames, B-roll cards, start/end slates
- `assets/sfx/` — Synthesized UI SFX (`sfx_whoosh.wav`, `sfx_pop.wav`, `sfx_ding.wav`, `sfx_sub.wav`, `sfx_intro_cinematic.wav`)
- `assets/music/` — Royalty-free generated backing tracks (`bg_business_groove.wav`, 120 BPM)
- `exports/` — Final mastered MP4 deliverables (`-14 LUFS`, `1920x1080`, `60 fps`)
- `cache/` — Whisper JSON transcripts, build scripts, and frame verification JPGs
- `mcp/` — Custom MCP server (`server.py`, Python 3.14 venv with `mcp`, `faster-whisper`, `opentimelineio`, `pillow`, `numpy`)
- **DaVinci Resolve Utility Script:** `~/Library/Application Support/Blackmagic Design/DaVinci Resolve/Fusion/Scripts/Utility/SGE_Auto_Assemble.py`

---

## 2. Proven Technical Rules & Gotchas (Never Repeat These!)
1. **Faster-Whisper on Python 3.14 + `.mov`:** Passing `.mov` directly to `WhisperModel.transcribe()` fails in `PyAV` (`metadata_errors="ignore"`). Always extract `16 kHz` mono `f32le` PCM via `/opt/homebrew/bin/ffmpeg` into a `numpy.float32` array first.
2. **Silence & Glitch Auditing:** Run `ffmpeg ... -af "silencedetect=noise=-28dB:d=0.35"` PLUS `word_timestamps=True` on suspicious windows to spot:
   - Duplicate retakes / broken player screens (`Error 153`)
   - Internal pauses, `"ugh"` / half-word stumbles, and tail-end recording clicks
   - Spoken misswords (can be patched with the speaker's own clean word from elsewhere in the recording using `atempo` + micro-fades while keeping video untouched).
3. **FFmpeg `overlay` Freeze-Frame Trap:** When overlaying `-loop 1` PNGs, **always add `:shortest=1`** inside `overlay=0:0:shortest=1:enable='...'` so clips don't pad out to the loop duration.
4. **FFmpeg `zoompan` Vibration Trap:** Never use `zoompan` on slow pushes over crisp typography/borders (`zoompan` quantizes `x/y` to integer pixels and causes visible vibration, and `-loop 1` multiplies frame count). Instead, render eased motion graphics frames (`60 fps` RGBA via Pillow) piped directly into `ffmpeg -f rawvideo`.
5. **macOS Font Glyph Gotcha:** `Arial Bold.ttf` lacks the `₹` rupee symbol (renders tofu boxes `□`). Use `Rs.` in Pillow overlays or explicitly load a Devanagari/Unicode font that includes `U+20B9`.
6. **DaVinci Resolve Free IPC Limit:** External `dvr.scriptapp("Resolve")` calls are restricted in Resolve Free; trigger assembly from inside Resolve via **Workspace -> Scripts -> Utility -> `SGE_Auto_Assemble`**.
7. **Audio Mastering Target:** High-pass (`85 Hz`), voice compression (`-20 dB`, `3:1`), music sidechain-ducked under voice, SFX layered by timeline timestamp, finalized with `loudnorm=I=-14:TP=-1.5:LRA=11`.
