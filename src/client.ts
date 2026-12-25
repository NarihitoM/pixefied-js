import type {
  AnalysisResult,
  AnalysisResultData,
  AnalyzeCallOptions,
  CompareResult,
  CustomModelData,
  HealthResult,
  ImageInput,
  PixefiedClientOptions,
  PromptOptions,
  TrainSampleInput,
} from "./types.js";
import { formatPrompt } from "./formatter.js";

export const DEFAULT_BASE_URL = "https://pixefied-server.vercel.app";

function bytesToBase64(bytes: Uint8Array): string {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength).toString("base64");
  }
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]!);
  }
  return btoa(binary);
}

async function serializeImageInput(input: ImageInput): Promise<string> {
  if (typeof input === "string") {
    if (input.startsWith("http://") || input.startsWith("https://") || input.startsWith("data:")) {
      return input;
    }
    const { readFile } = await import("node:fs/promises");
    const fileBytes = await readFile(input);
    return `data:application/octet-stream;base64,${fileBytes.toString("base64")}`;
  }
  if (input instanceof Uint8Array) {
    return `data:application/octet-stream;base64,${bytesToBase64(input)}`;
  }
  if (input instanceof ArrayBuffer) {
    return `data:application/octet-stream;base64,${bytesToBase64(new Uint8Array(input))}`;
  }
  const bytes = new Uint8Array(await input.arrayBuffer());
  return `data:application/octet-stream;base64,${bytesToBase64(bytes)}`;
}

export class PixefiedClient {
  private readonly baseUrl: string;
  private readonly apiKey?: string;
  private readonly defaultPreset: NonNullable<PixefiedClientOptions["preset"]>;
  private readonly defaultTasks: NonNullable<PixefiedClientOptions["tasks"]>;
  private readonly defaultTopK: number;
  private readonly defaultMinConfidence: number;
  private customModel?: CustomModelData;
  private readonly fetchImpl: typeof fetch;

  constructor(options?: PixefiedClientOptions) {
    this.baseUrl = (options?.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, "");
    this.apiKey = options?.apiKey;
    this.defaultPreset = options?.preset ?? "general";
    this.defaultTasks = options?.tasks ?? ["analytics", "classify", "detect"];
    this.defaultTopK = options?.topK ?? 5;
    this.defaultMinConfidence = options?.minConfidence ?? 0.25;
    this.customModel = options?.customModel;
    this.fetchImpl = options?.fetchImpl ?? fetch;
  }

  setCustomModel(model: CustomModelData): void {
    this.customModel = model;
  }

  async health(): Promise<HealthResult> {
    return this.request<HealthResult>("/api/health", "GET");
  }

  async analyze(image: ImageInput, options?: AnalyzeCallOptions): Promise<AnalysisResult> {
    const serialized = await serializeImageInput(image);
    const data = await this.request<AnalysisResultData>("/api/analyze", "POST", {
      image: serialized,
      preset: options?.preset ?? this.defaultPreset,
      tasks: options?.tasks ?? this.defaultTasks,
      topK: options?.topK ?? this.defaultTopK,
      minConfidence: options?.minConfidence ?? this.defaultMinConfidence,
      customModel: options?.customModel ?? this.customModel,
      promptFormat: options?.promptFormat ?? "markdown",
    });

    return {
      ...data,
      toPrompt(promptOptions?: PromptOptions): string {
        return formatPrompt(data, promptOptions);
      },
    };
  }

  async compare(imageA: ImageInput, imageB: ImageInput): Promise<CompareResult> {
    const [serializedA, serializedB] = await Promise.all([
      serializeImageInput(imageA),
      serializeImageInput(imageB),
    ]);
    return this.request<CompareResult>("/api/compare", "POST", {
      imageA: serializedA,
      imageB: serializedB,
    });
  }

  async train(samples: TrainSampleInput[], k = 3): Promise<CustomModelData> {
    const serializedSamples = await Promise.all(
      samples.map(async (sample) => ({
        label: sample.label,
        image: await serializeImageInput(sample.image),
      })),
    );
    const response = await this.request<{ model: CustomModelData }>("/api/train", "POST", {
      samples: serializedSamples,
      k,
    });
    this.customModel = response.model;
    return response.model;
  }

  private async request<T>(path: string, method: "GET" | "POST", body?: unknown): Promise<T> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (this.apiKey) {
      headers["X-API-Key"] = this.apiKey;
    }

    const response = await this.fetchImpl(`${this.baseUrl}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Pixefied API error (${response.status}): ${errorText}`);
    }

    return (await response.json()) as T;
  }
}
