import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Check, Copy, X } from "lucide-react";

interface QrModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const QrModal: React.FC<QrModalProps> = ({ isOpen, onClose }) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copied, setCopied] = useState(false);

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}${window.location.pathname}`
      : "";

  useEffect(() => {
    if (!isOpen || !shareUrl) return;
    let cancelled = false;
    QRCode.toDataURL(shareUrl, {
      width: 300,
      margin: 2,
      color: {
        dark: "#141517",
        light: "#FFFFFF",
      },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl("");
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, shareUrl]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#141517]/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-[28px] bg-white p-7 text-[#141517] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-[#525866]">Mobile access</p>
            <h2 id="qr-modal-title" className="mt-0.5 text-2xl font-extrabold text-[#141517]">
              Open on Phone
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close QR code window"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-[#F3F4F2] text-[#141517] hover:bg-[#E5E7EB] transition-colors"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-3 text-base leading-relaxed text-[#525866]">
          Scan this code with a phone camera to open the exhibition on its own. It does not control this computer.
        </p>

        <div className="mt-5 flex justify-center rounded-[22px] bg-[#F3F4F2] p-5">
          {qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt="QR code to open this exhibition app on a phone"
              width={240}
              height={240}
              className="h-[220px] w-[220px] rounded-xl bg-white p-2 sm:h-[240px] sm:w-[240px]"
            />
          ) : (
            <div className="flex h-[220px] w-[220px] items-center justify-center text-center text-base font-semibold text-[#525866]">
              Generating QR code...
            </div>
          )}
        </div>

        <div className="mt-4 rounded-2xl bg-[#F3F4F2] px-4 py-3">
          <p className="break-all font-mono text-xs text-[#141517]">{shareUrl}</p>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full bg-[#141517] px-5 py-2.5 text-base font-bold text-white hover:bg-[#2A2D32] whitespace-nowrap transition-colors"
          >
            {copied ? (
              <>
                <Check className="h-5 w-5" aria-hidden="true" />
                Link Copied
              </>
            ) : (
              <>
                <Copy className="h-5 w-5" aria-hidden="true" />
                Copy Link
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#D9F99D] px-6 py-2.5 text-base font-bold text-[#141517] hover:bg-[#BEF264] whitespace-nowrap transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
