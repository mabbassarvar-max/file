import React, { useState } from 'react';
import { useAuth } from '../lib/AuthContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { QRCodeSVG } from 'qrcode.react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { User, MapPin, Droplets, Calendar, Upload, History, Share2, Shield, ShieldOff, Sparkles, Activity, ArrowRight } from 'lucide-react';
import ReminderList from '../components/ReminderList';

export default function PatientDashboard() {
  const { profile, setProfile } = useAuth();
  const [toggleLoading, setToggleLoading] = useState(false);

  if (!profile) return null;

  const handleToggleSharing = async () => {
    setToggleLoading(true);
    const newValue = !profile.sharingEnabled;
    try {
      await updateDoc(doc(db, 'users', profile.id), {
        sharingEnabled: newValue
      });
      setProfile({ ...profile, sharingEnabled: newValue });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${profile.id}`);
    } finally {
      setToggleLoading(false);
    }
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
      className="space-y-6 max-w-4xl mx-auto"
    >
      {/* Cool Header */}
      <motion.header variants={item} className="relative overflow-hidden bg-blue-600 rounded-[2.5rem] p-8 text-white shadow-2xl shadow-blue-200">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-400 rounded-full -ml-10 -mb-10 blur-2xl opacity-50"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center space-x-4">
            <div className="w-20 h-20 bg-white/20 backdrop-blur-md rounded-3xl flex items-center justify-center border border-white/30 shadow-inner">
              <User className="w-10 h-10" />
            </div>
            <div>
              <h1 className="text-3xl font-display font-bold tracking-tight text-white uppercase italic leading-none">
                {profile.name}
              </h1>
              <div className="flex items-center mt-2 bg-white/10 backdrop-blur-sm px-3 py-1 rounded-full border border-white/10 w-fit">
                <Sparkles className="w-3 h-3 mr-2 text-blue-200" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-blue-50">Medical Profile Active</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-end">
            <button
              onClick={handleToggleSharing}
              disabled={toggleLoading}
              className={`flex items-center space-x-3 px-6 py-3 rounded-2xl font-bold transition-all active:scale-95 ${
                profile.sharingEnabled 
                  ? 'bg-emerald-400/20 text-emerald-100 border border-emerald-400/30' 
                  : 'bg-red-400/20 text-red-100 border border-red-400/30'
              }`}
            >
              {profile.sharingEnabled ? <Shield className="w-5 h-5" /> : <ShieldOff className="w-5 h-5" />}
              <span>{profile.sharingEnabled ? 'Access Open' : 'Access Locked'}</span>
              <div className={`w-2 h-2 rounded-full animate-pulse ${profile.sharingEnabled ? 'bg-emerald-400' : 'bg-red-400'}`}></div>
            </button>
            <p className="text-[10px] text-white/60 mt-2 uppercase tracking-tighter">Controlled Sharing Policy Integrated</p>
          </div>
        </div>
      </motion.header>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Vital Info Grid */}
        <motion.div variants={item} className="md:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between">
            <Calendar className="w-5 h-5 text-blue-500 mb-4" />
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Age</span>
              <p className="text-2xl font-display font-bold mt-1 text-slate-900 leading-none">{profile.age}</p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between">
            <Droplets className="w-5 h-5 text-red-500 mb-4" />
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Blood G.</span>
              <p className="text-2xl font-display font-bold mt-1 text-slate-900 leading-none">{profile.bloodGroup}</p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between">
            <Activity className="w-5 h-5 text-emerald-500 mb-4" />
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Status</span>
              <p className="text-lg font-display font-bold mt-1 text-slate-900 leading-none">Optimal</p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between">
            <MapPin className="w-5 h-5 text-amber-500 mb-4" />
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Zone</span>
              <p className="text-lg font-display font-bold mt-1 text-slate-900 leading-none truncate">Local</p>
            </div>
          </div>
        </motion.div>

        {/* QR ID Wrapper */}
        <motion.div 
          variants={item}
          className="md:col-span-4 bg-white rounded-3xl p-6 border-2 border-slate-50 flex flex-col items-center justify-center text-center group transition-all hover:border-blue-100"
        >
          <div className="p-3 bg-white border-2 border-slate-100 rounded-[2rem] shadow-inner mb-4 transition-transform group-hover:scale-105 duration-500">
            <QRCodeSVG 
              value={`${window.location.origin}/doctor/patient/${profile.id}`}
              size={120}
              level="H"
              includeMargin={true}
              fgColor="#1e3a8a"
            />
          </div>
          <span className="text-sm font-bold text-slate-900 tracking-tight">Your Identity Proxy</span>
          <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-widest font-bold">Encrypted QR Bridge</p>
        </motion.div>

        {/* Actions */}
        <motion.div variants={item} className="md:col-span-12 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link to="/patient/upload" className="group">
            <div className="bg-slate-900 h-full p-8 rounded-[2rem] text-white flex items-center justify-between transition-all group-hover:bg-blue-600 shadow-xl shadow-slate-100">
              <div className="space-y-1">
                <h3 className="text-2xl font-display font-bold tracking-tight uppercase leading-none italic">Upload Assets</h3>
                <p className="text-white/60 text-sm">Add reports or prescriptions</p>
              </div>
              <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center transition-transform group-hover:bg-white group-hover:text-blue-600 group-hover:rotate-12">
                <Upload className="w-6 h-6" />
              </div>
            </div>
          </Link>
          <Link to="/patient/timeline" className="group">
            <div className="bg-white h-full p-8 rounded-[2rem] text-slate-900 border border-slate-100 flex items-center justify-between transition-all hover:border-blue-600 shadow-xl shadow-slate-100">
              <div className="space-y-1">
                <h3 className="text-2xl font-display font-bold tracking-tight uppercase leading-none italic">View Ledger</h3>
                <p className="text-slate-500 text-sm">Browse your medical timeline</p>
              </div>
              <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center transition-transform group-hover:bg-blue-600 group-hover:text-white group-hover:-rotate-12">
                <History className="w-6 h-6" />
              </div>
            </div>
          </Link>
        </motion.div>

        {/* Bottom Section */}
        <motion.div variants={item} className="md:col-span-8">
          <ReminderList patientId={profile.id} />
        </motion.div>
        
        <motion.div variants={item} className="md:col-span-4 bg-emerald-50 rounded-[2rem] p-6 border border-emerald-100 flex flex-col justify-between">
           <div className="p-3 bg-emerald-500 text-white rounded-2xl w-fit">
              <Activity className="w-6 h-6" />
           </div>
           <div className="mt-8">
              <h4 className="text-emerald-900 font-bold uppercase tracking-widest text-[10px]">Health Tip</h4>
              <p className="text-emerald-700 text-sm font-medium mt-1">Remember to drink 3L of water today for optimal record clarity and health!</p>
           </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
