import { useEffect, useRef, useState } from "react";
import QrScanner from "qr-scanner";
import Swal from 'sweetalert2';

const QrScannerReader = ({ onResult }) => {
  const scanner = useRef(null);
  const videoEl = useRef(null);
  const qrBoxEl = useRef(null);
  const [qrOn, setQrOn] = useState(true);

  const onScanSuccess = (result) => {
    const data = result?.data;
    if (data) {
      onResult?.(data);
    }
  };

  const onScanFail = (err) => {
    console.log(err);
  };

  useEffect(() => {
    if (videoEl.current && !scanner.current) {
      scanner.current = new QrScanner(videoEl.current, onScanSuccess, {
        onDecodeError: onScanFail,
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

    return () => {
      scanner.current?.stop();
      scanner.current = null;
    };
  }, []);

  useEffect(() => {
    if (!qrOn) {
      Swal.fire({
        title: 'Camera Access Blocked',
        text: "Camera is blocked or not accessible. Please allow camera in your browser permissions and reload.",
        icon: 'warning',
        confirmButtonColor: '#000000'
      });
    }
  }, [qrOn]);

  return (
    <div
      className="
        relative mx-auto 
        w-[430px] h-[100px]
        max-w-full 
        sm:h-[20vw]
      "
    >
      <video
        ref={videoEl}
        className="w-full h-full object-cover rounded-xl shadow-sm"
      />

      <div
        ref={qrBoxEl}
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
      >
        {!videoEl.current && (
          <div
            className="
              px-3 py-2 
              border-2 border-dashed border-emerald-500 
              text-emerald-500 text-xs 
              bg-white/60 
              rounded-md
            "
          >
            Align QR code in the box
          </div>
        )}
      </div>
    </div>
  );
};

export default QrScannerReader;
