import { useEffect, useState } from "react";
import QRCode from "qrcode";

interface ShareModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  code: string;
}

export default function ShareModal({
  open,
  onClose,
  title,
  code,
}: ShareModalProps) {
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [copied, setCopied] = useState(false);

  const shareUrl = `${window.location.origin}/r/${code}`;

  useEffect(() => {
    if (!open) return;
    let active = true;
    QRCode.toDataURL(shareUrl, {
      width: 240,
      margin: 2,
      color: { dark: "#18181B", light: "#FFFFFF" },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl("");
      });
    return () => {
      active = false;
    };
  }, [open, shareUrl]);

  if (!open) return null;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback handled silently if clipboard is blocked
    }
  }

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `Vote live on "${title}" (Code: ${code}): ${shareUrl}`
  )}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-[1px] p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm bg-white border border-[#E7E5E4] rounded-2xl p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-[#18181B]">
              Share Poll
            </h2>
            <p className="text-xs text-[#57534E] mt-0.5">
              Anyone with the link or room code can vote without logging in.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share dialog"
            className="w-8 h-8 rounded-lg border border-[#E7E5E4] text-[#57534E] hover:text-[#18181B] hover:bg-[#FAF9F6] cursor-pointer text-sm"
          >
            &times;
          </button>
        </div>

        <div className="flex flex-col items-center bg-[#FAF9F6] border border-[#E7E5E4] rounded-xl p-4 gap-3">
          {qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt={`QR code for poll ${code}`}
              className="w-44 h-44 rounded-lg border border-[#E7E5E4] bg-white p-1"
            />
          ) : (
            <div className="w-44 h-44 rounded-lg border border-[#E7E5E4] bg-white flex items-center justify-center text-xs text-[#78716C]">
              Generating QR...
            </div>
          )}

          <div className="flex items-center gap-2">
            <span className="text-xs text-[#57534E]">Room code</span>
            <span className="font-code text-sm font-semibold tracking-wider text-[#0F766E] bg-[#F0FDFA] border border-[#99F6E4] px-2.5 py-0.5 rounded-md">
              {code}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            readOnly
            value={shareUrl}
            aria-label="Poll share link"
            className="flex-1 h-9 px-3 text-xs font-code bg-[#FAF9F6] border border-[#E7E5E4] rounded-lg text-[#18181B]"
          />
          <button
            type="button"
            onClick={handleCopy}
            className="h-9 px-3.5 text-xs font-medium text-white bg-[#18181B] rounded-lg hover:bg-[#27272A] cursor-pointer shrink-0"
          >
            {copied ? "Copied" : "Copy"}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="h-9 inline-flex items-center justify-center text-xs font-medium text-[#0F766E] bg-[#F0FDFA] border border-[#99F6E4] rounded-lg hover:bg-[#CCFBF1] transition-colors"
          >
            WhatsApp
          </a>
          {qrDataUrl && (
            <a
              href={qrDataUrl}
              download={`votexrank-${code}-qr.png`}
              className="h-9 inline-flex items-center justify-center text-xs font-medium text-[#18181B] bg-white border border-[#E7E5E4] rounded-lg hover:bg-[#F5F5F4] transition-colors"
            >
              Download QR
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
