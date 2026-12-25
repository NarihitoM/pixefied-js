export type ImageInput = string | Uint8Array | ArrayBuffer | Blob;

export type ImageType = "photo" | "screenshot" | "document" | "illustration" | "graphic";
export type BrightnessLevel = "dark" | "balanced" | "light";
export type SharpnessLevel = "blurry" | "soft" | "sharp";
export type AnalysisTask = "analytics" | "classify" | "detect" | "ocr";
export type ModelPreset = "general" | "anime" | "custom";
export type PromptFormat = "markdown" | "xml" | "compact" | "json";

export interface ColorSwatch {
  hex: string;
  name: string;
  ratio: number;
}

export interface AnalysisMeta {
  width: number;
  height: number;
  format: string;
  aspectRatio: string;
  imageType: ImageType;
  brightness: BrightnessLevel;
  sharpness: SharpnessLevel;
  dominantColors: ColorSwatch[];
}

export interface LabelPrediction {
  name: string;
  confidence: number;
  source: string;
}

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DetectedObject {
  name: string;
  confidence: number;
  region: string;
  box: BoundingBox;
}

export interface OcrBlock {
  text: string;
  confidence: number;
  region: string;
}

export interface OcrResult {
  fullText: string;
  blocks: OcrBlock[];
}

export interface AnalysisResultData {
  meta: AnalysisMeta;
  labels: LabelPrediction[];
  objects: DetectedObject[];
  text: OcrResult;
  description: string;
  timingMs: number;
  prompt?: string;
}

export interface PromptOptions {
  format?: PromptFormat;
  includeColors?: boolean;
  includeText?: boolean;
  maxTextLength?: number;
}

export interface AnalysisResult extends AnalysisResultData {
  toPrompt(options?: PromptOptions): string;
}

export interface CompareResult {
  similarity: number;
  colorSimilarity: number;
  structureSimilarity: number;
  likelyDuplicate: boolean;
}

export interface CustomSampleVector {
  label: string;
  vector: number[];
}

export interface CustomModelData {
  version: number;
  algorithm: "hog-color-knn";
  k: number;
  samples: CustomSampleVector[];
  centroids: Record<string, number[]>;
}

export interface TrainSampleInput {
  label: string;
  image: ImageInput;
}

export interface PixefiedClientOptions {
  baseUrl?: string;
  apiKey?: string;
  preset?: ModelPreset;
  tasks?: AnalysisTask[];
  topK?: number;
  minConfidence?: number;
  customModel?: CustomModelData;
  fetchImpl?: typeof fetch;
}

export interface AnalyzeCallOptions {
  preset?: ModelPreset;
  tasks?: AnalysisTask[];
  topK?: number;
  minConfidence?: number;
  customModel?: CustomModelData;
  promptFormat?: PromptFormat;
}

export interface HealthResult {
  service: string;
  status: string;
  runtime: string;
  endpoints: string[];
}
