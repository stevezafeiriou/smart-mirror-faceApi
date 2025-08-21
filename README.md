# Face Emoji Installation (Vite + React 18)

A lightweight React app for an art installation that uses the webcam and `face-api.js` to recognize facial expressions and render **emoji fields** over a pure black backdrop. Everything runs **locally** in the browser; no data leaves the device.

> **Status:** stable & lean. Designed for fast startup, small bundle size, and resilient error handling.

## ✨ What you get

- **Expression → emoji field** mapping

  - `neutral` → ⭐/✨ twinkling stars
  - `happy` → 😀/😄/😊
  - `sad` → 😢/💧
  - `angry` → 😠/🔥
  - `fearful` → 😨/😰 (subtle stage shiver)
  - `surprised` → 😮/✨
  - `disgusted` → 🤢/🤮

- **Performance-first pipeline**

  - TinyFaceDetector (`face-api.js`) with tuned options
  - Downscaled hidden canvas (`willReadFrequently: true`) for detection
  - Throttled detection loop (\~10 fps by default)
  - Minimal DOM (≈40 animated emoji nodes)

- **Privacy & resilience**

  - Processing stays in-browser; **no uploads**
  - Clear fallbacks for denied/unsupported camera, missing models, and zero faces
  - Error Boundary with reset

- **Fast startup**

  - Vite + React 18
  - Heavy libs (face-api + models) are lazy-loaded **only after** webcam is ready

## 🗂 Directory structure

```
/index.html
/public/models/*              # face-api models you provide (served at /models)
/src/main.js
/src/App.js
/src/globalStyles.js
/src/hooks/useCamera.js
/src/hooks/useExpressions.js
/src/components/ErrorBoundary/index.js
/src/components/ErrorBoundary/ErrorBoundaryElements.js
/src/components/Camera/index.js
/src/components/Camera/CameraElements.js
/src/components/EmojiLayer/index.js
/src/components/EmojiLayer/EmojiLayerElements.js
/src/components/HUD/index.js
/src/components/HUD/HUDElements.js
/src/components/Loader/index.js
/src/components/Loader/LoaderElements.js
/scripts/get-models.js        # optional helper (best-effort)
/vite.config.js
/package.json
/README.md
```

## 🚀 Quick start

```bash
npm i
npm run dev
```

Open the printed local URL in a modern browser (HTTPS or `localhost`), allow camera access, and you’ll see the HUD (status/fps/expression) in the top-left with the emoji field in the background.

> If nothing shows, open DevTools → Console for concise diagnostics from the Error Boundary and hooks.

## 🔒 Privacy

- All work (camera frames, detection, classification, emoji rendering) happens in **your browser**.
- The app performs **no analytics** and makes **no network calls** besides loading face-api models from `/models`.
- We **do not** store or send any frames or metadata.

## 🧩 Architecture overview

```
User Media (getUserMedia) → <video hidden>
                 │
                 ▼
     Hidden HTMLCanvas (downscaled, willReadFrequently: true)
                 │
                 ▼
  face-api.js TinyFaceDetector + FaceExpressionNet
                 │
     dominant expression + box (largest face)
                 │
                 ▼
     EmojiLayer (40 particles, CSS twinkle)
```

- **App.js**

  - Starts webcam on mount
  - Lazily loads `Camera`, `EmojiLayer`, `HUD` inside a `<Suspense>` with `<Loader/>`
  - Wraps everything in `<ErrorBoundary>`

- **useCamera.js**

  - Requests webcam (`facingMode: 'user'`, low resolution for speed)
  - Exposes `status`, `dims`, and the `videoRef`
  - Cleans up tracks on unmount

- **useExpressions.js**

  - Dynamically `import('face-api.js')` **after** the video is ready
  - Loads models from `/models` **once** (cached)
  - Draws the current video frame into a **small hidden canvas** created with `{ willReadFrequently: true }`
  - Runs `detectSingleFace(...).withFaceExpressions()` on that small canvas
  - Throttles loop to keep CPU/GPU usage low
  - Emits `expression`, `faceBox`, `faceCenter`, `hasFace`, `fps`

