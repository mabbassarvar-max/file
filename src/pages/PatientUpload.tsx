import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { motion } from 'motion/react';
import { Upload, FileText, CheckCircle, AlertCircle, ArrowLeft, ShieldCheck, FilePlus, Loader2, Sparkles } from 'lucide-react';

export default function PatientUpload() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [type, setType] = useState<'prescription' | 'report'>('prescription');
  const [fileURL, setFileURL] = useState('');
  const [fileName, setFileName] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!profile) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await addDoc(collection(db, 'records'), {
        patientId: profile.id,
        type,
        fileURL,
        fileName: fileName || `Medical ${type}`,
        createdAt: serverTimestamp()
      });
      setSuccess(true);
      setTimeout(() => navigate('/patient/timeline'), 1500);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'records');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <button onClick={() => navigate(-1)} className="flex items-center space-x-2 text-slate-400 hover:text-slate-900 transition-colors font-bold uppercase tracking-widest text-[10px]">
        <ArrowLeft className="w-4 h-4" />
        <span>Return to core</span>
      </button>

      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-[2.5rem] p-10 border border-slate-100 shadow-xl shadow-slate-100/50 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-48 h-48 bg-blue-50 rounded-full -mr-24 -mt-24 blur-3xl opacity-50"></div>
        
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-10">
             <div className="flex items-center space-x-4">
                <div className="p-4 bg-slate-900 text-white rounded-[1.5rem] shadow-lg shadow-slate-200">
                  <FilePlus className="w-8 h-8" />
                </div>
                <div>
                   <h1 className="text-3xl font-display font-bold text-slate-900 uppercase italic leading-none">Asset Deposit</h1>
                   <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-2 flex items-center">
                     <ShieldCheck className="w-3 h-3 mr-1 text-emerald-500" />
                     Encrypted Secure Intake
                   </p>
                </div>
             </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-4">
              <label className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 block mb-2">Record Classification</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setType('prescription')}
                  className={`p-6 rounded-[2rem] border-2 transition-all flex flex-col items-center justify-center space-y-2 ${
                    type === 'prescription' ? 'border-amber-400 bg-amber-50 shadow-inner' : 'border-slate-50 bg-slate-50 hover:border-slate-200'
                  }`}
                >
                  <FileText className={`w-8 h-8 ${type === 'prescription' ? 'text-amber-600' : 'text-slate-300'}`} />
                  <span className={`font-bold text-sm leading-none uppercase italic ${type === 'prescription' ? 'text-amber-900' : 'text-slate-400'}`}>Prescription</span>
                </button>
                <button
                  type="button"
                  onClick={() => setType('report')}
                  className={`p-6 rounded-[2rem] border-2 transition-all flex flex-col items-center justify-center space-y-2 ${
                    type === 'report' ? 'border-emerald-400 bg-emerald-50 shadow-inner' : 'border-slate-50 bg-slate-50 hover:border-slate-200'
                  }`}
                >
                  <ShieldCheck className={`w-8 h-8 ${type === 'report' ? 'text-emerald-600' : 'text-slate-300'}`} />
                  <span className={`font-bold text-sm leading-none uppercase italic ${type === 'report' ? 'text-emerald-900' : 'text-slate-400'}`}>Lab Report</span>
                </button>
              </div>
            </div>

            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 block">Technical Identifier (Link)</label>
                <input
                  required
                  type="url"
                  placeholder="https://example.com/record.pdf"
                  value={fileURL}
                  onChange={(e) => setFileURL(e.target.value)}
                  className="w-full bg-slate-50 px-6 py-4 rounded-2xl border-2 border-transparent focus:border-blue-600 focus:bg-white outline-none transition-all placeholder:text-slate-300 text-slate-900 font-bold"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 block">Record Label</label>
                <input
                  required
                  placeholder="e.g. Blood Test Results"
                  value={fileName}
                  onChange={(e) => setFileName(e.target.value)}
                  className="w-full bg-slate-50 px-6 py-4 rounded-2xl border-2 border-transparent focus:border-blue-600 focus:bg-white outline-none transition-all placeholder:text-slate-300 text-slate-900 font-bold"
                />
              </div>
            </div>

            <div className="p-6 bg-blue-50 rounded-[2rem] border border-blue-100 flex items-start space-x-4">
               <Sparkles className="w-5 h-5 text-blue-600 shrink-0 mt-1" />
               <p className="text-xs text-blue-800 leading-relaxed font-medium">
                 Assets will be verified and indexed into your medical ledger. You can share this data at any time by unlocking your identity proxy on the dashboard.
               </p>
            </div>

            <button
              type="submit"
              disabled={loading || success}
              className={`w-full py-5 rounded-[2rem] font-black uppercase tracking-[0.3em] transition-all flex items-center justify-center space-x-3 shadow-xl ${
                success 
                  ? 'bg-emerald-500 text-white' 
                  : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-100 active:scale-[0.98]'
              } disabled:opacity-75`}
            >
              {loading ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : success ? (
                <>
                  <CheckCircle className="w-6 h-6" />
                  <span>Success</span>
                </>
              ) : (
                <>
                  <Upload className="w-6 h-6" />
                  <span>Execute Upload</span>
                </>
              )}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
