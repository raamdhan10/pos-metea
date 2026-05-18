"use client";

import { useState, useEffect, useRef } from "react";
import { QrCode, CreditCard, Wallet, Banknote, Camera, Loader2, CheckCircle2, X, AlertCircle } from "lucide-react";
// IMPORT TENSORFLOW & TEACHABLE MACHINE
import * as tf from '@tensorflow/tfjs';
import * as tmImage from '@teachablemachine/image';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  totalAmount: number;
  onPaymentSuccess: (method: string) => void;
  userRole?: string; 
}

// GANTI URL INI DENGAN URL MODEL YANG KAMU DAPAT DARI LANGKAH 1
const AI_MODEL_URL = "https://teachablemachine.withgoogle.com/models/nxmMJifaO/";

export default function PaymentModal({ isOpen, onClose, totalAmount, onPaymentSuccess, userRole }: PaymentModalProps) {
  const [step, setStep] = useState<"select" | "process_cash" | "process_qris" | "process_debit" | "process_ewallet" | "success">("select");
  const [selectedSubMethod, setSelectedSubMethod] = useState("");
  const [loading, setLoading] = useState(false);
  const [cashStatus, setCashStatus] = useState<"idle" | "scanning" | "valid" | "fake" | "empty">("idle");
  const [confidence, setConfidence] = useState<number>(0);
  
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const modelRef = useRef<tmImage.CustomMobileNet | null>(null);

  const isAdmin = userRole ? userRole.toLowerCase() === 'admin' : false;

  // Load Model AI saat komponen dipasang
  useEffect(() => {
    const loadModel = async () => {
      try {
        const modelURL = AI_MODEL_URL + "model.json";
        const metadataURL = AI_MODEL_URL + "metadata.json";
        modelRef.current = await tmImage.load(modelURL, metadataURL);
        console.log("AI Model Loaded Successfully!");
      } catch (error) {
        console.error("Gagal meload model AI. Pastikan URL benar.", error);
      }
    };
    if (isAdmin) loadModel();
  }, [isAdmin]);

  useEffect(() => {
    if (step === "process_cash" && isAdmin) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [step, isAdmin]);

  const startCamera = async () => {
    try {
      setCashStatus("idle");
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      streamRef.current = stream;
      setTimeout(() => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      }, 100);
    } catch (err) {
      alert("Kamera tidak terdeteksi atau izin ditolak.");
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      const tracks = streamRef.current.getTracks();
      tracks.forEach((track: any) => track.stop());
      streamRef.current = null;
    }
  };

  // =========================================================================
  // FUNGSI UTAMA: PREDIKSI AI SUNGGUHAN (COMPUTER VISION)
  // =========================================================================
  const handleScanCash = async () => {
    if (!modelRef.current || !videoRef.current) {
      alert("Model AI belum siap, tunggu sebentar...");
      return;
    }

    setCashStatus("scanning");
    setLoading(true);

    try {
      // AI menangkap gambar (frame) dari video yang sedang berjalan
      const prediction = await modelRef.current.predict(videoRef.current);
      
      // Mengurutkan hasil dari persentase kecocokan paling tinggi
      const topPrediction = prediction.reduce((prev, current) => 
        (prev.probability > current.probability) ? prev : current
      );

      const probValue = Math.round(topPrediction.probability * 100);
      setConfidence(probValue);

      setTimeout(() => {
        setLoading(false);
        // Sesuaikan string di bawah ini dengan NAMA CLASS yang kamu buat di Teachable Machine
        if (topPrediction.className === "Uang Asli") {
          setCashStatus("valid");
        } else if (topPrediction.className === "Uang Palsu") {
          setCashStatus("fake");
        } else {
          setCashStatus("empty"); // Jika terdeteksi Class "Kosong"
        }
      }, 1500); // Sedikit delay agar efek animasi scanning terlihat

    } catch (error) {
      console.error("Error saat prediksi AI", error);
      setLoading(false);
      alert("Terjadi kesalahan pada AI Scanner");
    }
  };

  const handleGatewayProcess = (methodName: string) => {
    setSelectedSubMethod(methodName);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep("success");
    }, 2500); 
  };

  const handleFinalize = () => {
    let finalMethodName = step === "success" ? selectedSubMethod : "Uang Kertas (AI Scanner)";
    onPaymentSuccess(finalMethodName);
    setStep("select");
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-gray-100 overflow-hidden relative transform transition-all">
        
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gradient-to-r from-emerald-50 to-green-50">
          <div>
            <h3 className="font-extrabold text-xl text-gray-900">Pembayaran</h3>
            <p className="text-sm font-bold text-emerald-600 mt-0.5">Rp {totalAmount.toLocaleString("id-ID")}</p>
          </div>
          <button onClick={() => { setStep("select"); onClose(); }} className="p-2 hover:bg-gray-200/60 rounded-full transition-colors text-gray-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {step === "select" && (
            <div className="space-y-3">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Pilih Metode</p>
              
              {isAdmin && (
                <button onClick={() => setStep("process_cash")} className="w-full flex items-center gap-4 p-4 border-2 border-red-200 bg-red-50 rounded-2xl hover:border-red-400 transition-all group text-left mb-4">
                  <div className="bg-red-200 text-red-600 p-3 rounded-xl group-hover:bg-red-500 group-hover:text-white transition-all"><Camera className="w-6 h-6" /></div>
                  <div><h4 className="font-bold text-gray-800">Deteksi Uang Kertas</h4><p className="text-xs text-red-500 font-bold">Verifikasi Visual denganComputer Vision</p></div>
                </button>
              )}

              <button onClick={() => setStep("process_qris")} className="w-full flex items-center gap-4 p-4 border border-gray-200 rounded-2xl hover:border-emerald-500 hover:bg-emerald-50/40 transition-all group text-left">
                <div className="bg-blue-100 text-blue-600 p-3 rounded-xl group-hover:bg-blue-500 group-hover:text-white transition-all"><QrCode className="w-6 h-6" /></div>
                <div><h4 className="font-bold text-gray-800">QRIS Dinamis</h4><p className="text-xs text-gray-400">Scan QR Code Otomatis</p></div>
              </button>

              <button onClick={() => setStep("process_debit")} className="w-full flex items-center gap-4 p-4 border border-gray-200 rounded-2xl hover:border-emerald-500 hover:bg-emerald-50/40 transition-all group text-left">
                <div className="bg-purple-100 text-purple-600 p-3 rounded-xl group-hover:bg-purple-500 group-hover:text-white transition-all"><CreditCard className="w-6 h-6" /></div>
                <div><h4 className="font-bold text-gray-800">Kartu Debit / Kredit</h4><p className="text-xs text-gray-400">Mesin EDC Virtual</p></div>
              </button>

              <button onClick={() => setStep("process_ewallet")} className="w-full flex items-center gap-4 p-4 border border-gray-200 rounded-2xl hover:border-emerald-500 hover:bg-emerald-50/40 transition-all group text-left">
                <div className="bg-teal-100 text-teal-600 p-3 rounded-xl group-hover:bg-teal-500 group-hover:text-white transition-all"><Wallet className="w-6 h-6" /></div>
                <div><h4 className="font-bold text-gray-800">Dompet Digital</h4><p className="text-xs text-gray-400">DANA, GoPay, OVO, SeaBank</p></div>
              </button>
            </div>
          )}

          {step === "process_cash" && isAdmin && (
            <div className="text-center space-y-4">
              <h4 className="font-bold text-gray-800 text-sm uppercase tracking-wider">AI Computer Vision Model</h4>
              
              <div className="w-full h-52 bg-black rounded-2xl overflow-hidden relative border-2 border-gray-200 shadow-inner">
                <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover transform -scale-x-100" />
                {cashStatus === "scanning" && <div className="absolute inset-x-0 h-1 bg-red-500 shadow-[0_0_15px_#ef4444] animate-bounce top-0"></div>}
                {cashStatus === "idle" && <div className="absolute inset-0 flex items-center justify-center bg-black/40 text-white text-xs p-4">Posisikan uang di depan kamera</div>}
              </div>

              <div className="mt-2">
                {cashStatus === "scanning" && <div className="p-3 bg-blue-50 text-blue-700 rounded-xl font-bold text-sm text-center flex justify-center gap-2"><Loader2 className="w-4 h-4 animate-spin"/> Menganalisis Pola Visual...</div>}
                {cashStatus === "empty" && <div className="p-3 bg-gray-100 text-gray-600 rounded-xl font-bold text-sm text-center">Uang tidak terlihat jelas ({confidence}%). Arahkan lebih dekat.</div>}
                {cashStatus === "valid" && <div className="p-3 bg-emerald-50 text-emerald-700 rounded-xl font-bold text-sm text-center flex justify-center gap-2"><CheckCircle2 className="w-5 h-5"/> Uang Asli ({confidence}% Cocok)</div>}
                {cashStatus === "fake" && <div className="p-3 bg-red-50 text-red-700 rounded-xl font-bold text-sm text-center flex justify-center gap-2"><AlertCircle className="w-5 h-5"/> Uang Palsu Terdeteksi! ({confidence}% Yakin)</div>}
              </div>

              <div className="flex gap-2 pt-2">
                <button onClick={() => setStep("select")} className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl font-bold">Kembali</button>
                {(cashStatus === "idle" || cashStatus === "empty") && <button onClick={handleScanCash} className="flex-1 py-3 bg-red-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg"><Camera className="w-4 h-4"/>Ambil Gambar</button>}
                {cashStatus === "valid" && <button onClick={handleFinalize} className="flex-1 py-3 bg-emerald-600 text-white rounded-xl font-bold shadow-lg">Terima & Selesaikan</button>}
                {cashStatus === "fake" && <button onClick={startCamera} className="flex-1 py-3 bg-amber-500 text-white rounded-xl font-bold shadow-lg">Scan Ulang</button>}
              </div>
            </div>
          )}

          {step === "process_qris" && (
            <div className="text-center space-y-4 py-2">
              <h4 className="font-extrabold text-gray-700 text-sm uppercase">QRIS</h4>
              <div className="w-44 h-44 bg-gray-50 border-4 border-gray-100 mx-auto rounded-2xl p-2 shadow-md">
                <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=Me-Tea-B2B" alt="QRIS" className="w-full h-full" />
              </div>
              <button onClick={() => handleGatewayProcess("QRIS")} className="w-full py-3.5 bg-emerald-600 text-white rounded-xl font-bold shadow-lg text-sm">Payment Sukses</button>
              <button onClick={() => setStep("select")} className="w-full py-2.5 bg-gray-100 text-gray-600 rounded-xl font-bold text-xs">Kembali</button>
            </div>
          )}

          {step === "process_debit" && (
            <div className="space-y-3">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Pilih Bank</p>
              {["Bank BCA", "Bank Mandiri", "Bank BNI", "Bank BRI"].map((bank) => (
                <button key={bank} onClick={() => handleGatewayProcess(`Debit ${bank}`)} className="w-full p-3.5 text-left border rounded-xl hover:border-purple-500 font-bold text-gray-700 text-sm">
                  {bank}
                </button>
              ))}
              <button onClick={() => setStep("select")} className="w-full py-2.5 bg-gray-100 text-gray-600 rounded-xl font-bold text-xs mt-2">Kembali</button>
            </div>
          )}

          {step === "process_ewallet" && (
            <div className="space-y-3">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Pilih E-Wallet</p>
              {["DANA", "GoPay", "OVO", "SeaBank"].map((wallet) => (
                <button key={wallet} onClick={() => handleGatewayProcess(`E-Wallet ${wallet}`)} className="w-full p-3.5 text-left border rounded-xl hover:border-emerald-500 font-bold text-gray-700 text-sm">
                  {wallet}
                </button>
              ))}
              <button onClick={() => setStep("select")} className="w-full py-2.5 bg-gray-100 text-gray-600 rounded-xl font-bold text-xs mt-2">Kembali</button>
            </div>
          )}

          {step === "success" && (
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto"><CheckCircle2 className="w-10 h-10" /></div>
              <div><h4 className="font-black text-2xl text-gray-900">Transaksi Sukses!</h4></div>
              <button onClick={handleFinalize} className="w-full py-3.5 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-black shadow-lg text-sm">Selesai</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}