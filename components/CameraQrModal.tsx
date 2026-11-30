'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  X,
  Camera,
  RefreshCw,
  Zap,
  ZapOff,
  Image as ImageIcon,
  AlertCircle,
  Loader2,
  CheckCircle2,
  ScanLine,
} from 'lucide-react';
import jsQR from 'jsqr';

interface CameraQrModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCaptureQr: (file: File, decodedContent?: string) => void;
  onSelectGallery: () => void;
}

export default function CameraQrModal({
  isOpen,
  onClose,
  onCaptureQr,
  onSelectGallery,
}: CameraQrModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const nativeCameraInputRef = useRef<HTMLInputElement | null>(null);

  const [hasCamera, setHasCamera] = useState<boolean>(true);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [isTorchOn, setIsTorchOn] = useState(false);
  const [hasTorch, setHasTorch] = useState(false);
  const [isScanning, setIsScanning] = useState(true);
  const [detectedText, setDetectedText] = useState<string | null>(null);

  const stopStream = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsTorchOn(false);
  }, []);

  const handleCaptureFrame = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;

    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob((blob) => {
      if (!blob) return;
      const file = new File([blob], 'Camera_QR_Scan.png', { type: 'image/png' });
      stopStream();
      onCaptureQr(file, detectedText || undefined);
      onClose();
    }, 'image/png');
  }, [detectedText, onCaptureQr, onClose, stopStream]);

  // Decode QR from a snapped image file
  const decodeAndSubmitFile = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0);
            const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const code = jsQR(imgData.data, imgData.width, imgData.height);
            stopStream();
            onCaptureQr(file, code ? code.data : undefined);
            onClose();
            return;
          }
          stopStream();
          onCaptureQr(file, undefined);
          onClose();
        };
        img.src = reader.result as string;
      };
      reader.readAsDataURL(file);
    },
    [onCaptureQr, onClose, stopStream]
  );

  const handleNativeCameraSnap = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    decodeAndSubmitFile(file);
  };

  const startCamera = useCallback(async () => {
    stopStream();
    setCameraError(null);
    setDetectedText(null);
    setIsScanning(true);

    try {
      // Check if navigator.mediaDevices exists
      if (typeof window === 'undefined') return;

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error(
          'INSECURE_OR_UNSUPPORTED: Live streaming video requires HTTPS or localhost. On mobile phones over local Wi-Fi, tap "Snap with Phone Camera" below.'
        );
      }

      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: { ideal: facingMode },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute('playsinline', 'true');
        await videoRef.current.play();
      }

      // Check torch capability
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) {
        const capabilities = (videoTrack.getCapabilities?.() || {}) as { torch?: boolean };
        setHasTorch(Boolean(capabilities.torch));
      }

      setHasCamera(true);
      setCameraError(null);
    } catch (err: any) {
      console.warn('Camera access failed:', err);
      setHasCamera(false);

      let msg = 'Could not access device camera.';
      if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
        msg = 'Camera permission was denied. Tap the lock/tune icon in your browser URL bar to allow camera access, then tap Try Again.';
      } else if (err?.name === 'NotFoundError' || err?.name === 'DevicesNotFoundError') {
        msg = 'No camera or webcam hardware was detected on this device. You can snap a photo, upload an image, or test our demo QR below.';
      } else if (err?.message?.startsWith('INSECURE_OR_UNSUPPORTED')) {
        msg = 'Mobile browsers require HTTPS for live video streaming. Use "Snap with Phone Camera" below to take a picture directly.';
      } else if (err?.message) {
        msg = err.message;
      }
      setCameraError(msg);
    }
  }, [facingMode, stopStream]);

  // Handle instant demo malicious QR test for users without a camera
  const handleTestDemoQr = () => {
    const sampleCanvas = document.createElement('canvas');
    sampleCanvas.width = 320;
    sampleCanvas.height = 320;
    const ctx = sampleCanvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, 320, 320);
      ctx.fillStyle = '#101a3a';
      ctx.font = 'bold 15px sans-serif';
      ctx.fillText('DISCOM ELECTRICITY NOTICE', 20, 45);
      ctx.font = '13px monospace';
      ctx.fillText('Pay Bill: elect-officer92@axl', 20, 80);
      ctx.fillText('Amount Due: Rs 1,450', 20, 110);
      ctx.fillText('Notice: Disconnection tonight', 20, 140);
      ctx.fillText('Helpline: +91 98402 12349', 20, 170);
    }
    sampleCanvas.toBlob((blob) => {
      const file = new File([blob || ''], 'Demo_Electricity_Bill_QR.png', { type: 'image/png' });
      stopStream();
      onCaptureQr(
        file,
        'upi://pay?pa=elect-officer92@axl&pn=Electricity%20Department&am=1450&cu=INR&tn=Disconnection%20Bill%20Urgent'
      );
      onClose();
    }, 'image/png');
  };

  // QR code scanning loop
  useEffect(() => {
    if (!isOpen || !hasCamera) return;

    const scanFrame = () => {
      if (!isScanning) return;

      const video = videoRef.current;
      const canvas = canvasRef.current;

      if (video && canvas && video.readyState === video.HAVE_ENOUGH_DATA) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });

        if (ctx) {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: 'dontInvert',
          });

          if (code && code.data) {
            setIsScanning(false);
            setDetectedText(code.data);
            if (navigator.vibrate) {
              navigator.vibrate(80);
            }

            // Capture the image and submit
            canvas.toBlob((blob) => {
              if (blob) {
                const file = new File([blob], 'Scanned_QR.png', { type: 'image/png' });
                stopStream();
                onCaptureQr(file, code.data);
                onClose();
              }
            }, 'image/png');
            return;
          }
        }
      }

      animationFrameRef.current = requestAnimationFrame(scanFrame);
    };

    animationFrameRef.current = requestAnimationFrame(scanFrame);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [hasCamera, isOpen, isScanning, onCaptureQr, onClose, stopStream]);

  // Start / stop camera on modal open / close
  useEffect(() => {
    if (isOpen) {
      startCamera();
    } else {
      stopStream();
    }
    return () => stopStream();
  }, [isOpen, startCamera, stopStream]);

  const toggleTorch = async () => {
    if (!streamRef.current) return;
    const track = streamRef.current.getVideoTracks()[0];
    if (!track) return;
    try {
      const nextTorch = !isTorchOn;
      await (track as any).applyConstraints({
        advanced: [{ torch: nextTorch }],
      });
      setIsTorchOn(nextTorch);
    } catch {
      // Torch not supported on some platforms
    }
  };

  const switchCamera = () => {
    setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'));
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 bg-black/90 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Scan QR Code"
    >
      <div className="relative w-full h-full sm:h-[820px] sm:max-h-[92vh] sm:max-w-[430px] bg-black sm:rounded-[40px] flex flex-col overflow-hidden shadow-2xl">
        {/* Hidden Canvas for QR decoding and image capture */}
        <canvas ref={canvasRef} className="hidden" />

        {/* Hidden Native Camera Input (Works on all mobile phones over HTTP without HTTPS restrictions) */}
        <input
          ref={nativeCameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={handleNativeCameraSnap}
        />

        {/* Top Controls Bar */}
        <div className="absolute top-0 inset-x-0 z-30 p-4 flex items-center justify-between text-white bg-gradient-to-b from-black/80 to-transparent">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Scanner"
            className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center hover:bg-white/30 active:scale-95 transition-all text-white"
          >
            <X className="w-5 h-5" />
          </button>

          <span className="text-[15px] font-bold tracking-tight text-white/90">
            Scan QR Code
          </span>

          <div className="flex items-center gap-2">
            {hasTorch && (
              <button
                type="button"
                onClick={toggleTorch}
                aria-label="Toggle Flashlight"
                className={`w-10 h-10 rounded-full flex items-center justify-center backdrop-blur-md transition-all ${
                  isTorchOn ? 'bg-amber-400 text-black' : 'bg-white/20 text-white hover:bg-white/30'
                }`}
              >
                {isTorchOn ? <Zap className="w-5 h-5 fill-current" /> : <ZapOff className="w-5 h-5" />}
              </button>
            )}

            <button
              type="button"
              onClick={switchCamera}
              aria-label="Switch Camera"
              className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center hover:bg-white/30 active:scale-95 transition-all text-white"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Camera Viewport or Error Fallback */}
        <div className="relative flex-1 w-full bg-black flex items-center justify-center overflow-hidden">
          {hasCamera ? (
            <>
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className="w-full h-full object-cover"
              />

              {/* Viewfinder Target Reticle */}
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center p-6">
                <div className="relative w-64 h-64 sm:w-72 sm:h-72 rounded-3xl border-2 border-white/40 shadow-[0_0_0_9999px_rgba(0,0,0,0.55)] flex items-center justify-center overflow-hidden">
                  {/* Corner accents */}
                  <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-[#4648d4] rounded-tl-xl" />
                  <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-[#4648d4] rounded-tr-xl" />
                  <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-[#4648d4] rounded-bl-xl" />
                  <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-[#4648d4] rounded-br-xl" />

                  {/* Animated laser scanning line */}
                  <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-[#6063ee] to-transparent shadow-[0_0_12px_#6063ee] animate-bounce" />

                  {detectedText && (
                    <div className="absolute inset-0 bg-[#101a3a]/80 backdrop-blur-xs flex flex-col items-center justify-center text-white p-4 text-center">
                      <CheckCircle2 className="w-10 h-10 text-emerald-400 mb-2" />
                      <span className="text-[14px] font-bold">QR Detected!</span>
                      <p className="text-[11px] text-white/80 line-clamp-2 mt-1 font-mono">
                        {detectedText}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="p-6 text-center text-white space-y-4 max-w-sm">
              <div className="w-14 h-14 rounded-full bg-white/10 flex items-center justify-center mx-auto text-amber-400">
                <AlertCircle className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-[17px] font-bold">Live Stream Unavailable</h3>
                <p className="text-[12px] text-white/70 leading-relaxed mt-1">
                  {cameraError}
                </p>
              </div>

              {/* Action buttons for camera alternatives */}
              <div className="pt-2 space-y-2.5">
                <button
                  type="button"
                  onClick={() => nativeCameraInputRef.current?.click()}
                  className="w-full min-h-[46px] rounded-full bg-white text-black text-[13px] font-bold flex items-center justify-center gap-2 hover:bg-neutral-100 shadow-md active:scale-[0.98] transition-all"
                >
                  <Camera className="w-4 h-4" />
                  <span>Open Phone Camera (Snap QR)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectGallery();
                  }}
                  className="w-full min-h-[44px] rounded-full bg-[#CCD5FF] text-[#101438] text-[13px] font-bold flex items-center justify-center gap-2 hover:bg-[#C0CCFE] active:scale-[0.98] transition-all"
                >
                  <ImageIcon className="w-4 h-4" />
                  <span>Choose QR Image from Gallery</span>
                </button>

                <button
                  type="button"
                  onClick={handleTestDemoQr}
                  className="w-full min-h-[44px] rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[13px] font-bold flex items-center justify-center gap-2 hover:bg-amber-500/30 active:scale-[0.98] transition-all"
                >
                  <ScanLine className="w-4 h-4" />
                  <span>Test Demo Scam QR (Disconnection Notice)</span>
                </button>

                <button
                  type="button"
                  onClick={startCamera}
                  className="w-full text-center text-[12px] text-white/60 hover:text-white pt-1 transition-colors flex items-center justify-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Try Live Camera Again</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Shutter & Gallery Bar */}
        <div className="p-6 pb-8 bg-gradient-to-t from-black via-black/80 to-transparent flex flex-col items-center gap-4 z-30">
          <p className="text-[12px] text-white/70 text-center">
            Point camera at any UPI QR or tap shutter to inspect with Gemini AI
          </p>

          <div className="flex items-center justify-between w-full max-w-[320px] px-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onSelectGallery();
              }}
              aria-label="Upload QR from Gallery"
              className="flex flex-col items-center gap-1 text-white/80 hover:text-white transition-colors"
            >
              <div className="w-11 h-11 rounded-full bg-white/15 flex items-center justify-center">
                <ImageIcon className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-medium">Gallery</span>
            </button>

            {/* Main Shutter Button (Triggers native camera snap if web stream is unsupported) */}
            <button
              type="button"
              onClick={hasCamera ? handleCaptureFrame : () => nativeCameraInputRef.current?.click()}
              aria-label="Capture & Scan Frame"
              className="relative w-18 h-18 rounded-full border-4 border-white flex items-center justify-center active:scale-90 transition-transform bg-transparent group"
            >
              <div className="w-14 h-14 rounded-full bg-white group-hover:bg-[#e1e0ff] transition-colors" />
            </button>

            <button
              type="button"
              onClick={switchCamera}
              aria-label="Flip Camera"
              className="flex flex-col items-center gap-1 text-white/80 hover:text-white transition-colors"
            >
              <div className="w-11 h-11 rounded-full bg-white/15 flex items-center justify-center">
                <RefreshCw className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-medium">Flip</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
