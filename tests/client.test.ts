import { describe, expect, it } from "vitest";
import { DEFAULT_BASE_URL, PixefiedClient, formatPrompt } from "../src/index.js";
import type { AnalysisResultData } from "../src/types.js";

const mockResult: AnalysisResultData = {
  meta: {
    width: 1280,
    height: 720,
    format: "png",
    aspectRatio: "16:9",
    imageType: "illustration",
    brightness: "light",
    sharpness: "sharp",
    dominantColors: [
      { hex: "#38bdf8", name: "sky blue", ratio: 0.55 },
      { hex: "#f5f5f5", name: "white", ratio: 0.45 },
    ],
  },
  labels: [{ name: "anime character", confidence: 0.92, source: "custom-hog-knn" }],
  objects: [],
  text: { fullText: "", blocks: [] },
  description:
    "A light, sharp landscape illustration (1280x720, 16:9) classified as anime character (92%). Dominant colors: sky blue, white.",
  timingMs: 24,
};

describe("pixefied npm SDK", () => {
  it("formats markdown, xml, compact, and json prompts", () => {
    expect(formatPrompt(mockResult, { format: "markdown" })).toContain("[Image Analysis]");
    expect(formatPrompt(mockResult, { format: "xml" })).toContain("<image_analysis>");
    expect(formatPrompt(mockResult, { format: "compact" })).toContain("IMG[illustration 1280x720");
    expect(JSON.parse(formatPrompt(mockResult, { format: "json" }))).toEqual(mockResult);
  });

  it("calls analyze endpoint using default baseUrl and attaches toPrompt helper", async () => {
    let calledUrl = "";
    const fakeFetch: typeof fetch = async (input) => {
      calledUrl = String(input);
      return new Response(JSON.stringify(mockResult), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    };

    const client = new PixefiedClient({
      fetchImpl: fakeFetch,
    });

    const result = await client.analyze("data:image/png;base64,AAAA");
    expect(calledUrl).toBe(`${DEFAULT_BASE_URL}/api/analyze`);
    expect(result.meta.imageType).toBe("illustration");
    expect(result.toPrompt({ format: "compact" })).toContain("anime character (92%)");
  });
});
