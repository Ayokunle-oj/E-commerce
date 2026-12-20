// Reading a QR code from the camera. Chrome and Edge have a built-in reader (BarcodeDetector).
// Every other browser (Safari, Firefox) falls back to the small jsQR library, loaded only when needed.
interface DetectorLike {
  detect(source: CanvasImageSource): Promise<{ rawValue: string }[]>;
}
interface DetectorCtor {
  new (options?: { formats?: string[] }): DetectorLike;
}

const getDetector = () =>
  (window as unknown as { BarcodeDetector?: DetectorCtor }).BarcodeDetector;

/** True when the browser can open a camera at all. It needs https (or localhost). */
export const canScanQr = () =>
  typeof navigator !== "undefined" && !!navigator.mediaDevices?.getUserMedia;

export type QrReader = (video: HTMLVideoElement) => Promise<string | null>;

export async function createQrReader(): Promise<QrReader> {
  const Detector = getDetector();
  if (Detector) {
    const detector = new Detector({ formats: ["qr_code"] });
    return async (video) => (await detector.detect(video))[0]?.rawValue ?? null;
  }

  const { default: jsQR } = await import("jsqr");
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const MAX_WIDTH = 640; // smaller frames are read faster and just as well
  return async (video) => {
    if (!ctx || !video.videoWidth) return null;
    const scale = Math.min(1, MAX_WIDTH / video.videoWidth);
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
    return jsQR(frame.data, frame.width, frame.height)?.data ?? null;
  };
}
