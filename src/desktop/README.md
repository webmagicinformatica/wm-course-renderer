# Desktop recorder

Records a lab on a real Linux desktop: it types, clicks and opens the browser while the narration plays. The teaching
rules are in wm-lms `docs/lab-rules.md`.

- `lab_01_1.py`: the example lab. `BEATS` holds the narration and what happens on screen; `ZOOM` holds the close-ups.
- `slides.html`: the explanation slides. `logo.js` is a copy of `src/labvideo/logo.js`.
- `reset_01_1.sh`: puts the recording machine back to its starting state. It refuses to run anywhere else.
- `record.py <lab> voice | take --fast | take | edit`: narration, a quick test run with a picture of every step, the
  real recording, then cuts, zooms, voice and captions. Run `edit` with the Python that has numpy and soundfile.

The recording machine needs XFCE on display `:1` at 1920x1080, xdotool, wmctrl, ffmpeg, ImageMagick, Chromium, and the
packages in `requirements.txt`. The files sit together in `~/rec`, with `src/voice.py` in the home folder.

The capture starts a few seconds before the recorder's clock. `edit` measures that from the first slide change and
corrects it, so the second scene of a lab must be a slide.
