export interface PreparedImage {
  dataUrl: string;
  base64: string;
  mimeType: "image/jpeg";
  width: number;
  height: number;
  approxKB: number;
}

const MAX_DIMENSION = 640;
const JPEG_QUALITY = 0.72;

export function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load this image. Please try another photo."));
    img.src = src;
  });
}

/**
 * Resizes an image on an in-memory canvas to keep uploads fast and reliable
 * on slow computers and phones. Nothing is saved to disk or localStorage.
 */
export async function shrinkImageToJpeg(src: string): Promise<PreparedImage> {
  const img = await loadImageElement(src);

  const naturalWidth = img.naturalWidth || img.width;
  const naturalHeight = img.naturalHeight || img.height;

  if (!naturalWidth || !naturalHeight) {
    throw new Error("This image appears to be empty. Please choose a different photo.");
  }

  let targetWidth = naturalWidth;
  let targetHeight = naturalHeight;

  if (targetWidth > MAX_DIMENSION || targetHeight > MAX_DIMENSION) {
    const scale = MAX_DIMENSION / Math.max(targetWidth, targetHeight);
    targetWidth = Math.max(1, Math.round(targetWidth * scale));
    targetHeight = Math.max(1, Math.round(targetHeight * scale));
  }

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Your browser could not prepare this picture. Please try a different browser.");
  }

  // Fill white behind transparent PNGs before encoding as JPEG
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, targetWidth, targetHeight);
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  const dataUrl = canvas.toDataURL("image/jpeg", JPEG_QUALITY);
  const commaIdx = dataUrl.indexOf(",");
  if (commaIdx === -1) {
    throw new Error("Could not prepare this picture. Please try again.");
  }

  const base64 = dataUrl.slice(commaIdx + 1);
  const approxKB = Math.round((base64.length * 3) / 4 / 1024);

  return {
    dataUrl,
    base64,
    mimeType: "image/jpeg",
    width: targetWidth,
    height: targetHeight,
    approxKB,
  };
}
