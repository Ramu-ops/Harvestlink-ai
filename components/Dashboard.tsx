import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import { collection, query, onSnapshot, orderBy, updateDoc, doc, addDoc, where, getDoc } from 'firebase/firestore';
import { Donation, UserProfile, Match } from '../types';
import { Plus, MapPin, Clock, CheckCircle2, AlertCircle, ArrowRight, MessageSquare, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import DonationForm from './DonationForm';
import ImpactDashboard from './ImpactDashboard';
import { generateImpactStory } from '../services/geminiService';

export default function Dashboard({ userProfile }: { userProfile: UserProfile }) {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [selectedDonation, setSelectedDonation] = useState<Donation | null>(null);
  const [activeTab, setActiveTab] = useState<'donations' | 'impact'>('donations');
  const [impactStory, setImpactStory] = useState<string | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'donations'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setDonations(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Donation)));
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!auth.currentUser) return;
    const q = query(
      collection(db, 'matches'), 
      where(userProfile.role === 'donor' ? 'donorId' : 'recipientId', '==', auth.currentUser.uid)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMatches(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Match)));
    });
    return () => unsubscribe();
  }, [userProfile.role]);

  const handleClaim = async (donation: Donation) => {
    if (!auth.currentUser) return;
    try {
      await updateDoc(doc(db, 'donations', donation.id), { status: 'matched' });
      await addDoc(collection(db, 'matches'), {
        donationId: donation.id,
        donorId: donation.donorId,
        recipientId: auth.currentUser.uid,
        status: 'pending',
        createdAt: new Date().toISOString()
      });
      
      const story = await generateImpactStory(donation);
      setImpactStory(story);
    } catch (error) {
      console.error('Claim failed:', error);
    }
  };

  const handleMatchClick = async (match: Match) => {
    const donationDoc = await getDoc(doc(db, 'donations', match.donationId));
    if (donationDoc.exists()) {
      setSelectedDonation({ id: donationDoc.id, ...donationDoc.data() } as Donation);
      setSelectedMatch(match);
    }
  };

  const updateMatchStatus = async (matchId: string, donationId: string, newStatus: Match['status']) => {
    try {
      await updateDoc(doc(db, 'matches', matchId), { status: newStatus });
      if (newStatus === 'completed') {
        await updateDoc(doc(db, 'donations', donationId), { status: 'collected' });
      }
      setSelectedMatch(prev => prev ? { ...prev, status: newStatus } : null);
    } catch (error) {
      console.error('Update match status failed:', error);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAF9] pt-24 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
          <div>
            <h1 className="text-4xl font-bold text-slate-900 mb-2">
              Hello, {userProfile.displayName?.split(' ')[0] || userProfile.organizationName}!
            </h1>
            <p className="text-slate-500">
              {userProfile.role === 'donor' 
                ? "You've helped save 142 meals this month." 
                : "There are 12 surplus donations nearby."}
            </p>
          </div>
          
          <div className="flex gap-3">
            <div className="bg-white p-1 rounded-2xl border border-slate-100 shadow-sm flex">
              <button 
                onClick={() => setActiveTab('donations')}
                className={`px-6 py-2 rounded-xl font-bold text-sm transition-all ${activeTab === 'donations' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-100' : 'text-slate-500 hover:text-emerald-600'}`}
              >
                Feed
              </button>
              <button 
                onClick={() => setActiveTab('impact')}
                className={`px-6 py-2 rounded-xl font-bold text-sm transition-all ${activeTab === 'impact' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-100' : 'text-slate-500 hover:text-emerald-600'}`}
              >
                Impact
              </button>
            </div>
            {userProfile.role === 'donor' && (
              <button 
                onClick={() => setShowForm(true)}
                className="bg-slate-900 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-slate-800 transition-all shadow-xl shadow-slate-200"
              >
                <Plus className="w-5 h-5" />
                Share Food
              </button>
            )}
          </div>
        </div>

        <AnimatePresence>
          {impactStory && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-emerald-600 text-white p-6 rounded-3xl mb-12 flex items-center justify-between shadow-xl shadow-emerald-100"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                  <MessageSquare className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-bold text-emerald-100 text-xs uppercase tracking-widest mb-1">Impact Story</p>
                  <p className="text-lg font-medium italic">"{impactStory}"</p>
                </div>
              </div>
              <button onClick={() => setImpactStory(null)} className="p-2 hover:bg-white/10 rounded-full">
                <CheckCircle2 className="w-6 h-6" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {activeTab === 'donations' ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Clock className="w-5 h-5 text-emerald-600" />
                Recent Listings
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {donations.filter(d => d.status === 'available').map((donation) => (
                  <motion.div 
                    layoutId={donation.id}
                    key={donation.id}
                    className="bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-emerald-50 transition-all group"
                  >
                    <div className="relative aspect-[4/3]">
                      <img 
                        src={donation.imageUrl || `https://picsum.photos/seed/${donation.foodType}/800/600`} 
                        alt={donation.foodType}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold text-emerald-700 uppercase tracking-widest">
                        {donation.aiAnalysis?.freshnessScore ? `${donation.aiAnalysis.freshnessScore}/10 Freshness` : 'Verified'}
                      </div>
                    </div>
                    <div className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-xl font-bold text-slate-900">{donation.foodType}</h3>
                          <p className="text-sm text-slate-500 font-medium">{donation.quantity}</p>
                        </div>
                        <div className="bg-emerald-50 p-2 rounded-xl">
                          <MapPin className="w-5 h-5 text-emerald-600" />
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
                        <Clock className="w-4 h-4" />
                        Expires {new Date(donation.expiryDate).toLocaleDateString()}
                      </div>

                      {donation.collectionInstructions && (
                        <div className="mb-4 p-3 bg-emerald-50 rounded-xl border border-emerald-100">
                          <p className="text-[10px] font-bold text-emerald-700 uppercase tracking-widest mb-1">Collection Instructions</p>
                          <p className="text-xs text-emerald-800">{donation.collectionInstructions}</p>
                        </div>
                      )}

                      <div className="flex gap-2">
                        {userProfile.role === 'recipient' && (
                          <button 
                            onClick={() => handleClaim(donation)}
                            className="flex-1 py-3 bg-emerald-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-50"
                          >
                            Claim
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        )}
                        <a 
                          href={`https://www.google.com/maps/search/?api=1&query=${donation.location.lat},${donation.location.lng}`}
                          target="_blank"
                          rel="noreferrer"
                          className="p-3 bg-slate-100 text-slate-600 rounded-2xl hover:bg-slate-200 transition-all"
                          title="Get Directions"
                        >
                          <MapPin className="w-5 h-5" />
                        </a>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="space-y-8">
              <div>
                <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  Your Active Matches
                </h2>
                <div className="space-y-4">
                  {matches.length === 0 ? (
                    <div className="bg-white p-8 rounded-3xl border border-dashed border-slate-200 text-center">
                      <p className="text-slate-400 text-sm font-medium">No active matches yet</p>
                    </div>
                  ) : (
                    matches.map((match) => (
                      <button 
                        key={match.id} 
                        onClick={() => handleMatchClick(match)}
                        className="w-full bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4 hover:border-emerald-200 hover:shadow-md transition-all text-left"
                      >
                        <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center">
                          <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-bold text-slate-900">Match #{match.id.slice(-4)}</p>
                          <p className="text-xs text-slate-500 capitalize">{match.status}</p>
                        </div>
                        <ArrowRight className="w-5 h-5 text-slate-400" />
                      </button>
                    ))
                  )}
                </div>
              </div>

              <div className="bg-slate-900 rounded-3xl p-6 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/20 rounded-full -mr-16 -mt-16 blur-2xl"></div>
                <h3 className="text-lg font-bold mb-2">Community Goal</h3>
                <p className="text-sm text-slate-400 mb-4">We're 85% of the way to saving 10,000 meals this month!</p>
                <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden mb-4">
                  <div className="h-full bg-emerald-500 w-[85%]" />
                </div>
                <button className="text-xs font-bold text-emerald-400 hover:text-emerald-300 transition-colors">
                  View Leaderboard →
                </button>
              </div>
            </div>
          </div>
        ) : (
          <ImpactDashboard />
        )}
      </div>

      <AnimatePresence>
        {showForm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl">
              <DonationForm onSuccess={() => setShowForm(false)} />
            </div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedMatch && selectedDonation && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl p-8 shadow-2xl max-w-lg w-full relative overflow-hidden"
            >
              <button 
                onClick={() => { setSelectedMatch(null); setSelectedDonation(null); }}
                className="absolute top-6 right-6 p-2 hover:bg-slate-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>

              <div className="mb-8">
                <div className="inline-block px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-[10px] font-bold uppercase tracking-widest mb-4">
                  Match Details
                </div>
                <h2 className="text-3xl font-bold text-slate-900 mb-2">{selectedDonation.foodType}</h2>
                <p className="text-slate-500 font-medium">{selectedDonation.quantity}</p>
              </div>

              <div className="space-y-6 mb-8">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 text-slate-400" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Pickup Address</p>
                    <p className="text-slate-700 font-medium">
                      {selectedMatch.status === 'completed' ? 'Address hidden after completion' : selectedDonation.location.address}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5 text-slate-400" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Expiry Date</p>
                    <p className="text-slate-700 font-medium">{new Date(selectedDonation.expiryDate).toLocaleDateString()}</p>
                  </div>
                </div>

                {selectedDonation.collectionInstructions && selectedMatch.status !== 'completed' && (
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center shrink-0">
                      <AlertCircle className="w-5 h-5 text-slate-400" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Instructions</p>
                      <p className="text-slate-700 font-medium">{selectedDonation.collectionInstructions}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-3">
                {selectedMatch.status !== 'completed' && (
                  <a 
                    href={`https://www.google.com/maps/search/?api=1&query=${selectedDonation.location.lat},${selectedDonation.location.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 py-4 bg-slate-100 text-slate-900 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-200 transition-all"
                  >
                    <MapPin className="w-5 h-5" />
                    Get Directions
                  </a>
                )}
                
                {userProfile.role === 'recipient' && selectedMatch.status === 'pending' && (
                  <button 
                    onClick={() => updateMatchStatus(selectedMatch.id, selectedDonation.id, 'accepted')}
                    className="flex-[2] py-4 bg-emerald-600 text-white rounded-2xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100"
                  >
                    Accept Match
                  </button>
                )}

                {userProfile.role === 'recipient' && selectedMatch.status === 'accepted' && (
                  <button 
                    onClick={() => updateMatchStatus(selectedMatch.id, selectedDonation.id, 'completed')}
                    className="flex-[2] py-4 bg-emerald-600 text-white rounded-2xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100"
                  >
                    Mark as Collected
                  </button>
                )}

                {userProfile.role === 'donor' && selectedMatch.status === 'pending' && (
                  <div className="flex-[2] py-4 bg-amber-50 text-amber-700 rounded-2xl font-bold flex items-center justify-center text-sm">
                    Waiting for recipient...
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