- **EmojiLayer**

  - Renders a field of emojis matching the current expression (same layout for all expressions)
  - Uses CSS transforms & opacity for GPU-friendly animation

- **HUD**

  - Lightweight overlays showing status/fps/expression/video dims

## 📦 Dependencies

- `react`, `react-dom`
- `styled-components`
- `face-api.js` (lazy-loaded at runtime)

> Depending on your `face-api.js` build, you **may** also want `@tensorflow/tfjs-backend-webgl` for better performance (optional; increases bundle size).

## 📁 Models: where to place them

Put the model files in **`/public/models`** so they are served at `/models`. Required nets:

- `tiny_face_detector_model-weights_manifest.json` + shard(s) (e.g. `...-shard1.bin`)
- `face_landmark_68_model-weights_manifest.json` + shards
- `face_expression_model-weights_manifest.json` + shards

> **VERIFY:** Model **filenames/URLs vary** across `face-api.js` builds/forks. Confirm names against your package’s documentation. If a filename is off, you’ll see 404s in the Network tab or a model-load error in the console.

There’s a **best-effort** helper at `/scripts/get-models.js` used by `postinstall`. It attempts to fetch common model files, but:

- URLs change between forks/versions
- Binary shard names may differ

If downloads fail, **manually** place the correct files in `/public/models`.

## ⚙️ Performance knobs

Edit defaults in `/src/hooks/useExpressions.js`:

```js
// Lighter defaults (good for many laptops)
const defaultOpts = {
	fps: 10, // detection loop rate
	inputSize: 224, // TinyFaceDetector input size (↑ => better accuracy, slower)
	scoreThreshold: 0.6, // confidence threshold
	idleFrames: 20, // frames of no detections before falling back to 'neutral'
	captureSize: 256, // long-edge of the downscale canvas used for detection
};
```

**Recommended recipes**

- **Laggy / low-power device**

  - `fps: 8`
  - `inputSize: 192`
  - `captureSize: 192`
  - Keep particle count at **40** in `EmojiLayer`

- **High-end desktop**

  - `fps: 12–15`
  - `inputSize: 288`
  - `captureSize: 320`
  - Particle count **60–80** if you want denser fields

**Tip:** Install WebGL backend for TFJS if performance is CPU-bound:

```bash
npm i @tensorflow/tfjs-backend-webgl
```

The app will attempt to use WebGL when available; otherwise it falls back to CPU.

## 🧪 Manual test checklist

1. **Camera permission flow**

   - App prompts for camera; allowing it moves status to `ready`.

2. **Model load**

   - No 404s for `/models/*` in DevTools → Network.
   - Console may print: `[face-api] models loaded from /models`.

3. **Detection loop**

   - HUD shows non-zero `fps` (updates \~2x/sec).
   - With a face visible, `hasFace` turns true (expression no longer shows “(idle)”).

4. **Expression switching**

   - Smile (`happy`) → field switches to 😀/😄/😊.
   - Neutral face → ⭐/✨.
   - Try a “sad” face → 😢/💧.

5. **Idle fallback**

   - Cover camera or step away → after \~2 seconds, field returns to neutral stars.

6. **Cleanup**

   - Navigate away/refresh → camera LED turns off (tracks stopped).

7. **Error Boundary**

   - Temporarily rename a model file to force an error → clear message and Reset button appear.

---

## 🛠 Debugging

- **Quick console logs**: add `?debug=1` pattern if you wired it in `App.js`, or temporarily enable logs inside `useExpressions.js` where we update the dominant expression.
- **Canvas readback warning**:
  If you see _“Multiple readback operations… use willReadFrequently: true”_, we already address it by creating the 2D context with that option on a small hidden canvas.
- **OffscreenCanvas**:
  We **don’t** use `OffscreenCanvas` here because many `face-api.js` builds reject it as an input. Using a regular hidden `HTMLCanvasElement` avoids `toNetInput - expected media…` errors.

