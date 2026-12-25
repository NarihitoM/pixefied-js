<p align="center">
  <img src="https://raw.githubusercontent.com/NarihitoM/pixefied-js/main/assets/logo.png" alt="pixefied" width="100%" />
</p>

# pixefied

Lightweight, zero-dependency JavaScript/TypeScript SDK for **pixefied** — converts images into structured visual analytics, ML classifications, similarity scores, and deterministic scene descriptions built for **non-vision (text-only) AI models**.

## Install

```bash
npm install pixefied
```

## Quick Start

```ts
import { PixefiedClient } from "pixefied";

const client = new PixefiedClient();
const result = await client.analyze("./sample.png");

console.log(result.description);
console.log(result.toPrompt({ format: "markdown" }));
```

## Supported Inputs (No Local File Needed)

Pass images directly from backend APIs, browsers, URLs, or disk:

```ts
await client.analyze(req.file.buffer);
await client.analyze(file);
await client.analyze("https://example.com/photo.jpg");
await client.analyze("data:image/png;base64,...");
await client.analyze("./sample.png");
```

## Train & Classify Custom Labels

```ts
const model = await client.train([
  { label: "character_a", image: "./a1.png" },
  { label: "character_b", image: "./b1.png" },
]);

const prediction = await client.analyze("./test.png", {
  preset: "custom",
  customModel: model,
});
```

## Compare Two Images

```ts
const diff = await client.compare("./img1.png", "./img2.png");
console.log(diff.similarity, diff.likelyDuplicate);
```

## Output Format

### `analyze()` JSON Response

```json
{
  "meta": {
    "width": 640,
    "height": 640,
    "format": "jpeg",
    "aspectRatio": "1:1",
    "imageType": "photo",
    "brightness": "balanced",
    "sharpness": "sharp",
    "dominantColors": [
      { "hex": "#1b3249", "name": "charcoal", "ratio": 0.298 },
      { "hex": "#dadddf", "name": "white", "ratio": 0.282 },
      { "hex": "#7cb3e4", "name": "sky blue", "ratio": 0.26 },
      { "hex": "#4199b1", "name": "teal", "ratio": 0.161 }
    ]
  },
  "labels": [
    { "name": "seashore", "confidence": 0.297, "source": "onnx-general" },
    { "name": "sandbar", "confidence": 0.1786, "source": "onnx-general" },
    { "name": "promontory", "confidence": 0.1383, "source": "onnx-general" }
  ],
  "objects": [
    {
      "name": "person",
      "confidence": 0.9154,
      "region": "bottom-center",
      "box": { "x": 363, "y": 276, "width": 106, "height": 331 }
    },
    {
      "name": "backpack",
      "confidence": 0.3298,
      "region": "center",
      "box": { "x": 388, "y": 337, "width": 63, "height": 96 }
    }
  ],
  "text": {
    "fullText": "",
    "blocks": []
  },
  "description": "A balanced, sharp square photo (640x640, 1:1) classified as seashore (30%), sandbar (18%), promontory (14%). Detected objects: 1 person (bottom-center), 1 backpack (center). Dominant colors: charcoal, white, sky blue.",
  "timingMs": 420
}
```

### `toPrompt()` Formats (for Non-Vision LLMs)

**`markdown` (default):**

```text
[Image Analysis]
- Summary: A balanced, sharp square photo (640x640, 1:1) classified as seashore (30%), sandbar (18%), promontory (14%). Detected objects: 1 person (bottom-center), 1 backpack (center). Dominant colors: charcoal, white, sky blue.
- Type: photo (640x640, balanced, sharp)
- Labels: seashore (30%), sandbar (18%), promontory (14%)
- Objects: person (92%, bottom-center), backpack (33%, center)
- Dominant Colors: charcoal (#1b3249, 30%), white (#dadddf, 28%), sky blue (#7cb3e4, 26%), teal (#4199b1, 16%)
```

**`compact`:**

```text
IMG[photo 640x640 balanced/sharp] | LABELS[seashore (30%), sandbar (18%), promontory (14%)] | OBJECTS[person (92%, bottom-center), backpack (33%, center)] | COLORS[charcoal (#1b3249, 30%), white (#dadddf, 28%), sky blue (#7cb3e4, 26%), teal (#4199b1, 16%)]
```

**`xml`:**

```xml
<image_analysis>
  <summary>A balanced, sharp square photo (640x640, 1:1) classified as seashore (30%), sandbar (18%), promontory (14%). Detected objects: 1 person (bottom-center), 1 backpack (center). Dominant colors: charcoal, white, sky blue.</summary>
  <meta type="photo" width="640" height="640" brightness="balanced" sharpness="sharp" />
  <labels>seashore (30%), sandbar (18%), promontory (14%)</labels>
  <objects>person (92%, bottom-center), backpack (33%, center)</objects>
  <colors>charcoal (#1b3249, 30%), white (#dadddf, 28%), sky blue (#7cb3e4, 26%), teal (#4199b1, 16%)</colors>
</image_analysis>
```

### `compare()` Response

```json
{
  "similarity": 0.9642,
  "colorSimilarity": 0.9815,
  "structureSimilarity": 0.941,
  "likelyDuplicate": true
}
```

## Build & Publish

```bash
npm install
npm run typecheck
npm run build
npm test
npm publish --access public
```
