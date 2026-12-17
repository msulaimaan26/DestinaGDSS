'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { formatINR } from '@/lib/utils/currency';
import { useApp } from '@/lib/context/AppContext';
import { 
  Vote, 
  Star, 
  MapPin, 
  CheckCircle2, 
  AlertCircle, 
  BrainCircuit, 
  ChevronRight, 
  MessageSquare,
  Sparkles
} from 'lucide-react';

export default function TripVotingPage() {
  const params = useParams();
  const tripId = params.id as string;
  const { trips, destinations, currentUser, submitVote } = useApp();

  const trip = trips.find(t => t.id === tripId);

  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [comments, setComments] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<Record<string, { type: 'success' | 'info'; message: string }>>({});

  if (!trip) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <p className="text-sm text-slate-500">Trip not found.</p>
      </div>
    );
  }

  const candidateDestinations = destinations.filter(d => 
    trip.candidateDestinationIds.includes(d.id)
  );

  const handleStarClick = (destinationId: string, starVal: number) => {
    setRatings(prev => ({ ...prev, [destinationId]: starVal }));
  };

  const handleCastVote = async (destinationId: string) => {
    const starRating = ratings[destinationId] || 5;
    const comment = comments[destinationId] || '';

    const res = await submitVote(trip.id, destinationId, starRating, comment);
    setFeedback(prev => ({
      ...prev,
      [destinationId]: { type: 'success', message: res.message },
    }));
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Breadcrumb */}
      <div className="flex items-center space-x-2 text-xs text-slate-500">
        <Link href="/dashboard" className="hover:text-slate-800">Dashboard</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href={`/trips/${trip.id}`} className="hover:text-slate-800">{trip.title}</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-semibold text-slate-800">Voting & Qualitative Rating</span>
      </div>

      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded bg-blue-50 text-blue-700 text-xs font-semibold mb-1">
            <Vote className="w-3.5 h-3.5" />
            <span>Peer Deliberation Module</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Destination Balloting & Star Ratings
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-xl">
            Cast your 1-5 star evaluation for each candidate. The system prevents duplicate votes by automatically updating your existing ballot.
          </p>
        </div>

        <Link
          href={`/trips/${trip.id}/recommendation`}
          className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white shadow-md shadow-teal-600/20 transition-all flex-shrink-0"
        >
          <BrainCircuit className="w-4 h-4" />
          <span>Go to AI Results</span>
        </Link>
      </div>

      {/* Candidate Voting List */}
      <div className="space-y-6">
        {candidateDestinations.map(dest => {
          // Existing vote cast by current user for this destination
          const myVote = trip.votes.find(
            v => v.memberId === currentUser?.id && v.destinationId === dest.id
          );

          // All votes for this destination
          const allDestVotes = trip.votes.filter(v => v.destinationId === dest.id);
          const currentRating = ratings[dest.id] !== undefined ? ratings[dest.id] : (myVote?.rating || 0);

          return (
            <div
              key={dest.id}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:border-slate-300 transition-all p-5 sm:p-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                
                {/* Image & Quick Specs (4 cols) */}
                <div className="md:col-span-4 space-y-2">
                  <div className="h-40 rounded-xl overflow-hidden relative bg-slate-100">
                    <img src={dest.imageUrl} alt={dest.name} className="w-full h-full object-cover" />
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-bold bg-white/90 text-slate-800">
                      {dest.category}
                    </span>
                    <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded text-xs font-bold bg-teal-600 text-white">
                      {formatINR(dest.estimatedBudgetPerPerson)}
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-900 text-sm">{dest.name}</h3>
                  <p className="text-[11px] text-slate-500">{dest.area} • {dest.travelDistanceKm} km from {trip.originCity}</p>
                </div>

                {/* Ballot Form & Peer Opinions (8 cols) */}
                <div className="md:col-span-8 flex flex-col justify-between space-y-4">
                  
                  <div className="space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                        {myVote ? 'Your Submitted Ballot' : 'Cast Your Evaluation'}
                      </span>
                      {myVote && (
                        <span className="text-[10px] bg-emerald-50 text-emerald-700 font-semibold px-2 py-0.5 rounded flex items-center space-x-1">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Ballot Recorded</span>
                        </span>
                      )}
                    </div>

                    {/* Star Rating Picker */}
                    <div className="flex items-center space-x-3">
                      <span className="text-xs text-slate-600 font-medium">Your Rating:</span>
                      <div className="flex items-center space-x-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => handleStarClick(dest.id, star)}
                            className="p-1 hover:scale-110 transition-transform focus:outline-none"
                            title={`${star} Star`}
                          >
                            <Star
                              className={`w-6 h-6 ${
                                star <= currentRating
                                  ? 'text-amber-400 fill-amber-400'
                                  : 'text-slate-200'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                      <span className="text-xs font-bold text-slate-700">
                        {currentRating > 0 ? `${currentRating} of 5 Stars` : 'Select stars'}
                      </span>
                    </div>

                    {/* Comment box */}
                    <div>
                      <input
                        type="text"
                        placeholder="Add a brief note (e.g. 'Loved the water sports option', 'A bit pricey')..."
                        value={comments[dest.id] !== undefined ? comments[dest.id] : (myVote?.comment || '')}
                        onChange={(e) => setComments(prev => ({ ...prev, [dest.id]: e.target.value }))}
                        className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                      />
                    </div>

                    {/* Peer Feedback Feed */}
                    {allDestVotes.length > 0 && (
                      <div className="p-2.5 bg-slate-50 rounded-xl space-y-1.5 text-xs">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                          Group Member Ballots ({allDestVotes.length})
                        </span>
                        <div className="space-y-1 max-h-24 overflow-y-auto pr-1">
                          {allDestVotes.map(vote => (
                            <div key={vote.id} className="flex items-center justify-between text-[11px] text-slate-600">
                              <span className="font-semibold text-slate-800">{vote.memberName}:</span>
                              <div className="flex items-center space-x-2">
                                <span className="text-amber-600 font-bold">{vote.rating} ★</span>
                                {vote.comment && <span className="text-slate-500 italic truncate max-w-xs">&ldquo;{vote.comment}&rdquo;</span>}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Submission Row */}
                  <div className="flex items-center justify-between pt-2">
                    {feedback[dest.id] ? (
                      <span className="text-xs text-emerald-700 font-medium">
                        {feedback[dest.id].message}
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-400">
                        Duplicate prevention enabled: multiple clicks update your ballot.
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => handleCastVote(dest.id)}
                      disabled={currentRating === 0}
                      className="px-4 py-1.5 rounded-lg text-xs font-bold bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white transition-colors"
                    >
                      {myVote ? 'Update Ballot' : 'Submit Ballot'}
                    </button>
                  </div>

                </div>

              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
}
