import * as tf from "@tensorflow/tfjs";
import * as mobilenet from "@tensorflow-models/mobilenet";
import type { LocalAnalysisResult, ModeStatusItem } from "../types";
import { loadImageElement } from "./imageUtils";

let cachedModel: mobilenet.MobileNet | null = null;
let loadingPromise: Promise<mobilenet.MobileNet> | null = null;
let backendPrepared = false;

async function ensureBackend(): Promise<void> {
  if (backendPrepared) return;
  try {
    await tf.setBackend("webgl");
    await tf.ready();
  } catch {
    // Old PCs without WebGL fall back cleanly to CPU
    await tf.setBackend("cpu");
    await tf.ready();
  }
  backendPrepared = true;
}

async function getOrLoadModel(): Promise<mobilenet.MobileNet> {
  if (cachedModel) return cachedModel;
  if (loadingPromise) return loadingPromise;

  loadingPromise = (async () => {
    await ensureBackend();
    // Fixed pretrained compact model for fast loading on old PCs and phones
    const loaded = await mobilenet.load({ version: 2, alpha: 0.5 });
    cachedModel = loaded;
    return loaded;
  })().catch((err) => {
    loadingPromise = null;
    throw err;
  });

  return loadingPromise;
}

export function isLocalModelReady(): boolean {
  return cachedModel !== null;
}

export async function classifyWithLocalModel(
  imageDataUrl: string,
  onStatus?: (message: string) => void
): Promise<LocalAnalysisResult> {
  const started = performance.now();

  if (!cachedModel) {
    onStatus?.("Loading the on-device recognition model (first time only)...");
  }
  const model = await getOrLoadModel();

  onStatus?.("Turning picture into numbers and matching patterns...");
  const img = await loadImageElement(imageDataUrl);
  const raw = await model.classify(img, 3);

  const predictions = raw.slice(0, 3).map((item) => {
    const cleanLabel = item.className.split(",")[0]?.trim() || item.className;
    const pct = Math.max(0, Math.min(100, Math.round(item.probability * 100)));
    return {
      label: cleanLabel,
      probability: item.probability,
      percent: pct,
    };
  });

  const top = predictions[0]?.percent ?? 0;
  const second = predictions[1]?.percent ?? 0;
  const gap = top - second;

  let isUncertain = false;
  let uncertaintyReason = "";
  if (top < 70) {
    isUncertain = true;
    uncertaintyReason = `Top score is ${top}%, which is below 70%.`;
  } else if (predictions.length >= 2 && gap <= 15) {
    isUncertain = true;
    uncertaintyReason = `The top two guesses are close (${top}% vs ${second}%).`;
  }

  const elapsed = Number(((performance.now() - started) / 1000).toFixed(1));

  return {
    kind: "local",
    isDemo: false,
    predictions,
    isUncertain,
    uncertaintyReason,
    durationSeconds: elapsed,
  };
}

export async function testLocalModelStatus(): Promise<ModeStatusItem> {
  const started = performance.now();
  try {
    const model = await getOrLoadModel();
    const dummy = tf.zeros([224, 224, 3], "int32");
    try {
      await model.classify(dummy as unknown as tf.Tensor3D, 1);
    } finally {
      dummy.dispose();
    }
    const elapsed = Number(((performance.now() - started) / 1000).toFixed(1));
    return {
      ok: true,
      message: "Local Mode loaded and ran a test picture on this device.",
      responseTimeSeconds: elapsed,
    };
  } catch (err) {
    const elapsed = Number(((performance.now() - started) / 1000).toFixed(1));
    const detail =
      err instanceof Error && err.message
        ? err.message
        : "Could not load the on-device model.";
    return {
      ok: false,
      message: `Local Mode failed: ${detail} Try refreshing or check your internet once to download the model.`,
      responseTimeSeconds: elapsed,
    };
  }
}
