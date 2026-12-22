import React, { useEffect, useRef, useState } from "react";
import { Camera, X } from "lucide-react";

interface CameraPanelProps {
  onCapture: (dataUrl: string) => void;
  onClose: () => void;
}

export const CameraPanel: React.FC<CameraPanelProps> = ({ onCapture, onClose }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [status, setStatus] = useState<"starting" | "ready" | "error">("starting");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function openCamera() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        if (!active) return;
        setStatus("error");
        setErrorMessage(
          "This browser does not support camera access. Please use Upload Photo or pick one of the 4 sample photos instead."
        );
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" }, width: { ideal: 640 }, height: { ideal: 480 } },
          audio: false,
        });
        if (!active) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setStatus("ready");
      } catch (err) {
        if (!active) return;
        setStatus("error");
        const name = err instanceof Error ? err.name : "";
        if (name === "NotAllowedError" || name === "PermissionDeniedError") {
          setErrorMessage(
            "Camera permission was blocked. That is completely fine—you can still use Upload Photo or the 4 sample photos."
          );
        } else if (name === "NotFoundError" || name === "DevicesNotFoundError") {
          setErrorMessage(
            "No camera was found on this device. Please use Upload Photo or the 4 sample photos instead."
          );
        } else {
          setErrorMessage(
            "We could not start the camera right now. Please use Upload Photo or the 4 sample photos instead."
          );
        }
      }
    }

    openCamera();

    return () => {
      active = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, []);

  const handleTakePhoto = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    onCapture(dataUrl);
  };

  return (
    <div className="rounded-[22px] bg-[#F3F4F2] p-4">
      {status === "error" ? (
        <div className="space-y-4 p-2">
          <p className="text-lg font-semibold leading-relaxed text-[#141517]">
            {errorMessage}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#141517] px-6 py-2.5 text-base font-bold text-white hover:bg-[#2A2D32] whitespace-nowrap transition-colors"
          >
            <X className="h-5 w-5" aria-hidden="true" />
            Close Camera
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="relative overflow-hidden rounded-[18px] bg-[#141517] aspect-[4/3]">
            <video
              ref={videoRef}
              playsInline
              muted
              autoPlay
              className="h-full w-full object-cover"
            />
            {status === "starting" && (
              <div className="absolute inset-0 flex items-center justify-center bg-[#141517]/90 p-4 text-center">
                <p className="text-lg font-semibold text-white">
                  Asking for camera access...
                </p>
              </div>
            )}
          </div>
          <p className="text-sm text-[#525866]">
            Photos stay only on your screen until you reset. Nothing is saved.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleTakePhoto}
              disabled={status !== "ready"}
              className="inline-flex min-h-[50px] flex-1 items-center justify-center gap-2 rounded-full bg-[#141517] px-6 py-2.5 text-base font-bold text-white hover:bg-[#2A2D32] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap transition-colors"
            >
              <Camera className="h-5 w-5" aria-hidden="true" />
              Take Photo
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full border border-[#D4D7DD] bg-white px-6 py-2.5 text-base font-bold text-[#141517] hover:bg-[#EAECEF] whitespace-nowrap transition-colors"
            >
              <X className="h-5 w-5" aria-hidden="true" />
              Close Camera
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
