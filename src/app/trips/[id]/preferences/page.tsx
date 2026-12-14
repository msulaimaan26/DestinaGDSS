'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useApp } from '@/lib/context/AppContext';
import { DestinationCategory } from '@/lib/types';
import { AVAILABLE_ACTIVITIES } from '@/lib/data/destinations';
import { formatINR } from '@/lib/utils/currency';
import { 
  Sliders, 
  IndianRupee, 
  Navigation, 
  Calendar, 
  Sparkles, 
  ArrowRight, 
  Check, 
  ChevronRight,
  BrainCircuit,
  Info
} from 'lucide-react';

const CATEGORIES: DestinationCategory[] = ['Beach', 'Mountain', 'Heritage', 'Wildlife', 'Adventure'];

export default function TripPreferencesPage() {
  const params = useParams();
  const router = useRouter();
  const tripId = params.id as string;
  const { trips, currentUser, submitPreferences } = useApp();

  const trip = trips.find(t => t.id === tripId);
  const existingPref = trip?.preferences.find(p => p.memberId === currentUser?.id);

  // Form state initialized with existing or trip default values
  const [budget, setBudget] = useState<number>(existingPref?.maxBudget || trip?.groupTargetBudget || 18000);
  const [distance, setDistance] = useState<number>(existingPref?.maxDistanceKm || trip?.groupMaxDistanceKm || 450);
  const [duration, setDuration] = useState<number>(existingPref?.preferredDurationDays || trip?.groupDurationDays || 4);
  const [selectedCategories, setSelectedCategories] = useState<DestinationCategory[]>(
    existingPref?.preferredCategories || ['Beach', 'Mountain']
  );
  const [selectedActivities, setSelectedActivities] = useState<string[]>(
    existingPref?.preferredActivities || ['Water Sports', 'River Rafting', 'Photography']
  );

  // Multi-criteria weights (1 to 10 scale)
  const [weightBudget, setWeightBudget] = useState<number>(existingPref?.weights?.budget || 8);
  const [weightDistance, setWeightDistance] = useState<number>(existingPref?.weights?.distance || 7);
  const [weightDuration, setWeightDuration] = useState<number>(existingPref?.weights?.duration || 7);
  const [weightActivities, setWeightActivities] = useState<number>(existingPref?.weights?.activities || 9);
  const [weightRating, setWeightRating] = useState<number>(existingPref?.weights?.rating || 8);

  const toggleCategory = (cat: DestinationCategory) => {
    if (selectedCategories.includes(cat)) {
      if (selectedCategories.length <= 1) return;
      setSelectedCategories(prev => prev.filter(c => c !== cat));
    } else {
      setSelectedCategories(prev => [...prev, cat]);
    }
  };

  const toggleActivity = (act: string) => {
    if (selectedActivities.includes(act)) {
      if (selectedActivities.length <= 1) return;
      setSelectedActivities(prev => prev.filter(a => a !== act));
    } else {
      setSelectedActivities(prev => [...prev, act]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      alert('Please log in to submit your preferences.');
      return;
    }

    await submitPreferences(tripId, {
      maxBudget: Number(budget),
      maxDistanceKm: Number(distance),
      preferredDurationDays: Number(duration),
      preferredCategories: selectedCategories,
      preferredActivities: selectedActivities,
      weights: {
        budget: Number(weightBudget),
        distance: Number(weightDistance),
        duration: Number(weightDuration),
        activities: Number(weightActivities),
        rating: Number(weightRating),
      },
    });

    router.push(`/trips/${tripId}`);
  };

  if (!trip) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <p className="text-sm text-slate-500">Trip not found.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Breadcrumb */}
      <div className="flex items-center space-x-2 text-xs text-slate-500">
        <Link href="/dashboard" className="hover:text-slate-800">Dashboard</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href={`/trips/${trip.id}`} className="hover:text-slate-800">{trip.title}</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-semibold text-slate-800">Personal Preference Profile</span>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-md p-6 sm:p-8 space-y-8">
        
        {/* Banner */}
        <div className="border-b border-slate-100 pb-5">
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded bg-teal-50 text-teal-700 text-xs font-semibold mb-2">
            <Sliders className="w-3.5 h-3.5" />
            <span>Multi-Criteria Preference Formulation</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Express Your Preferences: {currentUser?.name}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl leading-relaxed">
            The GDSS algorithm aggregates these preferences with those of other group members. 
            Setting realistic constraints prevents destinations outside your budget or travel reach from dominating.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          
          {/* Section 1: Hard Quantitative Constraints */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center space-x-1.5">
              <IndianRupee className="w-4 h-4 text-teal-600" />
              <span>1. Quantitative Constraints</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 bg-slate-50 p-5 rounded-xl border border-slate-200">
              {/* Budget */}
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Your Max Budget</span>
                  <span className="text-teal-600 font-bold">{formatINR(budget)}</span>
                </div>
                <input
                  type="range"
                  min={5000}
                  max={50000}
                  step={500}
                  value={budget}
                  onChange={(e) => setBudget(Number(e.target.value))}
                  className="w-full accent-teal-600 cursor-pointer"
                />
                <p className="text-[10px] text-slate-400 mt-1">Per person total cost</p>
              </div>

              {/* Distance */}
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Max Travel Radius</span>
                  <span className="text-teal-600 font-bold">{distance} km</span>
                </div>
                <input
                  type="range"
                  min={100}
                  max={900}
                  step={50}
                  value={distance}
                  onChange={(e) => setDistance(Number(e.target.value))}
                  className="w-full accent-teal-600 cursor-pointer"
                />
                <p className="text-[10px] text-slate-400 mt-1">From {trip.originCity}</p>
              </div>

              {/* Duration */}
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Preferred Days</span>
                  <span className="text-teal-600 font-bold">{duration} Days</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={8}
                  step={1}
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="w-full accent-teal-600 cursor-pointer"
                />
                <p className="text-[10px] text-slate-400 mt-1">Vacation duration</p>
              </div>
            </div>
          </div>

          {/* Section 2: Preferred Categories */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center space-x-1.5">
              <Sparkles className="w-4 h-4 text-teal-600" />
              <span>2. Preferred Destination Types</span>
            </h3>
            <p className="text-xs text-slate-500">Select at least one landscape category that appeals to you.</p>

            <div className="flex flex-wrap gap-2.5">
              {CATEGORIES.map(cat => {
                const isSelected = selectedCategories.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggleCategory(cat)}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center space-x-2 border transition-all ${
                      isSelected
                        ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    <span>{cat}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 3: Activities & Interests */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center space-x-1.5">
              <Sparkles className="w-4 h-4 text-teal-600" />
              <span>3. Activities & Interests Affinity</span>
            </h3>
            <p className="text-xs text-slate-500">Pick activities you would love to experience on this getaway.</p>

            <div className="flex flex-wrap gap-2">
              {AVAILABLE_ACTIVITIES.map(act => {
                const isSelected = selectedActivities.includes(act);
                return (
                  <button
                    key={act}
                    type="button"
                    onClick={() => toggleActivity(act)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                      isSelected
                        ? 'bg-teal-50 text-teal-800 border-teal-300 font-bold'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {isSelected ? `✓ ${act}` : act}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 4: Criteria Importance Weights (Academic AHP/MCDA) */}
          <div className="space-y-4 p-5 bg-teal-50/50 rounded-2xl border border-teal-200/80">
            <div className="space-y-1">
              <h3 className="text-xs font-bold uppercase tracking-wider text-teal-900 flex items-center space-x-1.5">
                <BrainCircuit className="w-4 h-4 text-teal-600" />
                <span>4. Multi-Criteria Importance Weights (Scale: 1 - 10)</span>
              </h3>
              <p className="text-xs text-teal-800">
                How crucial is each factor to you? The algorithm aggregates all group members&apos; weight vectors.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <span>Budget Strictness</span>
                  <span className="font-bold text-teal-700">{weightBudget} / 10</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={weightBudget}
                  onChange={(e) => setWeightBudget(Number(e.target.value))}
                  className="w-full accent-teal-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <span>Distance Convenience</span>
                  <span className="font-bold text-teal-700">{weightDistance} / 10</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={weightDistance}
                  onChange={(e) => setWeightDistance(Number(e.target.value))}
                  className="w-full accent-teal-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <span>Activity Match Priority</span>
                  <span className="font-bold text-teal-700">{weightActivities} / 10</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={weightActivities}
                  onChange={(e) => setWeightActivities(Number(e.target.value))}
                  className="w-full accent-teal-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <span>Destination Star Rating Importance</span>
                  <span className="font-bold text-teal-700">{weightRating} / 10</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={weightRating}
                  onChange={(e) => setWeightRating(Number(e.target.value))}
                  className="w-full accent-teal-600 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <Link
              href={`/trips/${trip.id}`}
              className="text-xs font-semibold text-slate-600 hover:text-slate-800"
            >
              Cancel
            </Link>
            <button
              type="submit"
              className="inline-flex items-center space-x-2 px-6 py-2.5 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white shadow-md shadow-teal-600/20 transition-all"
            >
              <span>Save & Compute Profile</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </form>

      </div>

    </div>
  );
}
