'use client';

import React from 'react';
import Link from 'next/link';
import { 
  BrainCircuit, 
  Users, 
  Sliders, 
  BarChart3, 
  CheckCircle2, 
  ArrowRight, 
  Sparkles, 
  ShieldCheck, 
  Compass, 
  HelpCircle,
  Vote,
  Target
} from 'lucide-react';
import { useApp } from '@/lib/context/AppContext';

export default function LandingPage() {
  const { trips } = useApp();
  const demoTrip = trips[0]; // Trip 1 is our rich CS Graduation trip

  return (
    <div className="space-y-20 pb-16">
      
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-teal-50/70 via-white to-slate-50 pt-16 pb-20 border-b border-slate-200">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#0d94880a_1px,transparent_1px),linear-gradient(to_bottom,#0d94880a_1px,transparent_1px)] bg-[size:4rem_4rem]" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            
            <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-teal-100/80 text-teal-800 text-xs font-semibold tracking-wide border border-teal-200 shadow-sm">
              <Sparkles className="w-4 h-4 text-teal-600 animate-pulse" />
              <span>Academic College Mini-Project • Group Decision Support System</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
              AI-Based Destination Recommendation & <span className="bg-gradient-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent">Group Decision Support</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
              Selecting a travel destination with friends shouldn’t cause endless debate. Our system computes 
              an optimal compromise by analyzing <span className="font-semibold text-slate-800">budgets, travel distances, durations, activity affinities, ratings,</span> and <span className="font-semibold text-slate-800">weighted group votes</span>.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link
                href={`/trips/${demoTrip?.id || 'trip-1'}/recommendation`}
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-2.5 px-6 py-3.5 rounded-xl text-sm font-bold bg-teal-600 hover:bg-teal-700 text-white shadow-lg shadow-teal-600/25 transition-all transform hover:-translate-y-0.5"
              >
                <BrainCircuit className="w-5 h-5" />
                <span>View AI Decision Engine</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/trips/new"
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-3.5 rounded-xl text-sm font-semibold bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 shadow-sm transition-all"
              >
                <span>Create New Group Trip</span>
              </Link>
            </div>

            {/* Academic Model Highlights */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-10 text-left border-t border-slate-200/80">
              <div className="p-3 bg-white rounded-xl border border-slate-200/80 shadow-xs">
                <p className="text-2xl font-bold text-teal-600">6 Criteria</p>
                <p className="text-xs text-slate-500 font-medium">Weighted Evaluation Matrix</p>
              </div>
              <div className="p-3 bg-white rounded-xl border border-slate-200/80 shadow-xs">
                <p className="text-2xl font-bold text-slate-900">MCDA / WSM</p>
                <p className="text-xs text-slate-500 font-medium">Decision Theory Engine</p>
              </div>
              <div className="p-3 bg-white rounded-xl border border-slate-200/80 shadow-xs">
                <p className="text-2xl font-bold text-teal-600">Consensus</p>
                <p className="text-xs text-slate-500 font-medium">Variance & Agreement Index</p>
              </div>
              <div className="p-3 bg-white rounded-xl border border-slate-200/80 shadow-xs">
                <p className="text-2xl font-bold text-slate-900">Explainable</p>
                <p className="text-xs text-slate-500 font-medium">Transparent Reasoning (XAI)</p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* The Core Problem & Academic Solution */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          <div className="space-y-6">
            <div className="inline-flex items-center space-x-2 text-teal-600 font-semibold text-xs tracking-wider uppercase">
              <Target className="w-4 h-4" />
              <span>Academic Distinction</span>
            </div>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Why Simple Voting Fails in Group Decision Making
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Standard commercial travel sites either leave decision-making entirely to human debate or run a raw popularity vote. 
              In social choice theory, pure majority voting suffers from the <strong className="text-slate-800">tyranny of the majority</strong>, leaving budget-constrained or time-limited members dissatisfied.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed">
              Our <strong className="text-teal-700">Group Decision Support System (GDSS)</strong> balances hard constraints (individual budgets, max travel radius) with soft preferences (activity affinity, star ratings) to calculate an optimal group Pareto-efficient outcome.
            </p>

            <div className="space-y-3 pt-2">
              <div className="flex items-start space-x-3 text-sm">
                <CheckCircle2 className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
                <span className="text-slate-700"><strong>Penalty for Budget/Distance Overrun:</strong> Destinations exceeding average student budgets are mathematically penalized.</span>
              </div>
              <div className="flex items-start space-x-3 text-sm">
                <CheckCircle2 className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
                <span className="text-slate-700"><strong>Individual & Collective Weighting:</strong> Members customize the importance of budget vs activities.</span>
              </div>
              <div className="flex items-start space-x-3 text-sm">
                <CheckCircle2 className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
                <span className="text-slate-700"><strong>Anti-Deadlock Consensus Metric:</strong> Quantifies discord so the group selects the least-contentious option.</span>
              </div>
            </div>
          </div>

          {/* Comparative Academic Table Card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-md p-6 overflow-hidden">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 pb-2 border-b border-slate-100 flex items-center justify-between">
              <span>Scientific Comparison</span>
              <span className="text-[11px] text-teal-600 bg-teal-50 px-2 py-0.5 rounded">Viva Evaluation</span>
            </h3>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400">
                    <th className="pb-3 font-semibold">Evaluation Factor</th>
                    <th className="pb-3 font-semibold text-rose-600">Standard Voting</th>
                    <th className="pb-3 font-semibold text-teal-600">Our AI GDSS Model</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="py-3 font-medium text-slate-800">Budget Feasibility</td>
                    <td className="py-3 text-slate-500">Ignored; expensive trips can win</td>
                    <td className="py-3 text-teal-700 font-semibold">Enforced via penalty functions</td>
                  </tr>
                  <tr>
                    <td className="py-3 font-medium text-slate-800">Distance Constraints</td>
                    <td className="py-3 text-slate-500">Subjective & unweighted</td>
                    <td className="py-3 text-teal-700 font-semibold">Radius normalization score</td>
                  </tr>
                  <tr>
                    <td className="py-3 font-medium text-slate-800">Member Preferences</td>
                    <td className="py-3 text-slate-500">Single 1-vote ballot</td>
                    <td className="py-3 text-teal-700 font-semibold">Multi-criteria weight vectors</td>
                  </tr>
                  <tr>
                    <td className="py-3 font-medium text-slate-800">Consensus Analysis</td>
                    <td className="py-3 text-slate-500">None; polarized splits happen</td>
                    <td className="py-3 text-teal-700 font-semibold">Variance & Harmony index</td>
                  </tr>
                  <tr>
                    <td className="py-3 font-medium text-slate-800">Explainability (XAI)</td>
                    <td className="py-3 text-slate-500">&ldquo;It got 3 votes&rdquo;</td>
                    <td className="py-3 text-teal-700 font-semibold">Criteria breakdown & rationale</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </section>

      {/* 4-Step Process Pipeline */}
      <section className="bg-slate-100/70 py-16 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-white text-slate-700 text-xs font-semibold border border-slate-200">
              <Compass className="w-3.5 h-3.5 text-teal-600" />
              <span>Decision Pipeline</span>
            </div>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">How The GDSS Platform Operates</h2>
            <p className="text-xs sm:text-sm text-slate-500">A structured 4-phase methodology from trip initiation to AI recommendation.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            
            <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs relative">
              <div className="w-9 h-9 rounded-lg bg-teal-50 text-teal-700 font-bold flex items-center justify-center text-sm mb-4 border border-teal-200">
                01
              </div>
              <h3 className="text-sm font-bold text-slate-900 mb-1">Create & Invite</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                The group leader initiates a trip with an origin city, general budget ceiling, and invites members via an invite code.
              </p>
            </div>

            <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs relative">
              <div className="w-9 h-9 rounded-lg bg-teal-50 text-teal-700 font-bold flex items-center justify-center text-sm mb-4 border border-teal-200">
                02
              </div>
              <h3 className="text-sm font-bold text-slate-900 mb-1">Preference Profiling</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Each member submits personal constraints: personal max budget, preferred activities, and criteria priority weights.
              </p>
            </div>

            <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs relative">
              <div className="w-9 h-9 rounded-lg bg-teal-50 text-teal-700 font-bold flex items-center justify-center text-sm mb-4 border border-teal-200">
                03
              </div>
              <h3 className="text-sm font-bold text-slate-900 mb-1">Peer Voting & Rating</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Members review candidate destinations and rate them 1-5 stars. Duplicate vote prevention guarantees single-ballot integrity.
              </p>
            </div>

            <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs relative">
              <div className="w-9 h-9 rounded-lg bg-teal-50 text-teal-700 font-bold flex items-center justify-center text-sm mb-4 border border-teal-200">
                04
              </div>
              <h3 className="text-sm font-bold text-slate-900 mb-1">AI Recommendation</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                The algorithm executes multi-criteria aggregation, computes consensus, ranks destinations, and outputs explainable justification.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* Featured Candidate Destinations Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Knowledge Base Sample Destinations</h2>
            <p className="text-xs text-slate-500">Realistic travel spots with verified budgets, distance matrices, and activity tags.</p>
          </div>
          <Link
            href="/destinations"
            className="inline-flex items-center space-x-1.5 text-xs font-semibold text-teal-600 hover:text-teal-700"
          >
            <span>View Full Destination Catalog</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Card 1: Goa */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-shadow group">
            <div className="h-44 relative overflow-hidden bg-slate-100">
              <img
                src="https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=800&q=80"
                alt="Goa"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <span className="absolute top-3 left-3 px-2 py-0.5 rounded text-[10px] font-bold bg-white/90 text-slate-800 backdrop-blur-sm">
                Beach
              </span>
              <span className="absolute bottom-3 right-3 px-2 py-0.5 rounded text-xs font-bold bg-teal-600 text-white shadow-sm">
                ₹18,500 / person
              </span>
            </div>
            <div className="p-4 space-y-2">
              <h3 className="font-bold text-slate-900 text-base">Goa Coastal Haven</h3>
              <p className="text-xs text-slate-500 line-clamp-2">Golden sands, Portuguese heritage churches, water sports, and vibrant seafood dining.</p>
              <div className="flex flex-wrap gap-1 pt-1">
                <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-600 font-medium">Water Sports</span>
                <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-600 font-medium">Beach Camping</span>
                <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-600 font-medium">Nightlife</span>
              </div>
            </div>
          </div>

          {/* Card 2: Munnar */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-shadow group">
            <div className="h-44 relative overflow-hidden bg-slate-100">
              <img
                src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80"
                alt="Munnar"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <span className="absolute top-3 left-3 px-2 py-0.5 rounded text-[10px] font-bold bg-white/90 text-slate-800 backdrop-blur-sm">
                Mountain
              </span>
              <span className="absolute bottom-3 right-3 px-2 py-0.5 rounded text-xs font-bold bg-teal-600 text-white shadow-sm">
                ₹15,000 / person
              </span>
            </div>
            <div className="p-4 space-y-2">
              <h3 className="font-bold text-slate-900 text-base">Munnar & Tea Highlands</h3>
              <p className="text-xs text-slate-500 line-clamp-2">Cascading mist, rolling tea terraces, and cool mountain breezes in the Western Ghats.</p>
              <div className="flex flex-wrap gap-1 pt-1">
                <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-600 font-medium">Tea Plantation Trek</span>
                <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-600 font-medium">Photography</span>
                <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-600 font-medium">Wildlife Spotting</span>
              </div>
            </div>
          </div>

          {/* Card 3: Rishikesh */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-shadow group">
            <div className="h-44 relative overflow-hidden bg-slate-100">
              <img
                src="https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=800&q=80"
                alt="Rishikesh"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <span className="absolute top-3 left-3 px-2 py-0.5 rounded text-[10px] font-bold bg-white/90 text-slate-800 backdrop-blur-sm">
                Adventure
              </span>
              <span className="absolute bottom-3 right-3 px-2 py-0.5 rounded text-xs font-bold bg-teal-600 text-white shadow-sm">
                ₹11,500 / person
              </span>
            </div>
            <div className="p-4 space-y-2">
              <h3 className="font-bold text-slate-900 text-base">Rishikesh Adventure & Yoga</h3>
              <p className="text-xs text-slate-500 line-clamp-2">White water rapids, bungee platforms, and serene spiritual yoga retreats on the Ganges.</p>
              <div className="flex flex-wrap gap-1 pt-1">
                <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-600 font-medium">River Rafting</span>
                <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-600 font-medium">Riverside Camping</span>
                <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-600 font-medium">Yoga & Meditation</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mini-Project Callout Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-slate-900 to-teal-950 rounded-2xl p-8 sm:p-10 text-white relative overflow-hidden shadow-xl border border-slate-800">
          <div className="relative z-10 max-w-2xl space-y-4">
            <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded bg-teal-500/20 text-teal-300 text-xs font-semibold">
              <BrainCircuit className="w-3.5 h-3.5" />
              <span>Interactive Viva Demonstration</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Test Live Group Multi-User Collaboration
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              We have pre-configured a sample student group trip (<code className="bg-slate-800 px-1.5 py-0.5 rounded text-teal-300">TRIP-7492</code>) 
              with 4 members: Alex, Priya, Carlos, and Sarah. You can jump directly into the decision room, alter criteria weights, 
              or switch users from the top navbar to cast new votes.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/dashboard"
                className="px-5 py-2.5 rounded-lg text-xs font-bold bg-teal-500 hover:bg-teal-400 text-slate-950 transition-colors shadow-sm"
              >
                Go to Trips Dashboard
              </Link>
              <Link
                href={`/trips/${demoTrip?.id || 'trip-1'}/recommendation`}
                className="px-5 py-2.5 rounded-lg text-xs font-semibold bg-white/10 hover:bg-white/20 text-white transition-colors"
              >
                Open AI Recommendation
              </Link>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
