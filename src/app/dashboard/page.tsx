'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/lib/context/AppContext';
import { formatINR } from '@/lib/utils/currency';
import { 
  Users, 
  PlusCircle, 
  KeyRound, 
  Calendar, 
  MapPin, 
  ArrowRight, 
  BrainCircuit, 
  Vote, 
  CheckCircle2, 
  Clock, 
  Sliders,
  IndianRupee
} from 'lucide-react';

export default function DashboardPage() {
  const { currentUser, trips, joinTripByCode, isLoading } = useApp();
  const [joinCode, setJoinCode] = useState('');
  const [joinFeedback, setJoinFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center text-sm text-slate-500">
        Loading your workspace...
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center mx-auto border border-teal-200">
          <Users className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Sign In to Access Group Trips</h2>
        <p className="text-xs text-slate-500">
          Create an account or sign in to create trips, join with an invitation code, submit preferences, and vote.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Link href="/auth/login" className="px-5 py-2.5 rounded-xl text-xs font-bold bg-teal-600 text-white hover:bg-teal-700">
            Sign In
          </Link>
          <Link href="/auth/register" className="px-5 py-2.5 rounded-xl text-xs font-bold border border-slate-200 text-slate-700 hover:bg-slate-50">
            Register
          </Link>
        </div>
      </div>
    );
  }

  // Trips where user is a member
  const userTrips = trips.filter(trip => 
    trip.members.some(m => m.id === currentUser?.id)
  );

  const handleJoinTrip = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCode.trim()) return;
    const res = await joinTripByCode(joinCode);
    if (res.success) {
      setJoinFeedback({ type: 'success', message: res.message });
      setJoinCode('');
    } else {
      setJoinFeedback({ type: 'error', message: res.message });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'preferences_gathering':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            <Clock className="w-3 h-3" />
            <span>Preferences Gathering</span>
          </span>
        );
      case 'voting_active':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
            <Vote className="w-3 h-3" />
            <span>Voting Active</span>
          </span>
        );
      case 'recommendation_ready':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3" />
            <span>Decision Reached</span>
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-teal-900 via-teal-800 to-slate-900 rounded-2xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 text-teal-300 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>Multi-Agent Decision Support Workspace</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {currentUser ? currentUser.name : 'Researcher'}!
            </h1>
            <p className="text-xs sm:text-sm text-teal-100 max-w-xl">
              Collaborate with your travel group, submit individual constraints, rate candidate destinations, and let the AI recommendation engine calculate the optimal consensus.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/trips/new"
              className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-teal-400 hover:bg-teal-300 text-slate-950 shadow-md transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create New Trip</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Quick Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Your Active Trips</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{userTrips.length}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Preferences Submitted</p>
          <p className="text-2xl font-bold text-teal-600 mt-1">
            {userTrips.filter(t => t.preferences.some(p => p.memberId === currentUser?.id)).length}
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Votes Cast</p>
          <p className="text-2xl font-bold text-blue-600 mt-1">
            {userTrips.filter(t => t.votes.some(v => v.memberId === currentUser?.id)).length}
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Group Decision Method</p>
          <p className="text-xs font-bold text-emerald-700 mt-2">MCDA + WSM</p>
        </div>
      </div>

      {/* Main Grid: My Trips & Join Trip */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column (2 Cols): Trips List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
              <Users className="w-5 h-5 text-teal-600" />
              <span>Group Trips ({userTrips.length})</span>
            </h2>
          </div>

          {userTrips.length === 0 ? (
            <div className="bg-white p-8 rounded-2xl border border-dashed border-slate-300 text-center space-y-3">
              <p className="text-sm text-slate-600 font-medium">You haven&apos;t joined or created any trips yet.</p>
              <Link
                href="/trips/new"
                className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-teal-600 text-white"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Create your first trip</span>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {userTrips.map((trip) => {
                const myPref = trip.preferences.find(p => p.memberId === currentUser?.id);
                const myVotes = trip.votes.filter(v => v.memberId === currentUser?.id);

                return (
                  <div
                    key={trip.id}
                    className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:shadow-md transition-shadow space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                      <div>
                        <div className="flex items-center space-x-2">
                          <h3 className="font-bold text-slate-900 text-base">{trip.title}</h3>
                          <span className="font-mono text-[11px] bg-slate-100 px-2 py-0.5 rounded text-slate-600 font-semibold">
                            {trip.code}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5 flex items-center space-x-3">
                          <span className="flex items-center space-x-1">
                            <MapPin className="w-3 h-3 text-slate-400" />
                            <span>Origin: {trip.originCity}</span>
                          </span>
                          <span className="flex items-center space-x-1">
                            <IndianRupee className="w-3 h-3 text-slate-400" />
                            <span>Target: {formatINR(trip.groupTargetBudget)}</span>
                          </span>
                        </p>
                      </div>
                      {getStatusBadge(trip.status)}
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-2">
                      {trip.description}
                    </p>

                    {/* Member & Action Ribbon */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                      
                      {/* Members Avatar Pile */}
                      <div className="flex items-center space-x-2">
                        <div className="flex -space-x-2 overflow-hidden">
                          {trip.members.map((m) => (
                            <img
                              key={m.id}
                              src={m.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80'}
                              alt={m.name}
                              title={`${m.name} (${m.isLeader ? 'Leader' : 'Member'})`}
                              className="inline-block h-7 w-7 rounded-full ring-2 ring-white object-cover"
                            />
                          ))}
                        </div>
                        <span className="text-xs text-slate-500 font-medium">
                          {trip.members.length} participant{trip.members.length > 1 ? 's' : ''}
                        </span>
                      </div>

                      {/* Action Links */}
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/trips/${trip.id}/preferences`}
                          className={`inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                            myPref
                              ? 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                              : 'bg-amber-50 text-amber-800 border-amber-300 font-bold hover:bg-amber-100'
                          }`}
                        >
                          <Sliders className="w-3.5 h-3.5" />
                          <span>{myPref ? 'Edit Preferences' : 'Submit Preferences'}</span>
                        </Link>

                        <Link
                          href={`/trips/${trip.id}/voting`}
                          className={`inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                            myVotes.length > 0
                              ? 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <Vote className="w-3.5 h-3.5" />
                          <span>Voting ({myVotes.length})</span>
                        </Link>

                        <Link
                          href={`/trips/${trip.id}/recommendation`}
                          className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white shadow-xs transition-colors"
                        >
                          <BrainCircuit className="w-3.5 h-3.5" />
                          <span>AI Decision</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>

                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column (1 Col): Join a Trip & Academic Guide */}
        <div className="space-y-6">
          
          {/* Join with Invite Code Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center">
                <KeyRound className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Join an Existing Trip</h3>
                <p className="text-[11px] text-slate-500">Enter a 9-digit trip passkey</p>
              </div>
            </div>

            <form onSubmit={handleJoinTrip} className="space-y-3">
              <div>
                <input
                  type="text"
                  placeholder="e.g. TRIP-7492"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 uppercase font-mono tracking-wider focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
              </div>

              {joinFeedback && (
                <div
                  className={`p-2.5 rounded-lg text-xs font-medium ${
                    joinFeedback.type === 'success'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-rose-50 text-rose-800 border border-rose-200'
                  }`}
                >
                  {joinFeedback.message}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2 px-3 rounded-lg text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white transition-colors"
              >
                Join Group Workspace
              </button>
            </form>
          </div>

          {/* College Project Helper Box */}
          <div className="bg-teal-50/70 rounded-2xl border border-teal-200 p-5 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-teal-800 flex items-center space-x-1.5">
              <BrainCircuit className="w-4 h-4 text-teal-600" />
              <span>Viva Demonstration Guide</span>
            </h4>
            <p className="text-xs text-teal-900 leading-relaxed">
              To demonstrate group consensus during your project viva:
            </p>
            <ol className="text-xs text-teal-800 space-y-2 list-decimal list-inside leading-relaxed">
              <li>Open <span className="font-semibold">TRIP-7492</span> (Computer Science Graduation Getaway).</li>
              <li>Switch users using the top navbar persona picker (e.g. Alex &rarr; Sarah).</li>
              <li>Submit divergent preferences and cast candidate votes.</li>
              <li>Watch the AI Suitability Score recalculate in real-time!</li>
            </ol>
          </div>

        </div>

      </div>

    </div>
  );
}
