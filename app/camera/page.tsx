'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useDiagnosis } from '@/context/DiagnosisContext';
import { BakingIcon, SewingIcon, GardeningIcon, CameraIcon } from '@/components/Icons';

const SAMPLES = [
  {
    id: 'baking',
    label: 'Baking Fail',
    img: 'data:image/svg+xml;utf8,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 400 300\' fill=\'none\'%3E%3Crect width=\'400\' height=\'300\' rx=\'16\' fill=\'%23FAF2EB\'/%3E%3Cpath d=\'M100 180h200v40H100z\' fill=\'%23E5CBB2\'/%3E%3Cpath d=\'M110 180c40-15 70-15 90 0s50 15 90 0v-30H110v30z\' fill=\'%238C4F2B\'/%3E%3Cpath d=\'M200 135c-20 0-30 10-30 10h60s-10-10-30-10z\' fill=\'%23FAF2EB\' opacity=\'0.6\'/%3E%3Ctext x=\'200\' y=\'250\' fill=\'%238C4F2B\' font-family=\'sans-serif\' font-size=\'16\' font-weight=\'bold\' text-anchor=\'middle\'%3ESunken Baking Fail%3C/text%3E%3C/svg%3E',
    desc: 'Sunken Cake Center',
    icon: <BakingIcon size={14} className="mb-1 text-amber-500" />
  },
  {
    id: 'sewing',
    label: 'Sewing Fail',
    img: 'data:image/svg+xml;utf8,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 400 300\' fill=\'none\'%3E%3Crect width=\'400\' height=\'300\' rx=\'16\' fill=\'%23FAF2EB\'/%3E%3Cpath d=\'M120 70l160 160M280 230c-20 20-50 0-70-20s-20-40 0-60 40-10 60 10\' stroke=\'%233F7A5C\' stroke-width=\'4\' stroke-linecap=\'round\' fill=\'none\'/%3E%3Cpath d=\'M120 70c5-5 10 5 10 5\' stroke=\'%238C4F2B\' stroke-width=\'2\' fill=\'none\'/%3E%3Ctext x=\'200\' y=\'250\' fill=\'%232B1F1A\' font-family=\'sans-serif\' font-size=\'16\' font-weight=\'bold\' text-anchor=\'middle\'%3ETangled Sewing Fail%3C/text%3E%3C/svg%3E',
    desc: "Bird's Nest Threads",
    icon: <SewingIcon size={14} className="mb-1 text-indigo-500" />
  },
  {
    id: 'gardening',
    label: 'Gardening Fail',
    img: 'data:image/svg+xml;utf8,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 400 300\' fill=\'none\'%3E%3Crect width=\'400\' height=\'300\' rx=\'16\' fill=\'%23FAF2EB\'/%3E%3Cpath d=\'M150 170h100l-15 50h-70l-15-50z\' fill=\'%238C4F2B\'/%3E%3Cpath d=\'M170 170c-5-20-15-30-25-30M200 170c0-25-10-35-15-35M230 170c10-20 5-30-5-30\' stroke=\'%233F7A5C\' stroke-width=\'4\' stroke-linecap=\'round\' fill=\'none\'/%3E%3Ctext x=\'200\' y=\'250\' fill=\'%238C4F2B\' font-family=\'sans-serif\' font-size=\'16\' font-weight=\'bold\' text-anchor=\'middle\'%3ELeggy Seedlings Fail%3C/text%3E%3C/svg%3E',
    desc: 'Leggy Seedlings',
    icon: <GardeningIcon size={14} className="mb-1 text-emerald-500" />
  }
];

