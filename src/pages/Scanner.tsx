import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../context/AuthContext';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, CheckCircle2, XCircle, Info } from 'lucide-react';

interface ScannedStudent {
  studentId: string;
  name: string;
  rollNumber: string;
  class: string;
  course: string;
  batchName: string;
  photoUrl: string;
  time: string;
  checkOutTime: string | null;
  status: 'present' | 'absent' | 'late';
  scanMode?: 'check_in' | 'check_out';
}

const Scanner: React.FC = () => {
  const { apiRequest } = useAuth();
  const [scannedStudent, setScannedStudent] = useState<ScannedStudent | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [showLogo, setShowLogo] = useState(false);
  const [sessionScans, setSessionScans] = useState<Record<string, { name: string; time: number }>>({});
  const [lastScannedId, setLastScannedId] = useState<string | null>(null);
  const qrCodeInstanceRef = useRef<Html5Qrcode | null>(null);
  const logoTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const modalTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [scanLoading, setScanLoading] = useState(false);
 
  // Camera selection states
  const [cameras, setCameras] = useState<{ id: string; label: string }[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState<string>('');
 
  // Fetch cameras on mount
  useEffect(() => {
    Html5Qrcode.getCameras()
      .then((devices) => {
        if (devices && devices.length > 0) {
          setCameras(devices);
          const backCam = devices.find(d => 
            d.label.toLowerCase().includes('back') || 
            d.label.toLowerCase().includes('rear') || 
            d.label.toLowerCase().includes('environment')
          );
          setSelectedCameraId(backCam ? backCam.id : devices[0].id);
        }
      })
      .catch((err) => {
        console.warn('Error fetching camera devices:', err);
      });
  }, []);
 
  // Sync state if user exits fullscreen manually (e.g. by pressing Esc)
  useEffect(() => {
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement && scanning) {
        setScanning(false);
        setShowLogo(false);
        if (logoTimeoutRef.current) {
          clearTimeout(logoTimeoutRef.current);
          logoTimeoutRef.current = null;
        }
        if (modalTimeoutRef.current) {
          clearTimeout(modalTimeoutRef.current);
          modalTimeoutRef.current = null;
        }
        setScannedStudent(null);
        setErrorMsg(null);
      }
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, [scanning]);
 
  // Clean up timeouts on unmount
  useEffect(() => {
    return () => {
      if (logoTimeoutRef.current) {
        clearTimeout(logoTimeoutRef.current);
      }
      if (modalTimeoutRef.current) {
        clearTimeout(modalTimeoutRef.current);
      }
    };
  }, []);
 
  // Synchronous fullscreen handlers triggered by user gesture
  const handleStartScanner = async () => {
    setScanning(true);
    setShowLogo(true);
    setScannedStudent(null);
    setErrorMsg(null);
    try {
      if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      }
    } catch (err) {
      console.warn('Fullscreen request failed:', err);
    }
 
    if (logoTimeoutRef.current) {
      clearTimeout(logoTimeoutRef.current);
    }
    logoTimeoutRef.current = setTimeout(() => {
      setShowLogo(false);
    }, 3000);
  };
 
  const handleStopScanner = async () => {
    setScanning(false);
    setShowLogo(false);
    if (logoTimeoutRef.current) {
      clearTimeout(logoTimeoutRef.current);
      logoTimeoutRef.current = null;
    }
    if (modalTimeoutRef.current) {
      clearTimeout(modalTimeoutRef.current);
      modalTimeoutRef.current = null;
    }
    setScannedStudent(null);
    setErrorMsg(null);
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch (err) {
      console.warn('Exit fullscreen failed:', err);
    }
  };
 
  // Synthesize sounds using Web Audio API
  const playBeep = (type: 'success' | 'error') => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      if (type === 'success') {
        const osc1 = audioCtx.createOscillator();
        const gain1 = audioCtx.createGain();
        osc1.connect(gain1);
        gain1.connect(audioCtx.destination);
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(987.77, audioCtx.currentTime); // B5
        gain1.gain.setValueAtTime(0.05, audioCtx.currentTime);
        osc1.start();
        osc1.stop(audioCtx.currentTime + 0.08);
 
        setTimeout(() => {
          const osc2 = audioCtx.createOscillator();
          const gain2 = audioCtx.createGain();
          osc2.connect(gain2);
          gain2.connect(audioCtx.destination);
          osc2.type = 'sine';
          osc2.frequency.setValueAtTime(1318.51, audioCtx.currentTime); // E6
          gain2.gain.setValueAtTime(0.05, audioCtx.currentTime);
          osc2.start();
          osc2.stop(audioCtx.currentTime + 0.12);
        }, 80);
      } else {
        const osc1 = audioCtx.createOscillator();
        const gain1 = audioCtx.createGain();
        osc1.connect(gain1);
        gain1.connect(audioCtx.destination);
        osc1.type = 'triangle';
        osc1.frequency.setValueAtTime(261.63, audioCtx.currentTime); // C4
        gain1.gain.setValueAtTime(0.08, audioCtx.currentTime);
        osc1.start();
        osc1.stop(audioCtx.currentTime + 0.15);
 
        setTimeout(() => {
          const osc2 = audioCtx.createOscillator();
          const gain2 = audioCtx.createGain();
          osc2.connect(gain2);
          gain2.connect(audioCtx.destination);
          osc2.type = 'triangle';
          osc2.frequency.setValueAtTime(196.00, audioCtx.currentTime); // G3
          gain2.gain.setValueAtTime(0.08, audioCtx.currentTime);
          osc2.start();
          osc2.stop(audioCtx.currentTime + 0.2);
        }, 120);
      }
    } catch (e) {
      console.warn('Audio synthesis failed:', e);
    }
  };

  const handleClearModalAndResume = () => {
    if (modalTimeoutRef.current) {
      clearTimeout(modalTimeoutRef.current);
      modalTimeoutRef.current = null;
    }
    setScannedStudent(null);
    setErrorMsg(null);
    setLastScannedId(null);
    setScanLoading(false);
    if (qrCodeInstanceRef.current && qrCodeInstanceRef.current.isScanning) {
      try {
        qrCodeInstanceRef.current.resume();
      } catch (err) {
        console.warn('Error resuming scanner:', err);
      }
    }
  };
 
  const handleScanSuccess = async (decodedText: string) => {
    // If a scan popup is currently active, ignore new scans
    if (scannedStudent || errorMsg || scanLoading) return;
 
    // Pause immediately to prevent double scans (keep video moving)
    if (qrCodeInstanceRef.current && qrCodeInstanceRef.current.isScanning) {
      try {
        qrCodeInstanceRef.current.pause(false);
      } catch (err) {
        console.warn('Error pausing scanner:', err);
      }
    }

    setScanLoading(true);
 
    const studentId = decodedText.trim();
 
    // Check if the student was successfully scanned in the last 60 seconds (1 minute)
    const lastScan = sessionScans[studentId];
    if (lastScan && Date.now() - lastScan.time < 60000) {
      playBeep('error');
      setErrorMsg(`${lastScan.name} already scanned successfully in this session.`);
      setScanLoading(false);
      modalTimeoutRef.current = setTimeout(() => {
        handleClearModalAndResume();
      }, 5000);
      return;
    }
 
    if (decodedText === lastScannedId) {
      setScanLoading(false);
      return;
    }
    setLastScannedId(decodedText);
    setErrorMsg(null);
    setScannedStudent(null);
 
    try {
      const response = await apiRequest('/attendance/scan', {
        method: 'POST',
        body: JSON.stringify({ studentId })
      });
 
      setScanLoading(false);

      if (response.success) {
        playBeep('success');
        setScannedStudent(response.data);
 
        // Save successful scan to prevent frequent double-scans
        setSessionScans(prev => ({
          ...prev,
          [studentId]: {
            name: response.data.name,
            time: Date.now()
          }
        }));
        
        // Auto-clear success screen after 5 seconds
        modalTimeoutRef.current = setTimeout(() => {
          handleClearModalAndResume();
        }, 5000);
      }
    } catch (err: any) {
      setScanLoading(false);
      playBeep('error');
      setErrorMsg(err.message || 'Verification failed');
      setScannedStudent(null);
 
      // Auto-clear error screen after 5 seconds
      modalTimeoutRef.current = setTimeout(() => {
        handleClearModalAndResume();
      }, 5000);
    }
  };

  useEffect(() => {
    let isMounted = true;
    let html5QrCode: Html5Qrcode | null = null;

    if (scanning && !showLogo) {
      const initScanner = async () => {
        await new Promise((resolve) => setTimeout(resolve, 350));
        if (!isMounted) return;

        // If selectedCameraId is not set, request camera permission and fetch devices
        if (!selectedCameraId) {
          try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            stream.getTracks().forEach(track => track.stop());

            const devices = await Html5Qrcode.getCameras();
            if (devices && devices.length > 0 && isMounted) {
              setCameras(devices);
              const backCam = devices.find(d => 
                d.label.toLowerCase().includes('back') || 
                d.label.toLowerCase().includes('rear') || 
                d.label.toLowerCase().includes('environment')
              );
              setSelectedCameraId(backCam ? backCam.id : devices[0].id);
              return;
            }
          } catch (err) {
            console.warn('Failed to prompt camera permission/devices:', err);
            if (isMounted) {
              setErrorMsg('Camera permission denied.');
              setTimeout(() => setErrorMsg(null), 3000);
            }
            return;
          }
        }

        try {
          html5QrCode = new Html5Qrcode('qr-scanner-box');
          qrCodeInstanceRef.current = html5QrCode;

          await html5QrCode.start(
            selectedCameraId,
            {
              fps: 30,
              qrbox: (width, height) => {
                const minEdge = Math.min(width, height);
                const qrboxSize = Math.floor(minEdge * 0.75);
                return { width: qrboxSize, height: qrboxSize };
              },
              aspectRatio: 1.0,
              experimentalFeatures: {
                useBarCodeDetectorIfSupported: false
              }
            },
            (decodedText) => {
              handleScanSuccess(decodedText);
            },
            () => {}
          );

          if (!isMounted) {
            await html5QrCode.stop();
            const container = document.getElementById('qr-scanner-box');
            if (container) container.innerHTML = '';
          }
        } catch (err: any) {
          console.warn('Error starting Html5Qrcode camera stream:', err);
          if (isMounted) {
            setErrorMsg('Camera permission denied or camera resource busy.');
            setTimeout(() => setErrorMsg(null), 3000);
          }
        }
      };

      initScanner();
    }

    return () => {
      isMounted = false;
      if (html5QrCode && html5QrCode.isScanning) {
        html5QrCode.stop()
          .then(() => {
            const container = document.getElementById('qr-scanner-box');
            if (container) container.innerHTML = '';
          })
          .catch((err) => console.warn('Error stopping scanner:', err));
      }
    };
  }, [scanning, selectedCameraId, showLogo]);

  return (
    <div className="space-y-8 p-1">
      <style>{`
        /* Force html5-qrcode video element to fill container without black bars */
        #qr-scanner-box video {
          width: 100% !important;
          height: 100% !important;
          object-fit: cover !important;
          border-radius: 24px;
        }
        /* Hide the default canvas overlay drawn by the library to make it clean */
        #qr-scanner-box canvas {
          display: none !important;
        }
        @keyframes laserMove {
          0% { top: 0%; }
          50% { top: 100%; }
          100% { top: 0%; }
        }
        .animate-scanner-laser {
          position: absolute;
          animation: laserMove 2.5s infinite linear;
        }
        .animate-fade-in {
          animation: fadeIn 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .animate-shake {
          animation: shake 0.4s ease-in-out;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-8px); }
          75% { transform: translateX(8px); }
        }
      `}</style>
      
      {/* Header */}
      <div>
        <h2 className="text-3xl font-extrabold tracking-tight dark:text-white">Attendance Counter Scanner</h2>
        <p className="text-slate-400 text-sm">Automated Check-In and Check-Out with real-time validation.</p>
      </div>

      <div className="max-w-md mx-auto py-12">
        <div className="glass-panel p-8 rounded-3xl bg-white dark:bg-slate-900 border-2 border-slate-200/60 dark:border-slate-800 shadow-xl text-center space-y-6 flex flex-col items-center">
          <div className="w-24 h-24 mx-auto rounded-full bg-brand-50 dark:bg-slate-850 text-brand-600 dark:text-brand-400 flex items-center justify-center shadow-inner">
            <Camera size={44} />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-slate-850 dark:text-slate-200">Camera Viewfinder Off</h3>
            <p className="text-xs text-slate-400 max-w-xs mx-auto">
              Ready to verify student IDs. Point the camera at student cards to record check-ins and check-outs.
            </p>
          </div>

          <button
            onClick={handleStartScanner}
            className="w-full btn-primary py-3.5 rounded-2xl font-bold flex items-center justify-center gap-2 text-base shadow-lg shadow-brand-500/20"
          >
            <Camera size={20} />
            <span>Start Camera Scanner</span>
          </button>
        </div>
      </div>

      {/* 1. FULL-SCREEN SCANNER VIEW (Rendered via React Portal directly into body) */}
      {scanning && createPortal(
        <div className="fixed inset-0 z-[99999] bg-slate-950 flex flex-col justify-between p-6 select-none font-sans overflow-hidden">
          {/* Futuristic ambient background glows */}
          <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full bg-brand-600/10 blur-[150px] pointer-events-none"></div>
          <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] rounded-full bg-emerald-600/5 blur-[150px] pointer-events-none"></div>

          {/* Webflora Splash Screen Overlay */}
          {showLogo && (
            <div className="absolute inset-0 z-[100] bg-slate-950 flex flex-col items-center justify-center p-6 text-center animate-fade-in">
              <div className="absolute w-[300px] h-[300px] rounded-full bg-brand-500/10 blur-[120px] pointer-events-none animate-pulse"></div>
              
              <div className="space-y-6 flex flex-col items-center">
                <img 
                  src="/webflora-logo.webp" 
                  alt="Webflora Technologies Logo" 
                  className="max-w-[280px] h-auto object-contain drop-shadow-[0_0_30px_rgba(99,102,241,0.25)] animate-pulse" 
                />
                <div className="space-y-2">
                  <h3 className="text-sm font-black text-slate-400 tracking-[0.25em] uppercase font-mono">
                    Webflora Technologies
                  </h3>
                  <div className="h-0.5 w-16 bg-gradient-to-r from-brand-500 to-emerald-500 mx-auto rounded-full"></div>
                  <p className="text-[10px] text-slate-500 font-mono tracking-widest uppercase animate-pulse">
                    Initializing Scanner...
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Top HUD Controls */}
          <div className="flex items-center justify-between w-full z-10 max-w-5xl mx-auto backdrop-blur-md bg-slate-900/60 border border-slate-800/80 px-6 py-4 rounded-2xl shadow-2xl">
            <div className="flex items-center gap-3">
              <img 
                src="/TE-logo.webp" 
                alt="Team Excellent Logo" 
                className="h-9 w-auto object-contain" 
              />
              <div className="w-2.5 h-2.5 bg-brand-500 rounded-full animate-ping"></div>
              <div>
                <h3 className="text-sm font-black text-white tracking-widest uppercase flex items-center gap-1.5">
                  <span>SYSTEM ACTIVE</span>
                </h3>
                <p className="text-[10px] text-slate-400 font-mono tracking-wider">MODE: AUTO CHECK-IN/OUT</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {cameras.length > 0 && (
                <select
                  value={selectedCameraId}
                  onChange={(e) => setSelectedCameraId(e.target.value)}
                  className="text-xs font-black bg-slate-950/80 text-slate-300 border border-slate-800 rounded-xl px-3 py-2 outline-none focus:border-brand-500 hover:text-white transition-all cursor-pointer"
                >
                  {cameras.map((device) => (
                    <option key={device.id} value={device.id}>
                      {device.label || `Camera ${device.id.substring(0, 5)}...`}
                    </option>
                  ))}
                </select>
              )}
              
              <button
                onClick={handleStopScanner}
                className="p-2.5 rounded-full bg-slate-950 border border-slate-800/80 text-slate-400 hover:text-rose-455 hover:border-rose-900/50 hover:bg-rose-955/20 transition-all shadow-lg"
                title="Exit Scanner"
              >
                <XCircle size={20} />
              </button>
            </div>
          </div>

          {/* Central Viewfinder HUD layout */}
          <div className="relative flex-1 flex flex-col items-center justify-center z-10">
            <div className="relative w-full max-w-md aspect-[4/3] sm:aspect-square rounded-[32px] p-2 bg-slate-900/40 border border-slate-800/60 shadow-[0_0_50px_rgba(0,0,0,0.8)] backdrop-blur-sm">
              <div className="w-full h-full rounded-[24px] overflow-hidden relative bg-black">
                <div id="qr-scanner-box" className="w-full h-full"></div>
                
                {scanLoading && (
                  <div className="absolute inset-0 bg-slate-950/75 backdrop-blur-sm flex flex-col items-center justify-center z-20 transition-all duration-200 animate-fade-in">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand-500"></div>
                    <span className="text-xs font-bold mt-3 text-white tracking-widest font-mono animate-pulse">VERIFYING QR CODE...</span>
                  </div>
                )}
                
                {/* HUD Targeting Box Overlaid */}
                <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center">
                  <div className="w-[65%] aspect-square border-2 border-brand-500/20 rounded-3xl relative flex items-center justify-center">
                    <div className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-brand-500 to-transparent shadow-[0_0_12px_#6366f1] animate-scanner-laser"></div>
                    
                    {/* Corner brackets */}
                    <div className="absolute top-[-2px] left-[-2px] w-6 h-6 border-t-[4px] border-l-[4px] border-brand-500 rounded-tl-xl shadow-[-3px_-3px_10px_rgba(99,102,241,0.4)]"></div>
                    <div className="absolute top-[-2px] right-[-2px] w-6 h-6 border-t-[4px] border-r-[4px] border-brand-500 rounded-tr-xl shadow-[3px_-3px_10px_rgba(99,102,241,0.4)]"></div>
                    <div className="absolute bottom-[-2px] left-[-2px] w-6 h-6 border-b-[4px] border-l-[4px] border-brand-500 rounded-bl-xl shadow-[-3px_3px_10px_rgba(99,102,241,0.4)]"></div>
                    <div className="absolute bottom-[-2px] right-[-2px] w-6 h-6 border-b-[4px] border-r-[4px] border-brand-500 rounded-br-xl shadow-[3px_3px_10px_rgba(99,102,241,0.4)]"></div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mt-6 px-4 py-2 bg-slate-900/60 border border-slate-800/80 rounded-full flex items-center gap-2 text-slate-300 font-mono text-xs tracking-wider shadow-xl backdrop-blur-sm">
              <Info size={13} className="text-brand-400" />
              <span>ALIGN QR CODE INSIDE CORNER BRACKETS</span>
            </div>
          </div>

          {/* Bottom HUD bar */}
          <div className="w-full max-w-lg mx-auto z-10 text-center py-2 space-y-1">
            <p className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">
              EXCELLENT ATTENDANCE SECURITY SUITE v2.0
            </p>
            <p className="text-[9px] text-slate-600 font-mono">
              Developed by <a href="https://www.webfloratechnologies.com/" target="_blank" rel="noopener noreferrer" className="text-brand-500 hover:underline font-semibold">Webflora Technologies</a>
            </p>
          </div>
        </div>,
        document.body
      )}

      {/* 2. FULL-SCREEN SUCCESS STATE (Rendered via React Portal directly into body) */}
      {scannedStudent && createPortal(
        <div className="fixed inset-0 z-[999999] bg-slate-950/95 flex flex-col items-center justify-center p-6 text-white text-center animate-fade-in backdrop-blur-md">
          <div className="absolute w-[300px] h-[300px] rounded-full bg-emerald-500/10 blur-[120px]"></div>

          <div className="max-w-md w-full p-8 rounded-[36px] bg-slate-900 border border-slate-800 shadow-2xl relative overflow-hidden flex flex-col items-center space-y-6 animate-fade-in">
            <div className="w-40 h-40 rounded-full border-[6px] border-emerald-500/20 p-1 flex items-center justify-center">
              <div className="w-full h-full rounded-full border-4 border-emerald-500 overflow-hidden bg-slate-950 shadow-2xl relative flex items-center justify-center">
                {scannedStudent.photoUrl ? (
                  <img
                    src={scannedStudent.photoUrl.startsWith('http') ? scannedStudent.photoUrl : `${import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'}${scannedStudent.photoUrl}`}
                    alt={scannedStudent.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-6xl font-black text-emerald-500 font-sans">{scannedStudent.name.charAt(0).toUpperCase()}</span>
                )}
              </div>
            </div>

            <div className="space-y-1">
              <h2 className="text-3xl font-black tracking-tight text-white">{scannedStudent.name}</h2>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-950/40 border border-emerald-800/40 text-emerald-450 text-xs font-black uppercase tracking-widest rounded-full font-mono">
                <CheckCircle2 size={12} />
                <span>{scannedStudent.scanMode === 'check_out' ? 'Checked Out' : 'Checked In'}</span>
              </div>
            </div>

            <div className="w-full p-5 rounded-2xl bg-slate-950/50 border border-slate-800/80 space-y-3.5 text-left text-sm font-medium">
              <div className="flex justify-between border-b border-slate-800/60 pb-2">
                <span className="text-slate-400">Student ID</span>
                <span className="font-mono text-white font-bold">{scannedStudent.studentId}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800/60 pb-2">
                <span className="text-slate-400">Class & Course</span>
                <span className="font-bold text-white">{scannedStudent.class} ({scannedStudent.course})</span>
              </div>
              <div className="flex justify-between border-b border-slate-800/60 pb-2">
                <span className="text-slate-400">Assigned Batch</span>
                <span className="font-bold text-white">{scannedStudent.batchName}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800/60 pb-2">
                <span className="text-slate-400">Check-In Time</span>
                <span className="font-bold text-white font-mono">{scannedStudent.time}</span>
              </div>
              {scannedStudent.checkOutTime && (
                <div className="flex justify-between pt-1">
                  <span className="text-brand-400 font-extrabold">Check-Out Time</span>
                  <span className="font-bold text-brand-400 font-mono text-base">{scannedStudent.checkOutTime}</span>
                </div>
              )}
            </div>

            <button
              onClick={handleClearModalAndResume}
              className="w-full bg-emerald-600 hover:bg-emerald-700 hover:shadow-emerald-600/30 text-white font-extrabold py-3.5 px-6 rounded-2xl flex items-center justify-center gap-2 text-base transition-all duration-200 shadow-lg cursor-pointer"
            >
              Ready to Scan Next
            </button>
          </div>
        </div>,
        document.body
      )}

      {/* 3. FULL-SCREEN ERROR STATE (Rendered via React Portal directly into body) */}
      {errorMsg && createPortal(
        <div className="fixed inset-0 z-[999999] bg-slate-950/95 flex flex-col items-center justify-center p-6 text-white text-center animate-shake backdrop-blur-md">
          <div className="absolute w-[300px] h-[300px] rounded-full bg-rose-500/10 blur-[120px]"></div>

          <div className="max-w-md w-full p-8 rounded-[36px] bg-slate-900 border border-rose-950/40 shadow-2xl relative overflow-hidden flex flex-col items-center space-y-6">
            <div className="w-24 h-24 rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center border-2 border-rose-500/60 shadow-lg">
              <XCircle size={52} />
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-black tracking-tight text-white">Verification Alert</h2>
              <p className="text-rose-450 text-sm font-bold px-4 py-2 bg-rose-950/30 border border-rose-900/30 rounded-xl">
                {errorMsg}
              </p>
            </div>

            <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
              Check if the student has already checked in/out, if credentials match, or if their profile has been deactivated.
            </p>

            <button
              onClick={handleClearModalAndResume}
              className="w-full bg-rose-600 hover:bg-rose-700 hover:shadow-rose-600/30 text-white font-extrabold py-3.5 px-6 rounded-2xl flex items-center justify-center gap-2 text-base transition-all duration-200 shadow-lg cursor-pointer"
            >
              Ready to Scan Next
            </button>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default Scanner;
