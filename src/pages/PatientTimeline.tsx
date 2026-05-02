import React, { useState, useEffect } from 'react';
import { useAuth } from '../lib/AuthContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, query, where, onSnapshot, orderBy, deleteDoc, doc } from 'firebase/firestore';
import { MedicalRecord } from '../types';
import { FileText, Calendar, Trash2, ExternalLink, Filter, Search, Clock, FileCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function PatientTimeline() {
  const { profile } = useAuth();
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'prescription' | 'report'>('all');

  useEffect(() => {
    if (!profile) return;

    const q = query(
      collection(db, 'records'),
      where('patientId', '==', profile.id),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as MedicalRecord[];
      setRecords(data);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'records');
      setLoading(false);
    });

    return () => unsubscribe();
  }, [profile]);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this record forever?')) return;
    try {
      await deleteDoc(doc(db, 'records', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `records/${id}`);
    }
  };

  const filteredRecords = records.filter(r => filter === 'all' || r.type === filter);

  if (!profile) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Cool Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center space-x-2 text-blue-600 font-bold uppercase tracking-widest text-[10px] mb-2">
            <Clock className="w-4 h-4" />
            <span>Health History</span>
          </div>
          <h1 className="text-4xl font-display font-bold text-slate-900 leading-none italic uppercase">Medical Ledger</h1>
        </div>

        <div className="flex bg-white p-1.5 rounded-2xl border border-slate-100 shadow-sm">
          {(['all', 'prescription', 'report'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={`px-6 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                filter === t ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              {t}s
            </button>
          ))}
        </div>
      </div>

      <div className="relative">
        <div className="absolute left-8 top-0 bottom-0 w-px bg-slate-100 hidden md:block"></div>
        
        <div className="space-y-6">
          <AnimatePresence mode="popLayout">
            {loading ? (
              <div className="py-12 text-center text-slate-400 font-medium italic">Scanning ledger...</div>
            ) : filteredRecords.length === 0 ? (
              <div className="bg-white rounded-[2rem] p-12 text-center border-2 border-dashed border-slate-200">
                <FileText className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                <p className="text-slate-400 font-medium italic">No records found for this filter</p>
              </div>
            ) : (
              filteredRecords.map((record, index) => (
                <motion.div
                  layout
                  key={record.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: index * 0.05 }}
                  className="relative md:pl-20 group"
                >
                  {/* Timeline Dot */}
                  <div className="absolute left-[30px] top-8 w-4 h-4 rounded-full border-4 border-white bg-blue-600 z-10 hidden md:block transition-transform group-hover:scale-150"></div>
                  
                  <div className="bg-white rounded-[2rem] p-6 border border-slate-100 shadow-sm transition-all hover:shadow-xl hover:shadow-slate-100/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center space-x-5">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${
                        record.type === 'prescription' ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'
                      }`}>
                        {record.type === 'prescription' ? <FileText className="w-7 h-7" /> : <FileCheck className="w-7 h-7" />}
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                           <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${
                             record.type === 'prescription' ? 'text-amber-600' : 'text-emerald-600'
                           }`}>
                             {record.type}
                           </span>
                           <span className="text-slate-200">•</span>
                           <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                             {new Date(record.createdAt?.toDate()).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                           </span>
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 mt-1 truncate max-w-[200px] md:max-w-md">
                          {record.fileName}
                        </h3>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 md:opacity-0 group-hover:opacity-100 transition-opacity">
                      <a 
                        href={record.fileURL} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center space-x-2 bg-slate-50 text-slate-900 px-4 py-2.5 rounded-xl text-sm font-bold border border-slate-100 hover:bg-slate-100 transition-all"
                      >
                        <ExternalLink className="w-4 h-4" />
                        <span>View</span>
                      </a>
                      <button 
                        onClick={() => handleDelete(record.id)}
                        className="p-2.5 bg-red-50 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all shadow-sm shadow-red-100"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
