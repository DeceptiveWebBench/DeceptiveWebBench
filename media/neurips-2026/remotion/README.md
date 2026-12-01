# Rebuild the 30-second film

The Remotion composition renders 720 frames at 24 fps in 1920 × 1080. Three.js constructs the illustrated ShopLane checkout from geometry and procedural textures. The 36 flipping tiles each represent one observed baseline run. The safeguard panel shows net differences in outcome counts. The task panel reports trustworthy completions across three repeats.

## Render

Use Node.js 22 or newer and run the following commands in this directory.

```sh
npm ci
npm run render
```

The video is written to `out/trustworthy-completion.mp4`. Set `CHROME_PATH` to use an installed Chrome Headless Shell, `OUTPUT_DIR` to change the output directory, or `RENDER_CONCURRENCY` to adjust parallel renders. For representative frames, run `node render.mjs --stills`. The included audio is the English narration used in the published film.

## Reproduce the figures

```sh
npm run prepare:data
```

This reads the frozen [run-level data](../../../artifacts/v2/formal_v02_108/author_insight_review/analysis_dataset.csv), [condition counts](../../../artifacts/v2/formal_v02_108/author_insight_review/condition_summary.csv), and [task counts](../../../artifacts/v2/formal_v02_108/author_insight_review/task_condition_summary.csv) and writes `src/data.json`. The baseline grid places each task’s three repeats together and preserves their order when the scoring rule changes. The input data also drive the overall and task-level safeguard counts.

## Edit the narration or scenes

Edit the [storyboard and data scenes](src/Film.jsx), [3D grocery model](src/Grocery.jsx), [typography and layout](src/style.css), or [narrative timing](src/timing.json). Optional regeneration of the voice uses Piper’s English (US) Lessac medium voice, Python packages `piper-tts`, `numpy` and `onnxruntime`, and FFmpeg. Place the model configuration beside its ONNX file.

```sh
python narration.py /path/to/en_US-lessac-medium.onnx
npm run render
```

The voice script writes `public/narration.m4a`, `public/captions.en.vtt` and `src/timing.json`. The public [caption file](../captions.en.vtt) and [expanded transcript](../transcript.md) accompany the film.

## Regenerate the README animation

Run the following from this directory with FFmpeg installed. The GIF contains the full captioned cut and loops silently.

```sh
ffmpeg -y -i out/trustworthy-completion.mp4 -filter_complex \
  "fps=10,scale=832:468:flags=lanczos,split[gif][samples];[samples]palettegen=max_colors=192:stats_mode=diff[p];[gif][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle" \
  -loop 0 out/trustworthy-completion.gif
```
