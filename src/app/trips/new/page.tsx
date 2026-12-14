'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/context/AppContext';
import { formatINR } from '@/lib/utils/currency';
import { MapPin, Calendar, Compass, ArrowRight, Check, AlertCircle } from 'lucide-react';

export default function CreateTripPage() {
  const router = useRouter();
  const { destinations, createTrip, currentUser, isLoading } = useApp();

  const [title, setTitle] = useState('');
  const [originCity, setOriginCity] = useState('');
  const [description, setDescription] = useState('');
  const [budget, setBudget] = useState(18000);
  const [distance, setDistance] = useState(450);
  const [duration, setDuration] = useState(4);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedDestIds, setSelectedDestIds] = useState<string[]>(
    destinations.slice(0, 4).map(d => d.id)
  );

  const toggleDestination = (id: string) => {
    if (selectedDestIds.includes(id)) {
      if (selectedDestIds.length <= 2) {
        alert('Please keep at least 2 candidate destinations for the group to evaluate.');
        return;
      }
      setSelectedDestIds(prev => prev.filter(dId => dId !== id));
    } else {
      setSelectedDestIds(prev => [...prev, id]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !originCity) return;

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const newTripId = await createTrip({
        title,
        originCity,
        description,
        groupTargetBudget: Number(budget),
        groupMaxDistanceKm: Number(distance),
        groupDurationDays: Number(duration),
        candidateDestinationIds: selectedDestIds,
      });

      router.push(`/trips/${newTripId}`);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to create trip. Please ensure you are signed in.');
      setSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center text-sm text-slate-500">
        Loading...
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center mx-auto border border-teal-200">
          <Compass className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Sign In Required</h2>
        <p className="text-xs text-slate-500">You must be signed in to create a new group trip.</p>
        <a
          href="/auth/login"
          className="inline-block px-5 py-2.5 rounded-xl text-xs font-bold bg-teal-600 text-white hover:bg-teal-700"
        >
          Sign In
        </a>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-md p-6 sm:p-8 space-y-6">
        
        <div>
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded bg-teal-50 text-teal-700 text-xs font-semibold mb-2">
            <Compass className="w-3.5 h-3.5" />
            <span>Trip Management Module</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Create a New Group Trip</h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Define basic constraints and candidate destinations for your group to evaluate.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Trip Basics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Trip Title</label>
              <input
                type="text"
                required
                placeholder="e.g. Annual Semester End Vacation"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Departure / Origin City</label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  placeholder="e.g. Bangalore Hub"
                  value={originCity}
                  onChange={(e) => setOriginCity(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Estimated Trip Duration (Days)</label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="number"
                  min={1}
                  max={14}
                  required
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Trip Purpose & Notes</label>
              <textarea
                rows={2}
                placeholder="Share any special goals (e.g. celebrate graduation, adventure sports, chill lakeside)..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
              />
            </div>
          </div>

          {/* Group Baseline Thresholds */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Group Baseline Constraints
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Target Budget per Person</span>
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
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Max Travel Radius</span>
                  <span className="text-teal-600 font-bold">{distance} km</span>
                </div>
                <input
                  type="range"
                  min={100}
                  max={1000}
                  step={50}
                  value={distance}
                  onChange={(e) => setDistance(Number(e.target.value))}
                  className="w-full accent-teal-600 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Shortlist Candidate Destinations */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Select Candidate Destinations ({selectedDestIds.length} shortlisted)
                </h3>
                <p className="text-[11px] text-slate-500">Pick options your group members will vote and express preferences on.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-80 overflow-y-auto pr-1">
              {destinations.map((dest) => {
                const isSelected = selectedDestIds.includes(dest.id);
                return (
                  <div
                    key={dest.id}
                    onClick={() => toggleDestination(dest.id)}
                    className={`flex items-center space-x-3 p-3 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'border-teal-500 bg-teal-50/40 ring-1 ring-teal-500/20'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className={`w-5 h-5 rounded flex items-center justify-center flex-shrink-0 border ${
                      isSelected ? 'bg-teal-600 border-teal-600 text-white' : 'border-slate-300 bg-white'
                    }`}>
                      {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>

                    <img
                      src={dest.imageUrl}
                      alt={dest.name}
                      className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                    />

                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">{dest.name}</p>
                      <p className="text-[10px] text-slate-500">{dest.category} • {formatINR(dest.estimatedBudgetPerPerson)} • {dest.travelDistanceKm} km</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Submit */}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
            <button
              type="button"
              onClick={() => router.back()}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white shadow-md shadow-teal-600/20 transition-all disabled:opacity-50"
            >
              <span>{submitting ? 'Creating Trip...' : 'Create Trip & Open Workspace'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
