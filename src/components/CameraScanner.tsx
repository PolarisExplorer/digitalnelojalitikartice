import React, { useEffect, useRef, useState } from 'react';
import { Camera, Flashlight, SwitchCamera, X } from 'lucide-react';
import type { IScannerControls } from '@zxing/browser';
import { createConfiguredReader, mapZXingFormat, type ScanResult } from '../utils/scanner';

interface CameraScannerProps {
  onScan: (result: ScanResult) => void;
  onClose: () => void;
}

export const CameraScanner: React.FC<CameraScannerProps> = ({ onScan, onClose }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const controlsRef = useRef<IScannerControls | null>(null);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [deviceIndex, setDeviceIndex] = useState(0);
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const reader = createConfiguredReader();
    setTorchSupported(false);
    setTorchOn(false);

    async function startCamera() {
      setError(null);
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          setError('Vaš pregledač ne podržava pristup kameri ili nije otvoren preko HTTPS-a.');
          return;
        }

        if (!videoRef.current) return;

        const handleDecode = (result: { getText(): string; getBarcodeFormat(): number } | undefined) => {
          if (result && active) {
            active = false;
            controlsRef.current?.stop();
            onScan({
              text: result.getText(),
              format: mapZXingFormat(result.getBarcodeFormat())
            });
          }
        };

        let controls: IScannerControls;
        if (deviceIndex === 0) {
          // Prefer main rear camera with ideal resolution for reliable iOS/Android autofocus
          controls = await reader.decodeFromConstraints(
            {
              audio: false,
              video: {
                facingMode: { ideal: 'environment' },
                width: { ideal: 1280 },
                height: { ideal: 720 }
              }
            },
            videoRef.current,
            (result) => handleDecode(result)
          );
        } else {
          const videoInputs = await navigator.mediaDevices
            .enumerateDevices()
            .then((list) => list.filter((d) => d.kind === 'videoinput'));
          if (!active) return;
          setDevices(videoInputs);
          const selectedDeviceId = videoInputs[deviceIndex % Math.max(videoInputs.length, 1)]?.deviceId;
          controls = await reader.decodeFromVideoDevice(
            selectedDeviceId,
            videoRef.current,
            (result) => handleDecode(result)
          );
        }

        if (!active) {
          controls.stop();
          return;
        }
        controlsRef.current = controls;

        // Refresh device list after permission is granted so labels/count are populated
        const videoInputs = await navigator.mediaDevices
          .enumerateDevices()
          .then((list) => list.filter((d) => d.kind === 'videoinput'));
        if (active) {
          setDevices(videoInputs);
          const stream = videoRef.current?.srcObject as MediaStream | null;
          const track = stream?.getVideoTracks()[0];
          const caps = track?.getCapabilities?.() as (MediaTrackCapabilities & { torch?: boolean }) | undefined;
          setTorchSupported(Boolean(caps?.torch && controls.switchTorch));
        }
      } catch (err) {
        if (!active) return;
        const msg =
          err instanceof Error && err.name === 'NotAllowedError'
            ? 'Pristup kameri je odbijen. Dozvolite kameru u podešavanjima pregledača.'
            : 'Nije moguće pokrenuti kameru. Proverite dozvole ili učitajte sliku iz galerije.';
        setError(msg);
      }
    }

    void startCamera();

    return () => {
      active = false;
      controlsRef.current?.stop();
      controlsRef.current = null;
    };
  }, [deviceIndex, onScan]);

  const handleToggleTorch = async () => {
    if (!controlsRef.current?.switchTorch) return;
    const next = !torchOn;
    try {
      await controlsRef.current.switchTorch(next);
      setTorchOn(next);
    } catch {
      // Ignore unsupported torch runtime errors
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black text-white flex flex-col">
      <div className="pt-safe px-4 pb-3 flex items-center justify-between bg-black/70 backdrop-blur-md z-10">
        <div className="flex items-center gap-2">
          <Camera className="w-5 h-5 text-blue-400" />
          <span className="font-semibold text-base">Skeniraj bar-kod ili QR kod</span>
        </div>
        <div className="flex items-center gap-2">
          {torchSupported && (
            <button
              type="button"
              onClick={handleToggleTorch}
              className={`p-2.5 rounded-full transition ${
                torchOn ? 'bg-amber-400 text-slate-950' : 'bg-white/15 hover:bg-white/25'
              }`}
              aria-label={torchOn ? 'Isključi blic' : 'Uključi blic'}
            >
              <Flashlight className="w-5 h-5" />
            </button>
          )}
          {devices.length > 1 && (
            <button
              type="button"
              onClick={() => setDeviceIndex((i) => i + 1)}
              className="p-2.5 rounded-full bg-white/15 hover:bg-white/25 transition"
              aria-label="Promeni kameru"
            >
              <SwitchCamera className="w-5 h-5" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="p-2.5 rounded-full bg-white/15 hover:bg-white/25 transition"
            aria-label="Zatvori skener"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="relative flex-1 flex items-center justify-center overflow-hidden">
        <video
          ref={videoRef}
          className="w-full h-full object-cover"
          playsInline
          muted
          autoPlay
        />

        {/* Viewfinder overlay */}
        {!error && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center p-6">
            <div className="w-72 h-44 sm:w-80 sm:h-48 rounded-3xl border-2 border-white/90 shadow-[0_0_0_9999px_rgba(0,0,0,0.48)] relative">
              <div className="absolute inset-x-4 top-1/2 h-0.5 bg-red-500/80 animate-pulse" />
            </div>
            <p className="mt-6 text-sm text-white/90 bg-black/60 px-4 py-2 rounded-full text-center">
              Usmerite kameru ka bar-kodu ili QR kodu kartice
            </p>
          </div>
        )}

        {error && (
          <div className="absolute inset-0 flex items-center justify-center p-6 bg-slate-950/90">
            <div className="max-w-sm text-center space-y-4">
              <p className="text-sm text-red-300 leading-relaxed">{error}</p>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-2xl bg-white text-slate-900 text-sm font-semibold"
              >
                Nazad
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
