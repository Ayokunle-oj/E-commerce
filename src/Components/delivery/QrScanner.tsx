import { useEffect, useRef, useState } from "react";
import { Button } from "../Ui/Button";
import { createQrReader } from "./qrSupport";
import "./qrScanner.css";

interface QrScannerProps {
  onResult: (value: string) => void;
  onCancel: () => void;
}

/** Opens the back camera and reads one QR code. Always stops the camera when it closes. */
function QrScanner({ onResult, onCancel }: QrScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const onResultRef = useRef(onResult);
  const [message, setMessage] = useState("Starting the camera…");

  useEffect(() => {
    onResultRef.current = onResult;
  });

  useEffect(() => {
    let stopped = false;
    let reading = false;
    let timer = 0;
    let stream: MediaStream | null = null;

    (async () => {
      try {
        const read = await createQrReader();
        const media = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
          audio: false,
        });
        if (stopped) {
          media.getTracks().forEach((t) => t.stop());
          return;
        }
        stream = media;
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = media;
        await video.play();
        setMessage("Point the camera at the QR code");
        timer = window.setInterval(async () => {
          if (stopped || reading) return;
          reading = true;
          try {
            const value = await read(video);
            if (value && !stopped) {
              stopped = true;
              window.clearInterval(timer);
              onResultRef.current(value);
            }
          } catch {
            /* a frame that cannot be read is skipped */
          } finally {
            reading = false;
          }
        }, 250);
      } catch {
        if (!stopped) {
          setMessage("We couldn't open the camera. Allow camera access, or type the code instead.");
        }
      }
    })();

    return () => {
      stopped = true;
      window.clearInterval(timer);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  return (
    <div className="qr-scanner">
      <video ref={videoRef} className="qr-scanner__video" playsInline muted />
      <p className="qr-scanner__message" role="status">
        {message}
      </p>
      <Button variant="secondary" size="sm" onClick={onCancel}>
        Cancel
      </Button>
    </div>
  );
}

export default QrScanner;
