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

## Build & Publish

```bash
npm install
npm run typecheck
npm run build
npm test
npm publish --access public
```
