'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useApp } from '@/lib/context/AppContext';
import { formatINR } from '@/lib/utils/currency';
import { 
  Users, 
  MapPin, 
  Calendar, 
  Sliders, 
  Vote, 
  BrainCircuit, 
  Copy, 
  Check, 
  CheckCircle2, 
  Clock, 
  ArrowRight,
  ShieldAlert,
  ChevronRight
} from 'lucide-react';

export default function TripOverviewPage() {
  const params = useParams();
  const router = useRouter();
  const tripId = params.id as string;
  const { trips, destinations, currentUser, updateTripStatus } = useApp();
  const [copied, setCopied] = useState(false);

  const trip = trips.find(t => t.id === tripId);

  if (!trip) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-800">Trip not found</h2>
        <p className="text-xs text-slate-500">The trip you requested does not exist or has been removed.</p>
        <Link href="/dashboard" className="inline-block px-4 py-2 rounded-lg text-xs font-semibold bg-teal-600 text-white">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const candidateDestinations = destinations.filter(d => 
    trip.candidateDestinationIds.includes(d.id)
  );

  const isLeader = currentUser?.id === trip.leaderId;
  const myPref = trip.preferences.find(p => p.memberId === currentUser?.id);
  const myVotes = trip.votes.filter(v => v.memberId === currentUser?.id);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(trip.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Breadcrumb Navigation */}
      <div className="flex items-center space-x-2 text-xs text-slate-500">
        <Link href="/dashboard" className="hover:text-slate-800">Trips Dashboard</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-semibold text-slate-800 truncate">{trip.title}</span>
      </div>

      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-slate-100 pb-6">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <span className="text-[11px] font-mono font-bold bg-teal-50 text-teal-700 px-2 py-0.5 rounded border border-teal-200">
                {trip.code}
              </span>
              <span className="text-xs text-slate-400">• Created on {new Date(trip.createdAt).toLocaleDateString()}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">{trip.title}</h1>
            <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">{trip.description}</p>
          </div>

          {/* Invite Code & Share Box */}
          <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-2 flex-shrink-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Share Trip Passkey</p>
            <div className="flex items-center space-x-2">
              <span className="text-base font-mono font-bold text-slate-800 tracking-widest">{trip.code}</span>
              <button
                onClick={handleCopyCode}
                className="p-1.5 rounded-md hover:bg-white text-slate-600 hover:text-teal-600 border border-transparent hover:border-slate-200 transition-colors"
                title="Copy code to clipboard"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[10px] text-slate-400">Classmates enter this on their dashboard.</p>
          </div>
        </div>

        {/* Constraints Quick Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Origin City</span>
            <span className="font-bold text-slate-800">{trip.originCity}</span>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Group Target Budget</span>
            <span className="font-bold text-teal-700">{formatINR(trip.groupTargetBudget)} / person</span>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Max Distance</span>
            <span className="font-bold text-slate-800">{trip.groupMaxDistanceKm} km</span>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Group Duration</span>
            <span className="font-bold text-slate-800">{trip.groupDurationDays} Days</span>
          </div>
        </div>

        {/* Phase Transition Progress Bar */}
        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Decision Workflow Phase
            </span>
            {isLeader && (
              <div className="flex items-center space-x-1">
                <span className="text-[10px] text-slate-400 mr-1">Coordinator Controls:</span>
                <button
                  onClick={() => updateTripStatus(trip.id, 'preferences_gathering')}
                  className={`px-2 py-1 rounded text-[10px] font-semibold transition-all ${
                    trip.status === 'preferences_gathering' ? 'bg-amber-600 text-white' : 'bg-white text-slate-600 border'
                  }`}
                >
                  Preferences
                </button>
                <button
                  onClick={() => updateTripStatus(trip.id, 'voting_active')}
                  className={`px-2 py-1 rounded text-[10px] font-semibold transition-all ${
                    trip.status === 'voting_active' ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 border'
                  }`}
                >
                  Voting
                </button>
                <button
                  onClick={() => updateTripStatus(trip.id, 'recommendation_ready')}
                  className={`px-2 py-1 rounded text-[10px] font-semibold transition-all ${
                    trip.status === 'recommendation_ready' ? 'bg-emerald-600 text-white' : 'bg-white text-slate-600 border'
                  }`}
                >
                  Decided
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
            <div className={`p-3 rounded-lg border flex items-center space-x-3 ${
              trip.status === 'preferences_gathering' 
                ? 'bg-amber-50/80 border-amber-300 text-amber-900 font-semibold' 
                : 'bg-white border-slate-200 text-slate-600'
            }`}>
              <Sliders className="w-4 h-4 text-amber-600 flex-shrink-0" />
              <div>
                <p className="font-bold">1. Preferences Gathering</p>
                <p className="text-[10px] text-slate-500">{trip.preferences.length} of {trip.members.length} submitted</p>
              </div>
            </div>

            <div className={`p-3 rounded-lg border flex items-center space-x-3 ${
              trip.status === 'voting_active' 
                ? 'bg-blue-50/80 border-blue-300 text-blue-900 font-semibold' 
                : 'bg-white border-slate-200 text-slate-600'
            }`}>
              <Vote className="w-4 h-4 text-blue-600 flex-shrink-0" />
              <div>
                <p className="font-bold">2. Peer Voting Round</p>
                <p className="text-[10px] text-slate-500">{trip.votes.length} ballots recorded</p>
              </div>
            </div>

            <div className={`p-3 rounded-lg border flex items-center space-x-3 ${
              trip.status === 'recommendation_ready' 
                ? 'bg-emerald-50/80 border-emerald-300 text-emerald-900 font-semibold' 
                : 'bg-white border-slate-200 text-slate-600'
            }`}>
              <BrainCircuit className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <div>
                <p className="font-bold">3. AI Consensus Decision</p>
                <p className="text-[10px] text-slate-500">Weighted MCDA Engine</p>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Grid: Group Members & Candidate Destinations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column (2 Cols): Shortlisted Candidate Destinations */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              Shortlisted Candidates ({candidateDestinations.length})
            </h2>
            <Link
              href={`/trips/${trip.id}/voting`}
              className="text-xs font-semibold text-teal-600 hover:text-teal-700 flex items-center space-x-1"
            >
              <span>Cast or Review Ballots</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {candidateDestinations.map(dest => {
              const destVotes = trip.votes.filter(v => v.destinationId === dest.id);
              const avgVotes = destVotes.length > 0 
                ? (destVotes.reduce((sum, v) => sum + v.rating, 0) / destVotes.length).toFixed(1)
                : 'No votes';

              return (
                <div
                  key={dest.id}
                  className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="h-36 relative overflow-hidden bg-slate-100">
                      <img src={dest.imageUrl} alt={dest.name} className="w-full h-full object-cover" />
                      <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded text-[10px] font-bold bg-white/90 text-slate-800">
                        {dest.category}
                      </span>
                      <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded text-xs font-bold bg-slate-900/80 text-white backdrop-blur-xs">
                        {formatINR(dest.estimatedBudgetPerPerson)} / person
                      </span>
                    </div>

                    <div className="p-4 space-y-2">
                      <h3 className="font-bold text-slate-900 text-sm truncate">{dest.name}</h3>
                      <p className="text-[11px] text-slate-500">{dest.area} • {dest.travelDistanceKm} km away</p>
                      <div className="flex flex-wrap gap-1">
                        {dest.activities.slice(0, 3).map(act => (
                          <span key={act} className="text-[9px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                            {act}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span>Group Score: <strong className="text-slate-800">{avgVotes}</strong> ★ ({destVotes.length})</span>
                    <Link
                      href={`/trips/${trip.id}/voting`}
                      className="text-teal-600 font-semibold hover:underline"
                    >
                      Vote Now
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column (1 Col): Members Status & Quick Actions */}
        <div className="space-y-6">
          
          {/* Quick Action Navigation */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Your Participation Status
            </h3>

            <div className="space-y-2">
              <Link
                href={`/trips/${trip.id}/preferences`}
                className={`w-full flex items-center justify-between p-3 rounded-xl border text-xs font-medium transition-all ${
                  myPref 
                    ? 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    : 'bg-amber-50 border-amber-300 text-amber-900 font-bold hover:bg-amber-100'
                }`}
              >
                <div className="flex items-center space-x-2.5">
                  <Sliders className="w-4 h-4 text-teal-600" />
                  <span>{myPref ? 'Preferences Submitted' : 'Submit Personal Preferences'}</span>
                </div>
                {myPref ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <ArrowRight className="w-4 h-4" />}
              </Link>

              <Link
                href={`/trips/${trip.id}/voting`}
                className={`w-full flex items-center justify-between p-3 rounded-xl border text-xs font-medium transition-all ${
                  myVotes.length > 0
                    ? 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    : 'bg-blue-50 border-blue-200 text-blue-900 font-bold hover:bg-blue-100'
                }`}
              >
                <div className="flex items-center space-x-2.5">
                  <Vote className="w-4 h-4 text-blue-600" />
                  <span>Cast Peer Votes ({myVotes.length}/{candidateDestinations.length})</span>
                </div>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href={`/trips/${trip.id}/recommendation`}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-md shadow-teal-600/20 transition-all"
              >
                <div className="flex items-center space-x-2.5">
                  <BrainCircuit className="w-4 h-4" />
                  <span>Execute AI Recommendation</span>
                </div>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Members List */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Group Members ({trip.members.length})
              </h3>
              <span className="text-[10px] text-teal-600 font-semibold">Active Roster</span>
            </div>

            <div className="divide-y divide-slate-100">
              {trip.members.map(member => (
                <div key={member.id} className="py-2.5 flex items-center justify-between">
                  <div className="flex items-center space-x-2.5">
                    <img
                      src={member.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80'}
                      alt={member.name}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                    <div>
                      <p className="text-xs font-bold text-slate-800">
                        {member.name}
                        {member.isLeader && (
                          <span className="ml-1.5 text-[9px] bg-teal-100 text-teal-800 px-1.5 py-0.2 rounded font-semibold">
                            Leader
                          </span>
                        )}
                      </p>
                      <p className="text-[10px] text-slate-400">{member.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-1.5 text-[10px]">
                    <span 
                      title={member.hasSubmittedPreferences ? "Preferences submitted" : "Preferences pending"}
                      className={`px-1.5 py-0.5 rounded font-medium ${
                        member.hasSubmittedPreferences ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-400'
                      }`}
                    >
                      Pref {member.hasSubmittedPreferences ? '✓' : '—'}
                    </span>
                    <span 
                      title={member.hasVoted ? "Voted" : "Vote pending"}
                      className={`px-1.5 py-0.5 rounded font-medium ${
                        member.hasVoted ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-400'
                      }`}
                    >
                      Vote {member.hasVoted ? '✓' : '—'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
