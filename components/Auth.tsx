import React, { useState } from 'react';
import { auth, db } from '../firebase';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { motion } from 'motion/react';
import { Leaf, Heart, Recycle, Users } from 'lucide-react';
import { UserRole } from '../types';

export default function Auth() {
  const [role, setRole] = useState<UserRole>('donor');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (!userDoc.exists()) {
        await setDoc(doc(db, 'users', user.uid), {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          role: role,
          createdAt: new Date().toISOString(),
        });
      }
    } catch (err: any) {
      console.error('Login failed:', err);
      if (err.code === 'auth/popup-blocked') {
        setError('Popup blocked! Please allow popups for this site.');
      } else if (err.code === 'auth/unauthorized-domain') {
        setError('This domain is not authorized for Google Sign-In. Please add it in Firebase Console.');
      } else {
        setError(err.message || 'Login failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAF9] flex flex-col md:flex-row">
      <div className="flex-1 p-8 md:p-16 flex flex-col justify-center bg-emerald-600 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500 rounded-full -mr-32 -mt-32 opacity-50 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-emerald-700 rounded-full -ml-48 -mb-48 opacity-50 blur-3xl"></div>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10"
        >
          <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center mb-8">
            <Leaf className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight">
            Feed People, <br />
            <span className="text-emerald-200">Not Landfills.</span>
          </h1>
          <p className="text-xl text-emerald-50 max-w-md leading-relaxed mb-12">
            AI-powered surplus food connection. Join the movement to end hunger and waste.
          </p>
          
          <div className="grid grid-cols-2 gap-6 max-w-sm">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/10 rounded-lg"><Heart className="w-5 h-5" /></div>
              <span className="text-sm font-medium">Save Lives</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/10 rounded-lg"><Recycle className="w-5 h-5" /></div>
              <span className="text-sm font-medium">Reduce Waste</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/10 rounded-lg"><Users className="w-5 h-5" /></div>
              <span className="text-sm font-medium">Community</span>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="flex-1 p-8 md:p-16 flex flex-col justify-center items-center bg-white">
        <div className="w-full max-w-md">
          <div className="mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-2">Welcome Back</h2>
            <p className="text-slate-500">Choose your role to get started</p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl text-sm font-medium flex items-center gap-3">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 mb-8">
            <button
              onClick={() => setRole('donor')}
              className={`p-4 rounded-2xl border-2 transition-all text-left ${
                role === 'donor' 
                ? 'border-emerald-500 bg-emerald-50 text-emerald-700' 
                : 'border-slate-100 hover:border-emerald-200 text-slate-600'
              }`}
            >
              <div className="font-bold mb-1">Donor</div>
              <div className="text-xs opacity-70">I have surplus food to share</div>
            </button>
            <button
              onClick={() => setRole('recipient')}
              className={`p-4 rounded-2xl border-2 transition-all text-left ${
                role === 'recipient' 
                ? 'border-emerald-500 bg-emerald-50 text-emerald-700' 
                : 'border-slate-100 hover:border-emerald-200 text-slate-600'
              }`}
            >
              <div className="font-bold mb-1">Recipient</div>
              <div className="text-xs opacity-70">I am an NGO/Shelter in need</div>
            </button>
          </div>

          <button
            onClick={handleLogin}
            disabled={loading}
            className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 disabled:opacity-50"
          >
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-6 h-6" alt="Google" />
            {loading ? 'Connecting...' : 'Continue with Google'}
          </button>
          
          <p className="mt-8 text-center text-sm text-slate-400">
            By continuing, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  );
}
