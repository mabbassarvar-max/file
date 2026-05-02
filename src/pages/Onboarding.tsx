import React, { useState } from 'react';
import { useAuth } from '../lib/AuthContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { UserProfile, UserRole } from '../types';
import { motion } from 'motion/react';
import { User, Stethoscope, ArrowRight } from 'lucide-react';

export default function Onboarding() {
  const { user, setProfile } = useAuth();
  const [role, setRole] = useState<UserRole>('patient');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Patient fields
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [address, setAddress] = useState('');
  
  // Doctor fields
  const [degree, setDegree] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);

    const profileData: UserProfile = {
      id: user.uid,
      role,
      name,
      email: user.email || '',
      ...(role === 'patient' ? { age, gender, bloodGroup, address, sharingEnabled: true } : { degree, address }),
      createdAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'users', user.uid), profileData);
      setProfile(profileData);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `users/${user.uid}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-3xl p-8 shadow-xl shadow-slate-200/50 border border-slate-100"
      >
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Complete your profile</h1>
        <p className="text-slate-500 mb-8">We need a few more details to set up your account</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="mb-8">
            <label className="block text-sm font-medium text-slate-700 mb-4">Choose your role</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setRole('patient')}
                className={`p-6 border-2 rounded-2xl flex items-center space-x-4 transition-all text-left ${
                  role === 'patient' ? 'border-blue-600 bg-blue-50/50 shadow-md' : 'border-slate-100 hover:border-slate-200'
                }`}
              >
                <div className={`p-3 rounded-xl ${role === 'patient' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-400'}`}>
                  <User className="w-6 h-6" />
                </div>
                <div>
                  <h3 className={`font-bold ${role === 'patient' ? 'text-blue-900' : 'text-slate-700'}`}>Patient</h3>
                  <p className="text-xs text-slate-500">I want to manage my health records</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setRole('doctor')}
                className={`p-6 border-2 rounded-2xl flex items-center space-x-4 transition-all text-left ${
                  role === 'doctor' ? 'border-blue-600 bg-blue-50/50 shadow-md' : 'border-slate-100 hover:border-slate-200'
                }`}
              >
                <div className={`p-3 rounded-xl ${role === 'doctor' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-400'}`}>
                  <Stethoscope className="w-6 h-6" />
                </div>
                <div>
                  <h3 className={`font-bold ${role === 'doctor' ? 'text-blue-900' : 'text-slate-700'}`}>Doctor</h3>
                  <p className="text-xs text-slate-500">I am a healthcare professional</p>
                </div>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="Dr. John Doe"
              />
            </div>

            {role === 'patient' ? (
              <>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Age</label>
                  <input
                    required
                    type="number"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Gender</label>
                  <select
                    required
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="">Select</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Blood Group</label>
                  <input
                    required
                    value={bloodGroup}
                    onChange={(e) => setBloodGroup(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="O+ve"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Address</label>
                  <textarea
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
                    rows={2}
                  />
                </div>
              </>
            ) : (
              <>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Medical Degree / Specialization</label>
                  <input
                    required
                    value={degree}
                    onChange={(e) => setDegree(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="MBBS, MD Cardiology"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Hospital / Clinic Address</label>
                  <textarea
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
                    rows={3}
                  />
                </div>
              </>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg transition-all disabled:opacity-50 mt-8"
          >
            <span>{loading ? 'Setting up...' : 'Get Started'}</span>
            {!loading && <ArrowRight className="w-5 h-5" />}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
