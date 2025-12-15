import { useEffect, useRef, useState } from "react";
import QrScanner from "qr-scanner";

const QrScannerReader = ({ onResult }) => {
  const scanner = useRef(null);
  const videoEl = useRef(null);
  const qrBoxEl = useRef(null);
  const [qrOn, setQrOn] = useState(true);
  const [scanned, setScanned] = useState(false);

  const restartScanner = async () => {
    try {
      setScanned(false);
      if (scanner.current) {
        await scanner.current.start();
        setQrOn(true);
      }
    } catch (err) {
      console.error("Failed to restart scanner:", err);
      setQrOn(false);
    }
  };

  const onScanSuccess = (result) => {
    const data = result?.data;
    if (data && !scanned) {
      setScanned(true);
      scanner.current?.stop();
      setQrOn(false);
      onResult?.(data, restartScanner);
    }
  };

  useEffect(() => {
    if (videoEl.current && !scanner.current) {
      scanner.current = new QrScanner(videoEl.current, onScanSuccess, {
        preferredCamera: "environment",
        highlightScanRegion: true,
        highlightCodeOutline: true,
        overlay: qrBoxEl.current || undefined,
      });

      scanner.current
        .start()
        .then(() => setQrOn(true))
        .catch((err) => {
          console.error(err);
          setQrOn(false);
        });
    }
  }, []);

  return (
    <div className="relative mx-auto w-[430px] h-[100px] max-w-full sm:h-[20vw]">
      <video
        ref={videoEl}
        className="w-full h-full object-cover rounded-xl shadow-sm"
      />

      <div
        ref={qrBoxEl}
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
      >
        {!scanned && (
          <div
            className="px-3 py-2 border-2 border-dashed border-emerald-500 text-emerald-500 text-xs bg-white/60 rounded-md"
            style={{ transform: "scaleX(-1)" }}
          >
            Align QR code in the box
          </div>
        )}
      </div>
    </div>
  );
};

export default QrScannerReader;
