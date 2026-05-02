import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { Search, QrCode, Stethoscope, User, MapPin, Award, ArrowRight, ShieldCheck, Sparkles, UserPlus } from 'lucide-react';
import QRScanner from '../components/QRScanner';

export default function DoctorDashboard() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [patientId, setPatientId] = useState('');
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  if (!profile) return null;

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (patientId.trim()) {
      navigate(`/doctor/patient/${patientId.trim()}`);
    }
  };

  const onScanSuccess = (id: string) => {
    setIsScannerOpen(false);
    navigate(`/doctor/patient/${id}`);
  };

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-8 max-w-5xl mx-auto"
    >
      <AnimatePresence>
        {isScannerOpen && (
          <QRScanner 
            onScan={onScanSuccess} 
            onClose={() => setIsScannerOpen(false)} 
          />
        )}
      </AnimatePresence>

      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center space-x-2 text-blue-600 font-bold uppercase tracking-[0.2em] text-[10px] mb-2">
            <ShieldCheck className="w-4 h-4" />
            <span>MedVault Authority Node</span>
          </div>
          <h1 className="text-4xl font-display font-bold text-slate-900 leading-none italic uppercase">Medical Portal</h1>
        </div>
        
        <div className="flex items-center space-x-4 bg-white p-3 rounded-3xl border border-slate-100 shadow-sm">
           <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-100">
             <Stethoscope className="w-6 h-6" />
           </div>
           <div>
             <h2 className="text-sm font-bold text-slate-900 leading-none">{profile.name}</h2>
             <p className="text-[10px] font-bold text-blue-600 mt-1 uppercase tracking-widest">{profile.degree}</p>
           </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Col - Search and Scanner */}
        <div className="lg:col-span-12 space-y-8">
          <motion.div 
            variants={item}
            className="relative overflow-hidden bg-white rounded-[2.5rem] p-12 text-center border-2 border-slate-50 shadow-xl shadow-slate-100/50"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-slate-50 rounded-full -mr-32 -mt-32 blur-3xl opacity-50"></div>
            
            <div className="relative z-10 max-w-2xl mx-auto">
              <div className="inline-flex p-5 bg-blue-50 text-blue-600 rounded-[2rem] mb-6 shadow-inner">
                <Search className="w-10 h-10" />
              </div>
              <h2 className="text-3xl font-display font-bold text-slate-900 mb-4 tracking-tight uppercase leading-none italic">Access Patient Records</h2>
              <p className="text-slate-500 mb-10 text-lg">Initialize a secure connection to patient health data via manual entry or biometric proxy scanning.</p>

              <div className="flex flex-col md:flex-row gap-4">
                <form onSubmit={handleSearch} className="relative flex-1 group">
                  <input
                    type="text"
                    required
                    placeholder="Enter Secure Patient ID"
                    value={patientId}
                    onChange={(e) => setPatientId(e.target.value)}
                    className="w-full bg-slate-50 px-8 py-5 pr-16 rounded-[2rem] border-2 border-transparent focus:border-blue-600 focus:bg-white outline-none transition-all text-lg font-bold tracking-tight text-slate-900 placeholder:text-slate-300 shadow-sm"
                  />
                  <button
                    type="submit"
                    className="absolute right-3 top-3 bottom-3 aspect-square bg-blue-600 hover:bg-blue-700 text-white rounded-2xl flex items-center justify-center transition-all active:scale-90 shadow-lg shadow-blue-200"
                  >
                    <ArrowRight className="w-6 h-6" />
                  </button>
                </form>

                <div className="flex items-center text-slate-300 font-bold px-2 uppercase tracking-widest text-xs">or</div>

                <button
                  onClick={() => setIsScannerOpen(true)}
                  className="flex items-center justify-center space-x-4 bg-slate-900 hover:bg-black text-white px-10 py-5 rounded-[2rem] font-bold text-lg transition-all active:scale-95 shadow-xl shadow-slate-200"
                >
                  <QrCode className="w-6 h-6" />
                  <span>Launch Scanner</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Info Grid */}
        <motion.div variants={item} className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6">
           <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col justify-between group hover:border-blue-200 transition-colors">
              <div className="w-14 h-14 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mb-6">
                <Activity className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-bold text-slate-900 font-display italic uppercase">Protocol Alpha</h3>
                <p className="text-slate-500 text-sm">Patient records are end-to-end encrypted and only accessible with active sharing permissions.</p>
              </div>
           </div>
           
           <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col justify-between group hover:border-emerald-200 transition-colors">
              <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mb-6">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-bold text-slate-900 font-display italic uppercase">Verified Access</h3>
                <p className="text-slate-500 text-sm">Your medical credentials are verified for local authority node access in Asia-Southeast1.</p>
              </div>
           </div>
        </motion.div>

        <motion.div variants={item} className="lg:col-span-4 bg-blue-600 rounded-[2.5rem] p-8 text-white relative overflow-hidden flex flex-col justify-between shadow-2xl shadow-blue-100">
           <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
           <div>
              <Sparkles className="w-8 h-8 text-blue-200 mb-6" />
              <h3 className="text-2xl font-display font-bold leading-none italic uppercase">System Status</h3>
              <p className="text-blue-100 text-sm mt-3 leading-relaxed">AI Diagnostics Core "Healthu" is now online and available for patient interaction.</p>
           </div>
           <div className="mt-8 pt-8 border-t border-white/20 flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-widest text-blue-200">Encryption Active</span>
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
           </div>
        </motion.div>
      </div>
    </motion.div>
  );
}

// Internal Activity component for Doctor dashboard icons
function Activity({ className }: { className?: string }) {
  return (
    <svg 
      className={className} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </svg>
  );
}
