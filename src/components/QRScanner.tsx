import React, { useState, useEffect } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { X, Camera, Shield, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface QRScannerProps {
  onScan: (decodedText: string) => void;
  onClose: () => void;
}

export default function QRScanner({ onScan, onClose }: QRScannerProps) {
  useEffect(() => {
    const scanner = new Html5QrcodeScanner(
      "reader",
      { fps: 10, qrbox: { width: 250, height: 250 } },
      /* verbose= */ false
    );

    const onScanSuccess = (decodedText: string) => {
      // Logic to extract patient ID from URL if needed
      // Our QR code values are `${window.location.origin}/doctor/patient/${profile.id}`
      let result = decodedText;
      if (decodedText.includes('/doctor/patient/')) {
        result = decodedText.split('/doctor/patient/')[1];
      }
      
      scanner.clear().then(() => {
        onScan(result);
      }).catch(err => {
        console.error("Scanner clear error", err);
        onScan(result);
      });
    };

    const onScanFailure = (error: any) => {
      // console.warn(`Code scan error = ${error}`);
    };

    scanner.render(onScanSuccess, onScanFailure);

    return () => {
      scanner.clear().catch(err => console.error("Scanner cleanup error", err));
    };
  }, [onScan]);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-slate-900/90 backdrop-blur-md flex flex-col items-center justify-center z-[100] p-6"
    >
      <div className="w-full max-w-md bg-white rounded-[2.5rem] p-8 relative overflow-hidden">
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 p-2 bg-slate-100 text-slate-500 rounded-xl hover:bg-red-50 hover:text-red-500 transition-all"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="flex items-center space-x-3 mb-8">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-900">Secure QR Scan</h3>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Verify Patient Identity</p>
          </div>
        </div>

        <div id="reader" className="overflow-hidden rounded-3xl border-4 border-slate-50 shadow-inner"></div>

        <div className="mt-8 flex items-start space-x-3 p-4 bg-blue-50 rounded-2xl">
          <CheckCircle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
          <p className="text-sm text-blue-900 leading-relaxed font-medium">
            Position the patient's QR code within the frame to automatically access their medical records.
          </p>
        </div>
      </div>
    </motion.div>
  );
}
