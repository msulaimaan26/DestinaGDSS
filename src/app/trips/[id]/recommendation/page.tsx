'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useApp } from '@/lib/context/AppContext';
import { MCDARankedResult } from '@/lib/types';
import { runGroupRecommendationEngine, DEFAULT_WEIGHTS, MCDAWeights } from '@/lib/algorithm/mcdaEngine';
import { formatINR } from '@/lib/utils/currency';
import { 
  BrainCircuit, 
  Trophy, 
  Star, 
  MapPin, 
  CheckCircle2, 
  TrendingUp, 
  Sliders, 
  Info, 
  BookOpen, 
  ChevronRight,
  ShieldCheck,
  Sparkles,
  BarChart2
} from 'lucide-react';

export default function AIRecommendationPage() {
  const params = useParams();
  const tripId = params.id as string;
  const { trips, destinations, saveTripRecommendations, loadSavedRecommendations, currentUser, isSupabaseConnected } = useApp();
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [savedResults, setSavedResults] = useState<MCDARankedResult[]>([]);
  const [hasModifiedWeights, setHasModifiedWeights] = useState(false);

  const trip = trips.find(t => t.id === tripId);

  // Dynamic sensitivity analysis sliders
  const [weights, setWeights] = useState<MCDAWeights>(DEFAULT_WEIGHTS);
  const [showFormulaModal, setShowFormulaModal] = useState(false);

  useEffect(() => {
    let active = true;
    if (isSupabaseConnected && tripId) {
      loadSavedRecommendations(tripId).then(res => {
        if (active && res.length > 0) {
          setSavedResults(res);
        }
      });
    }
    return () => { active = false; };
  }, [isSupabaseConnected, tripId, loadSavedRecommendations]);

  const candidateDestinations = useMemo(() => {
    if (!trip) return [];
    return destinations.filter(d => trip.candidateDestinationIds.includes(d.id));
  }, [trip, destinations]);

  // Execute MCDA algorithm (or show persisted DB results when sensitivity sliders haven't been tweaked)
  const liveRankedResults = useMemo(() => {
    if (!trip || candidateDestinations.length === 0) return [];

    return runGroupRecommendationEngine(
      candidateDestinations,
      trip.preferences,
      trip.votes,
      {
        targetBudget: trip.groupTargetBudget,
        maxDistanceKm: trip.groupMaxDistanceKm,
        durationDays: trip.groupDurationDays,
      },
      weights
    );
  }, [candidateDestinations, trip, weights]);

  const rankedResults = !hasModifiedWeights && savedResults.length > 0 ? savedResults : liveRankedResults;

  if (!trip) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <p className="text-sm text-slate-500">Trip not found.</p>
      </div>
    );
  }

  const topResult = rankedResults[0];

  const handleWeightChange = (key: keyof MCDAWeights, value: number) => {
    setHasModifiedWeights(true);
    setWeights(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleResetWeights = () => {
    setHasModifiedWeights(false);
    setWeights(DEFAULT_WEIGHTS);
  };

  const handleSaveToDb = async () => {
    if (liveRankedResults.length === 0) return;
    setIsSaving(true);
    const ok = await saveTripRecommendations(trip.id, liveRankedResults);
    setIsSaving(false);
    if (ok) {
      setSavedResults(liveRankedResults);
      setHasModifiedWeights(false);
      setSaveStatus('Recommendations successfully persisted to database!');
    } else {
      setSaveStatus('Failed to save to database. Ensure permissions allow recommendation updates.');
    }
    setTimeout(() => setSaveStatus(null), 4000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* Breadcrumb */}
      <div className="flex items-center space-x-2 text-xs text-slate-500">
        <Link href="/dashboard" className="hover:text-slate-800">Dashboard</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href={`/trips/${trip.id}`} className="hover:text-slate-800">{trip.title}</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-semibold text-slate-800">AI Decision Support Engine</span>
      </div>

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-teal-950 to-slate-900 text-white rounded-3xl p-6 sm:p-10 shadow-xl border border-slate-800 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 text-xs font-semibold">
              <BrainCircuit className="w-4 h-4 text-teal-400" />
              <span>Multi-Criteria Decision Analysis (MCDA Engine v2.4)</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Group Consensus Recommendation
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Synthesized from {trip.members.length} members ({trip.preferences.length} preference sets, {trip.votes.length} ballots). 
              Calculates compromise suitability using Weighted Sum Model (WSM) with variance-based consensus scoring.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(currentUser?.id === trip.leaderId || currentUser?.role === 'admin') && isSupabaseConnected && (
              <button
                onClick={handleSaveToDb}
                disabled={isSaving}
                className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-teal-500 hover:bg-teal-400 text-slate-950 transition-all flex-shrink-0 disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isSaving ? 'Saving...' : 'Save to Database'}</span>
              </button>
            )}
            <button
              onClick={() => setShowFormulaModal(true)}
              className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 text-teal-200 border border-teal-500/30 transition-all flex-shrink-0"
            >
              <BookOpen className="w-4 h-4" />
              <span>Academic Algorithm Specs</span>
            </button>
          </div>
        </div>

        {saveStatus && (
          <div className="p-3 bg-teal-500/20 border border-teal-400/40 rounded-xl text-xs text-teal-200 flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-teal-300 flex-shrink-0" />
            <span>{saveStatus}</span>
          </div>
        )}

        {/* Group Consensus Index Indicator */}
        {topResult && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-800/80 text-xs">
            <div className="p-3 bg-white/5 rounded-xl border border-white/10">
              <span className="text-slate-400 text-[10px] uppercase font-semibold block">#1 Selected</span>
              <span className="text-base font-bold text-teal-300 truncate block">{topResult.destination.name}</span>
            </div>
            <div className="p-3 bg-white/5 rounded-xl border border-white/10">
              <span className="text-slate-400 text-[10px] uppercase font-semibold block">Suitability Index</span>
              <span className="text-base font-bold text-emerald-400">{topResult.overallScore}% Match</span>
            </div>
            <div className="p-3 bg-white/5 rounded-xl border border-white/10">
              <span className="text-slate-400 text-[10px] uppercase font-semibold block">Group Harmony / Consensus</span>
              <span className="text-base font-bold text-teal-300">{topResult.consensusScore}% Agreement</span>
            </div>
            <div className="p-3 bg-white/5 rounded-xl border border-white/10">
              <span className="text-slate-400 text-[10px] uppercase font-semibold block">Decision Fairness</span>
              <span className="text-base font-bold text-emerald-300">Pareto Optimal</span>
            </div>
          </div>
        )}
      </div>

      {/* #1 Winner Showcase Card */}
      {topResult && (
        <div className="bg-white rounded-3xl border-2 border-teal-500/40 p-6 sm:p-8 shadow-lg relative overflow-hidden space-y-6">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-400/20 text-amber-600 flex items-center justify-center font-extrabold text-lg border border-amber-300">
                <Trophy className="w-6 h-6 text-amber-500" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-teal-700 bg-teal-50 px-2 py-0.5 rounded">
                    Rank #1 Recommendation
                  </span>
                  <span className="text-xs text-slate-400">• Optimal Group Choice</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">
                  {topResult.destination.name}
                </h2>
              </div>
            </div>

            <div className="text-right">
              <div className="text-3xl font-black text-teal-600">
                {topResult.overallScore}<span className="text-lg font-bold text-slate-400">/100</span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium">Aggregated MCDA Score</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Image (5 cols) */}
            <div className="lg:col-span-5 h-64 sm:h-72 rounded-2xl overflow-hidden relative shadow-md">
              <img
                src={topResult.destination.imageUrl}
                alt={topResult.destination.name}
                className="w-full h-full object-cover"
              />
              <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold bg-white/95 text-slate-900 shadow-sm backdrop-blur-sm">
                {topResult.destination.category}
              </span>
              <div className="absolute bottom-3 left-3 right-3 p-3 bg-slate-900/80 backdrop-blur-sm rounded-xl text-white flex justify-between items-center text-xs">
                <span>Budget: <strong>{formatINR(topResult.destination.estimatedBudgetPerPerson)}</strong></span>
                <span>Distance: <strong>{topResult.destination.travelDistanceKm} km</strong></span>
                <span>Rating: <strong>{topResult.destination.averageRating} ★</strong></span>
              </div>
            </div>

            {/* Criteria Breakdown Bars (7 cols) */}
            <div className="lg:col-span-7 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Multi-Criteria Performance Evaluation
              </h3>

              <div className="space-y-3">
                {/* Budget */}
                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-600 mb-1">
                    <span>Budget Fit Score</span>
                    <span className="font-bold text-slate-900">{topResult.criteriaScores.budgetScore}%</span>
                  </div>
                  <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-teal-500 rounded-full" 
                      style={{ width: `${topResult.criteriaScores.budgetScore}%` }} 
                    />
                  </div>
                </div>

                {/* Distance */}
                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-600 mb-1">
                    <span>Distance & Transit Convenience</span>
                    <span className="font-bold text-slate-900">{topResult.criteriaScores.distanceScore}%</span>
                  </div>
                  <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-blue-500 rounded-full" 
                      style={{ width: `${topResult.criteriaScores.distanceScore}%` }} 
                    />
                  </div>
                </div>

                {/* Activity Affinity */}
                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-600 mb-1">
                    <span>Activity Affinity & Interests Match</span>
                    <span className="font-bold text-slate-900">{topResult.criteriaScores.activityScore}%</span>
                  </div>
                  <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-emerald-500 rounded-full" 
                      style={{ width: `${topResult.criteriaScores.activityScore}%` }} 
                    />
                  </div>
                </div>

                {/* Peer Voting */}
                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-600 mb-1">
                    <span>Group Member Peer Reception</span>
                    <span className="font-bold text-slate-900">{topResult.criteriaScores.votingScore}%</span>
                  </div>
                  <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-amber-500 rounded-full" 
                      style={{ width: `${topResult.criteriaScores.votingScore}%` }} 
                    />
                  </div>
                </div>
              </div>

              {/* Explainable AI Box */}
              <div className="mt-4 p-4 bg-teal-50/70 rounded-2xl border border-teal-200/80 space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-teal-900 flex items-center space-x-1.5">
                  <Sparkles className="w-4 h-4 text-teal-600" />
                  <span>Explainable AI (XAI): Why This Destination Was Selected</span>
                </h4>
                <ul className="text-xs text-teal-900 space-y-1.5">
                  {topResult.explanationPoints.map((pt, i) => (
                    <li key={i} className="flex items-start space-x-2">
                      <span className="text-teal-600 font-bold">•</span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

            </div>

          </div>
        </div>
      )}

      {/* Sensitivity Analysis Sliders ("What-If" Academic Experimentation) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
              <Sliders className="w-5 h-5 text-teal-600" />
              <span>Interactive Sensitivity Analysis (&ldquo;What-If&rdquo; Explorer)</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Adjust criteria weights in real-time to observe how rankings adapt dynamically.
            </p>
          </div>
          <button
            onClick={handleResetWeights}
            className="text-xs font-semibold text-teal-600 hover:text-teal-700 hover:underline"
          >
            Reset to Group Defaults
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2">
          {/* Budget Weight */}
          <div>
            <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
              <span>Budget Priority</span>
              <span className="font-bold text-teal-700">{Math.round(weights.budget * 100)}%</span>
            </div>
            <input
              type="range"
              min={0.05}
              max={0.5}
              step={0.02}
              value={weights.budget}
              onChange={(e) => handleWeightChange('budget', Number(e.target.value))}
              className="w-full accent-teal-600 cursor-pointer"
            />
          </div>

          {/* Distance Weight */}
          <div>
            <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
              <span>Distance Priority</span>
              <span className="font-bold text-teal-700">{Math.round(weights.distance * 100)}%</span>
            </div>
            <input
              type="range"
              min={0.05}
              max={0.5}
              step={0.02}
              value={weights.distance}
              onChange={(e) => handleWeightChange('distance', Number(e.target.value))}
              className="w-full accent-teal-600 cursor-pointer"
            />
          </div>

          {/* Activities Weight */}
          <div>
            <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
              <span>Activities Affinity Priority</span>
              <span className="font-bold text-teal-700">{Math.round(weights.activities * 100)}%</span>
            </div>
            <input
              type="range"
              min={0.05}
              max={0.5}
              step={0.02}
              value={weights.activities}
              onChange={(e) => handleWeightChange('activities', Number(e.target.value))}
              className="w-full accent-teal-600 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Comprehensive Ranked Leaderboard */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
          <BarChart2 className="w-5 h-5 text-teal-600" />
          <span>Complete Destination Rankings ({rankedResults.length} Candidates Evaluated)</span>
        </h3>

        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-3 px-4 font-semibold">Rank</th>
                  <th className="py-3 px-4 font-semibold">Destination</th>
                  <th className="py-3 px-4 font-semibold">Category</th>
                  <th className="py-3 px-4 font-semibold">Budget</th>
                  <th className="py-3 px-4 font-semibold">Distance</th>
                  <th className="py-3 px-4 font-semibold">Activity Match</th>
                  <th className="py-3 px-4 font-semibold">Peer Votes</th>
                  <th className="py-3 px-4 font-semibold">Suitability Score</th>
                  <th className="py-3 px-4 font-semibold">Consensus Index</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rankedResults.map((item) => (
                  <tr 
                    key={item.destination.id} 
                    className={`hover:bg-slate-50/70 transition-colors ${
                      item.rank === 1 ? 'bg-teal-50/30 font-medium' : ''
                    }`}
                  >
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full font-bold text-xs ${
                        item.rank === 1 
                          ? 'bg-amber-400 text-slate-900' 
                          : item.rank === 2 
                            ? 'bg-slate-200 text-slate-700' 
                            : 'text-slate-400'
                      }`}>
                        #{item.rank}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      {item.destination.name}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {item.destination.category}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700">
                      {formatINR(item.destination.estimatedBudgetPerPerson)}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700">
                      {item.destination.travelDistanceKm} km
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-emerald-700">
                        {item.criteriaScores.activityScore}%
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-amber-700">
                        {item.criteriaScores.votingScore}%
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center space-x-2">
                        <span className="font-extrabold text-sm text-teal-700">
                          {item.overallScore}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                        item.consensusScore >= 80 
                          ? 'bg-emerald-50 text-emerald-800' 
                          : 'bg-amber-50 text-amber-800'
                      }`}>
                        {item.consensusScore}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Academic Algorithm Theory Modal */}
      {showFormulaModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-200 shadow-2xl p-6 sm:p-8 space-y-6">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs font-bold text-teal-600 uppercase tracking-wider">Group Decision Support System</span>
                <h3 className="text-xl font-bold text-slate-900 mt-0.5">Mathematical Recommendation Model</h3>
              </div>
              <button
                onClick={() => setShowFormulaModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold p-1"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs text-slate-600 leading-relaxed">
              <div className="p-3 bg-slate-50 rounded-xl font-mono text-[11px] text-slate-800 border border-slate-200">
                Suitability(D) = Σ (w_c · S_c(D)) / Σ w_c
              </div>

              <div>
                <h4 className="font-bold text-slate-800 text-xs mb-1">1. Criteria Breakdown (S_c):</h4>
                <ul className="list-disc list-inside space-y-1">
                  <li><strong>Budget Score (S_budget):</strong> Quadratic penalty curve applied when destination cost exceeds group median budget.</li>
                  <li><strong>Distance Score (S_distance):</strong> Linear normalization against maximum allowable travel radius.</li>
                  <li><strong>Duration Fit (S_duration):</strong> Distance difference between ideal stay and preferred duration.</li>
                  <li><strong>Activity Affinity (S_activity):</strong> Weighted Jaccard intersection of member interest profiles.</li>
                  <li><strong>Peer Voting (S_voting):</strong> Aggregated star ratings from group members.</li>
                </ul>
              </div>

              <div>
                <h4 className="font-bold text-slate-800 text-xs mb-1">2. Group Consensus Index:</h4>
                <p>
                  Calculated from the standard deviation (σ) of individual member scores for destination D:
                  <code className="block bg-slate-50 p-2 mt-1 rounded font-mono text-[10px]">Consensus = max(45, 100 - (σ_D × 2.2))</code>
                  A high consensus index indicates equitable compromise, ensuring one vocal member does not skew the outcome.
                </p>
              </div>

              <div>
                <h4 className="font-bold text-slate-800 text-xs mb-1">3. Viva Defense Justification:</h4>
                <p>
                  This ensures Pareto-efficient selection without majority tyranny—satisfying the academic objectives of a college decision-support system.
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setShowFormulaModal(false)}
                className="px-4 py-2 rounded-lg text-xs font-bold bg-slate-900 text-white"
              >
                Close Specification
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
