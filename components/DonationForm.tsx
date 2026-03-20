import React, { useState, useRef } from 'react';
import { Camera, Upload, Loader2, CheckCircle2, AlertCircle, X, MapPin } from 'lucide-react';
import { analyzeFoodImage } from '../services/geminiService';
import { db, auth } from '../firebase';
import { collection, addDoc } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export default function DonationForm({ onSuccess }: { onSuccess: () => void }) {
  const [image, setImage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [analysis, setAnalysis] = useState<any>(null);
  const [foodType, setFoodType] = useState('');
  const [quantity, setQuantity] = useState('');
  const [address, setAddress] = useState('');
  const [location, setLocation] = useState<{ lat: number; lng: number }>({ lat: 0, lng: 0 });
  const [gettingLocation, setGettingLocation] = useState(false);
  const [expiryDate, setExpiryDate] = useState(new Date(Date.now() + 86400000).toISOString().split('T')[0]);

  const getCurrentLocation = () => {
    setGettingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setLocation({ lat: latitude, lng: longitude });
        
        try {
          // Use OpenStreetMap's Nominatim for free reverse geocoding
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`,
            {
              headers: {
                'Accept-Language': 'en',
                'User-Agent': 'FoodRescueApp/1.0'
              }
            }
          );
          const data = await response.json();
          if (data.display_name) {
            setAddress(data.display_name);
          }
        } catch (error) {
          console.error('Reverse geocoding failed:', error);
          // Fallback: just keep the coordinates, user can still type address
        } finally {
          setGettingLocation(false);
        }
      },
      (error) => {
        console.error('Error getting location:', error);
        setGettingLocation(false);
      }
    );
  };
  const [collectionInstructions, setCollectionInstructions] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        setImage(base64);
        setAnalyzing(true);
        const result = await analyzeFoodImage(base64);
        setAnalysis(result);
        if (result) {
          setFoodType(result.detectedType || '');
          setQuantity(result.estimatedQuantity || '');
        }
        setAnalyzing(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;
    
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'donations'), {
        donorId: auth.currentUser.uid,
        foodType,
        quantity,
        expiryDate,
        collectionInstructions,
        status: 'available',
        imageUrl: image,
        aiAnalysis: analysis,
        createdAt: new Date().toISOString(),
        location: { 
          ...location,
          address: address
        }
      });
      onSuccess();
    } catch (error) {
      console.error('Donation failed:', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white rounded-3xl p-6 shadow-2xl shadow-emerald-100 border border-emerald-50"
    >
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Share Surplus</h2>
        <button onClick={onSuccess} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
          <X className="w-5 h-5 text-slate-400" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="relative">
          {!image ? (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full aspect-video border-2 border-dashed border-emerald-200 rounded-2xl flex flex-col items-center justify-center gap-3 hover:bg-emerald-50 hover:border-emerald-400 transition-all group"
            >
              <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                <Camera className="w-6 h-6 text-emerald-600" />
              </div>
              <div className="text-center">
                <p className="font-bold text-emerald-800">Snap or Upload Food</p>
                <p className="text-xs text-emerald-600">AI will detect type & quantity</p>
              </div>
            </button>
          ) : (
            <div className="relative aspect-video rounded-2xl overflow-hidden group">
              <img src={image} alt="Preview" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => { setImage(null); setAnalysis(null); }}
                  className="bg-white text-red-600 px-4 py-2 rounded-xl font-bold text-sm"
                >
                  Remove Image
                </button>
              </div>
              {analyzing && (
                <div className="absolute inset-0 bg-emerald-600/80 backdrop-blur-sm flex flex-col items-center justify-center text-white">
                  <Loader2 className="w-8 h-8 animate-spin mb-2" />
                  <p className="font-bold">AI Analyzing...</p>
                </div>
              )}
            </div>
          )}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageUpload}
            accept="image/*"
            className="hidden"
          />
        </div>

        <AnimatePresence>
          {analysis && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="bg-emerald-50 rounded-2xl p-4 border border-emerald-100"
            >
              <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm mb-2">
                <CheckCircle2 className="w-4 h-4" />
                AI Detected
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-emerald-600 font-bold">Type</p>
                  <p className="font-bold text-slate-900">{analysis.detectedType}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-emerald-600 font-bold">Freshness</p>
                  <div className="flex items-center gap-1">
                    <div className="flex-1 h-1.5 bg-emerald-200 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-emerald-500" 
                        style={{ width: `${analysis.freshnessScore * 10}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold text-emerald-700">{analysis.freshnessScore}/10</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Food Type</label>
            <input
              type="text"
              value={foodType}
              onChange={(e) => setFoodType(e.target.value)}
              placeholder="e.g. Cooked Rice, Fresh Apples"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Quantity</label>
            <input
              type="text"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="e.g. 5kg, 10 packs"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
              required
            />
          </div>
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Pickup Address</label>
              <button
                type="button"
                onClick={getCurrentLocation}
                disabled={gettingLocation}
                className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest flex items-center gap-1 hover:text-emerald-700 disabled:opacity-50"
              >
                {gettingLocation ? <Loader2 className="w-3 h-3 animate-spin" /> : <MapPin className="w-3 h-3" />}
                {location.lat !== 0 ? 'Location Captured' : 'Use Current Location'}
              </button>
            </div>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Enter full address for pickup"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Expiry Date</label>
            <input
              type="date"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Collection Instructions</label>
            <textarea
              value={collectionInstructions}
              onChange={(e) => setCollectionInstructions(e.target.value)}
              placeholder="e.g. Pick up at back entrance, call 555-0123"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all min-h-[100px]"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting || analyzing}
          className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-bold shadow-lg shadow-emerald-200 hover:bg-emerald-700 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Confirm Donation'}
        </button>
      </form>
    </motion.div>
  );
}
