import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext';
import { LogOut, Shield, User, FileText, LayoutDashboard, History } from 'lucide-react';

export default function Navbar() {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  if (!profile) return null;

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center space-x-2">
            <Shield className="w-8 h-8 text-blue-600" />
            <span className="font-bold text-xl tracking-tight text-blue-900">MedVault</span>
          </Link>

          <div className="flex items-center space-x-4">
            <span className="hidden md:block text-sm text-slate-500 font-medium">
              {profile.name} ({profile.role})
            </span>
            <button 
              onClick={handleSignOut}
              className="p-2 text-slate-500 hover:text-red-600 transition-colors"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
      
      {/* Mobile-only bottom nav for patients */}
      {profile.role === 'patient' && (
        <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex justify-around py-3 px-2 z-50">
          <Link to="/patient/dashboard" className="flex flex-col items-center text-slate-500 hover:text-blue-600">
            <LayoutDashboard className="w-6 h-6" />
            <span className="text-[10px] mt-1">Home</span>
          </Link>
          <Link to="/patient/upload" className="flex flex-col items-center text-slate-500 hover:text-blue-600">
            <FileText className="w-6 h-6" />
            <span className="text-[10px] mt-1">Upload</span>
          </Link>
          <Link to="/patient/timeline" className="flex flex-col items-center text-slate-500 hover:text-blue-600">
            <History className="w-6 h-6" />
            <span className="text-[10px] mt-1">History</span>
          </Link>
        </div>
      )}
    </nav>
  );
}
