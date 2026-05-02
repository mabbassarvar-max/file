import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { doc, getDoc, collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { UserProfile, MedicalRecord } from '../types';
import { motion } from 'motion/react';
import { 
  ChevronLeft, User, Calendar, MapPin, Droplets, 
  ShieldOff, Lock, Eye, ExternalLink, ClipboardList, FileText 
} from 'lucide-react';

export default function DoctorPatientView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [patient, setPatient] = useState<UserProfile | null>(null);
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);

  useEffect(() => {
    if (!id) return;

    const fetchPatientData = async () => {
      try {
        const docRef = doc(db, 'users', id);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const patientData = docSnap.data() as UserProfile;
          setPatient(patientData);

          if (!patientData.sharingEnabled) {
            setAccessDenied(true);
            setLoading(false);
            return;
          }

          // Fetch records if sharing is enabled
          const q = query(
            collection(db, 'records'),
            where('patientId', '==', id),
            orderBy('createdAt', 'desc')
          );

          const unsubscribeRecords = onSnapshot(q, (snapshot) => {
            const recordsData = snapshot.docs.map(doc => ({
              id: doc.id,
              ...doc.data()
            })) as MedicalRecord[];
            setRecords(recordsData);
            setLoading(false);
          }, (err) => {
            // If we get permission denied here, it means rules blocked us
            if (err.message.includes('permission-denied')) {
              setAccessDenied(true);
            }
            setLoading(false);
          });

          return () => unsubscribeRecords();
        } else {
          setLoading(false);
        }
      } catch (error) {
        console.error("Error fetching patient data:", error);
        setLoading(false);
      }
    };

    fetchPatientData();
  }, [id]);

  if (loading) return <div className="flex justify-center p-12 text-slate-400">Verifying patient credentials...</div>;

  if (accessDenied) {
    return (
      <div className="max-w-xl mx-auto mt-12 text-center bg-white p-12 rounded-3xl border border-red-100 shadow-sm">
        <div className="inline-flex p-4 bg-red-50 rounded-full text-red-500 mb-6">
          <ShieldOff className="w-12 h-12" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900">Access Denied</h2>
        <p className="text-slate-500 mt-2 mb-8">
          The patient has restricted sharing for their medical records. Please ask the patient to enable "Sharing" in their dashboard.
        </p>
        <button 
          onClick={() => navigate('/doctor/dashboard')}
          className="bg-slate-900 text-white px-8 py-3 rounded-xl font-bold"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="max-w-xl mx-auto mt-12 text-center bg-white p-12 rounded-3xl border border-slate-100 shadow-sm">
        <h2 className="text-2xl font-bold text-slate-900">Patient Not Found</h2>
        <p className="text-slate-500 mt-2 mb-8">The Patient ID provided does not exist in our system.</p>
        <button 
          onClick={() => navigate('/doctor/dashboard')}
          className="bg-slate-900 text-white px-8 py-3 rounded-xl font-bold"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <button onClick={() => navigate('/doctor/dashboard')} className="flex items-center text-slate-500 hover:text-slate-900 mb-6 transition-colors font-medium">
        <ChevronLeft className="w-5 h-5 mr-1" />
        Back to Dashboard
      </button>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Patient Profile */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200"
        >
          <div className="flex items-center space-x-4 mb-8">
            <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600">
              <User className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">{patient.name}</h2>
              <span className="inline-block px-2 py-1 bg-green-50 text-green-600 text-[10px] font-bold uppercase rounded-md">Verified Patient</span>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl">
              <div className="flex items-center text-slate-400">
                <Calendar className="w-4 h-4 mr-2" />
                <span className="text-xs font-bold uppercase">Age</span>
              </div>
              <span className="font-bold text-slate-900">{patient.age}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl">
              <div className="flex items-center text-red-400">
                <Droplets className="w-4 h-4 mr-2" />
                <span className="text-xs font-bold uppercase">Blood Group</span>
              </div>
              <span className="font-bold text-slate-900">{patient.bloodGroup}</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-2xl">
              <div className="flex items-center text-slate-400 mb-1">
                <MapPin className="w-4 h-4 mr-2" />
                <span className="text-xs font-bold uppercase">Address</span>
              </div>
              <p className="text-sm text-slate-700">{patient.address}</p>
            </div>
          </div>
        </motion.div>

        {/* Timeline View */}
        <div className="md:col-span-2 space-y-6">
          <div className="flex items-center justify-between bg-white px-6 py-4 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex items-center text-blue-600">
              <Eye className="w-5 h-5 mr-3" />
              <h3 className="font-bold text-slate-900">Medical History</h3>
            </div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{records.length} Records</span>
          </div>

          <div className="space-y-4">
            {records.length === 0 ? (
              <div className="bg-white p-12 text-center rounded-3xl border border-slate-100">
                <p className="text-slate-400">No medical records available for this patient.</p>
              </div>
            ) : (
              records.map((record, index) => (
                <motion.div
                  key={record.id}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between hover:border-blue-200 transition-all"
                >
                  <div className="flex items-center space-x-4">
                    <div className={`p-3 rounded-2xl ${record.type === 'prescription' ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'}`}>
                      {record.type === 'prescription' ? <ClipboardList className="w-6 h-6" /> : <FileText className="w-6 h-6" />}
                    </div>
                    <div>
                      <div className="text-[10px] font-bold text-slate-400 uppercase mb-1">
                        {record.createdAt?.toDate ? record.createdAt.toDate().toLocaleDateString() : 'Recent'}
                      </div>
                      <h4 className="font-bold text-slate-900 text-sm truncate max-w-[200px]">{record.fileName}</h4>
                      <p className="text-xs text-slate-400 capitalize">{record.type}</p>
                    </div>
                  </div>
                  <a 
                    href={record.fileURL} 
                    target="_blank" 
                    rel="noreferrer"
                    className="flex items-center space-x-2 px-4 py-2 bg-slate-900 hover:bg-black text-white rounded-xl text-xs font-bold transition-all"
                  >
                    <span>View File</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