## 🔧 Troubleshooting

- **Permission denied**

  - Allow camera in site settings (click the lock icon in the address bar), then reload.

- **Camera unsupported**

  - Use a modern browser (Chrome/Edge/Firefox/Safari) over HTTPS or `localhost`.

- **Model 404 / load error**

  - Check `/public/models` filenames match your `face-api.js` version.
  - Open Network tab; make sure manifests and shard files return 200.

- **Slow / laggy**

  - Lower `fps`, `inputSize`, and `captureSize` (see Performance knobs).
  - Install `@tensorflow/tfjs-backend-webgl`.
  - Close other heavy tabs; ensure hardware acceleration is enabled in the browser.

- **“toNetInput - expected media…”**

  - Caused when passing unsupported media types (e.g. `OffscreenCanvas`) to face-api.
  - We use a **regular canvas** to prevent this. If you modified the code, pass only `<video>`, `<img>`, `<canvas>`, or a `tf.Tensor3D`.

## 🧠 Expression mapping (implementation notes)

- We use **`detectSingleFace(...).withFaceExpressions()`** for efficiency. If multiple faces are present, the largest/clearest face tends to dominate; for multi-face rendering, you’d switch to `detectAllFaces()` and render multiple fields or per-face overlays (out of scope here).
- Dominant expression is the **argmax** of the returned probability map. We apply a small confidence threshold (default `> 0.25`) to avoid flicker.
- When no faces are seen for `idleFrames`, the UI falls back to `neutral` (stars).

---

## ♿ Accessibility & UX

- Visuals are non-interactive and keyboard/mouse input is not required.
- The HUD is intentionally subtle and can be hidden if needed.
- The stage background is pure black to maximize emoji contrast.

---

## 🧱 Error handling

- **ErrorBoundary** wraps the app and exposes a **Reset** button.
- Hooks (`useCamera`, `useExpressions`) log concise messages with hints:

  - `getUserMedia` failures (permission denied / device not found)
  - Model loading failures (HTTP status, filename)
  - Runtime exceptions in the detection loop

- **Change emoji density**
  `/src/components/EmojiLayer/index.js` → `PARTICLE_COUNT` (default 40)

## 🌐 Browser support

- Works on current versions of **Chrome, Edge, Firefox, Safari**.
- Requires **HTTPS** or `http://localhost` for camera access.
- iOS Safari may require a **tap** before `video.play()`; the app attempts to handle this, but a user gesture may still be needed.

## ✅ Known limitations

- Expression classification is sensitive to lighting, occlusions, and angle.
- Multiple simultaneous faces are not fully handled (we use a single face path).
- Model hosting and filenames differ across `face-api.js` forks/versions.
  **VERIFY** your filenames/paths against the docs for the package/version you installed.

## 🔮 Future ideas (not implemented)

- Worker-based detection + `OffscreenCanvas` (once reliably supported by the face-api build in use)
- Adaptive quality (raise/lower `inputSize` & `fps` based on current frame time)
- Multi-face mode (cap at 2–3 with distinct emoji tinting)
- On-screen settings panel (toggle HUD, density, and thresholds)
- Recording mode (export a short WebM sequence of the emoji field; no raw camera frames)

## 📝 License & attribution

- You’re free to adapt this for your installation.
- `face-api.js` and any optional `@tensorflow/tfjs-*` packages are licensed by their authors. Check their repos for details.

## 🧷 Verification checklist (for installers)

- [ ] `/public/models/*` present; filenames match your `face-api.js` version (**VERIFY**).
- [ ] `npm run dev` starts with no 404s for `/models/*`.
- [ ] Camera permission flows; status becomes `ready`.
- [ ] HUD shows `fps > 0` and expression changes as you emote.
- [ ] With no face, field falls back to stars after \~2s.
- [ ] CPU/GPU usage acceptable at the chosen `fps`, `inputSize`, `captureSize` values.

If you hit any edge case, grab the console log snippet and your performance settings, and we can tune further.