export default function CameraPage() {
  const router = useRouter();
  const diagnosis = useDiagnosis();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [cameraActive, setCameraActive] = useState(false);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState('');
  const [stream, setStream] = useState<MediaStream | null>(null);

  // Initialize camera stream
  const startCamera = async () => {
    try {
      setCameraError('');
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        setCameraActive(true);
      }
    } catch (error) {
      setCameraActive(false);
      setCameraError('Camera access unavailable (using file upload mode)');
    }
  };

  useEffect(() => {
    startCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const takePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth || 640;
        canvasRef.current.height = videoRef.current.videoHeight || 480;
        context.drawImage(videoRef.current, 0, 0, canvasRef.current.width, canvasRef.current.height);
        const photoUrl = canvasRef.current.toDataURL('image/jpeg');
        setCapturedPhoto(photoUrl);
        diagnosis.setCurrentPhoto(photoUrl);
        
        // Stop camera stream
        if (stream) {
          stream.getTracks().forEach((track) => track.stop());
          setStream(null);
        }
        setCameraActive(false);
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const rawPhotoUrl = reader.result as string;

        // Compress image client-side to max 1024px for fast AI Vision payloads
        const img = new Image();
        img.onload = () => {
          const maxDim = 1024;
          let w = img.width;
          let h = img.height;
          if (w > maxDim || h > maxDim) {
            if (w > h) {
              h = Math.round((h * maxDim) / w);
              w = maxDim;
            } else {
              w = Math.round((w * maxDim) / h);
              h = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, w, h);
            const compressedUrl = canvas.toDataURL('image/jpeg', 0.82);
            setCapturedPhoto(compressedUrl);
            diagnosis.setCurrentPhoto(compressedUrl);
          } else {
            setCapturedPhoto(rawPhotoUrl);
            diagnosis.setCurrentPhoto(rawPhotoUrl);
          }
        };
        img.src = rawPhotoUrl;
        
        // Stop camera stream
        if (stream) {
          stream.getTracks().forEach((track) => track.stop());
          setStream(null);
        }
        setCameraActive(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const selectSample = (imgUrl: string, categoryId: string) => {
    setCapturedPhoto(imgUrl);
    diagnosis.setCurrentPhoto(imgUrl);
    diagnosis.setCurrentCategory(categoryId);
    
    // Stop camera stream
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
    setCameraActive(false);
  };

  const retakePhoto = () => {
    setCapturedPhoto(null);
    diagnosis.setCurrentPhoto(null);
    startCamera();
  };

  const proceedToCategory = () => {
    if (capturedPhoto) {
      router.push('/category');
    }
  };

  return (
    <div className="w-full h-full flex flex-col bg-slate-950 text-white relative">
      <canvas ref={canvasRef} className="hidden" />
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileUpload}
        accept="image/*"
        className="hidden"
      />

      {/* Header */}
      <div className="px-4 py-4 flex items-center justify-between border-b border-slate-900 bg-slate-950 shrink-0">
        <button onClick={() => router.back()} className="text-xl font-bold p-1 text-slate-400 hover:text-white">
          ←
        </button>
        <h1 className="text-md font-bold uppercase tracking-wider text-slate-200">Capture Fail</h1>
        <button 
          onClick={() => fileInputRef.current?.click()}
          className="text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg font-semibold text-slate-200"
        >
          Upload File
        </button>
      </div>

      {/* Viewfinder Area */}
      <div className="flex-1 relative overflow-hidden bg-black flex items-center justify-center">
        {cameraActive && !capturedPhoto ? (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="w-full h-full object-cover"
            />
            {/* Overlay grid overlay */}
            <div className="absolute inset-0 border-[20px] border-black/40 flex items-center justify-center pointer-events-none">
              <div className="w-full h-full border border-white/20 rounded-lg relative">
                <div className="absolute inset-0 grid grid-cols-3 grid-rows-3">
                  <div className="border-r border-b border-white/10" />
                  <div className="border-r border-b border-white/10" />
                  <div className="border-b border-white/10" />
                  <div className="border-r border-b border-white/10" />
                  <div className="border-r border-b border-white/10" />
                  <div className="border-b border-white/10" />
                </div>
              </div>
            </div>
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/80 text-xs bg-black/60 px-3 py-1 rounded-full text-center">
              Position project failure in grid
            </div>
          </>
        ) : capturedPhoto ? (
          <div className="w-full h-full flex flex-col bg-slate-900 relative">
            <img src={capturedPhoto} alt="Captured preview" className="w-full h-full object-contain" />
            <div className="absolute top-3 left-3 bg-blue-600 text-white text-[10px] font-bold px-2 py-1 rounded-md shadow-md uppercase">
              Photo Loaded
            </div>
          </div>
        ) : (
          <div className="text-center p-6 space-y-5 w-full max-w-xs animate-fade-in">
            <div className="w-16 h-16 bg-slate-900 rounded-full flex items-center justify-center mx-auto border border-slate-800 text-slate-300">
              <CameraIcon size={32} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-200">{cameraError || 'Camera Off'}</h3>
              <p className="text-xs text-slate-400 mt-1">Upload a photo from your files or select a sample below.</p>
            </div>
            
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-all shadow-md text-sm"
            >
              Browse Gallery / Files
            </button>
          </div>
        )}
      </div>

      {/* Control Drawer / Mock triggers */}
      <div className="bg-slate-900 border-t border-slate-800 px-5 py-6 shrink-0 space-y-4">
        {capturedPhoto ? (
          <div className="flex gap-4">
            <button
              onClick={retakePhoto}
              className="flex-1 bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-200 font-bold py-3.5 rounded-xl transition-colors text-sm"
            >
              Retake / Clear
            </button>
            <button
              onClick={proceedToCategory}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl shadow-lg transition-colors text-sm"
            >
              Continue
            </button>
          </div>
        ) : (
          <>
            {/* Quick Actions */}
            {cameraActive && (
              <div className="flex justify-center items-center py-2">
                <button
                  onClick={takePhoto}
                  className="w-16 h-16 rounded-full bg-white hover:scale-105 active:scale-95 border-4 border-slate-300 flex items-center justify-center transition-all shadow-lg"
                >
                  <div className="w-12 h-12 rounded-full border-2 border-slate-950 bg-white" />
                </button>
              </div>
            )}

            {/* Test Sample Drawer */}
            <div>
              <p className="text-[10px] font-bold text-slate-400 tracking-wider uppercase mb-2">Or select a demo fail</p>
              <div className="grid grid-cols-3 gap-2">
                {SAMPLES.map((sample) => (
                  <button
                    key={sample.id}
                    onClick={() => selectSample(sample.img, sample.id)}
                    className="bg-slate-950 hover:bg-slate-800 rounded-lg p-2 text-left border border-slate-800 transition-colors flex flex-col items-center justify-center text-center hover:scale-[1.03]"
                  >
                    {sample.icon}
                    <span className="text-[10px] font-bold text-white block truncate">{sample.label}</span>
                    <span className="text-[9px] text-slate-400 mt-0.5 block truncate max-w-full">{sample.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
