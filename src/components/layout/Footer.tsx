import React from 'react';
import Link from 'next/link';
import { BrainCircuit, BookOpen, GitFork, ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 mt-20 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Column 1: Academic Project Info */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-teal-500 flex items-center justify-center text-white">
                <BrainCircuit className="w-5 h-5" />
              </div>
              <span className="text-white font-bold text-lg tracking-tight">DestinaGDSS</span>
            </div>
            <p className="text-xs text-slate-400 max-w-md leading-relaxed">
              College Mini Project: <strong className="text-slate-200">AI-Based Destination Recommendation and Group Decision Support System</strong>. 
              Designed to eliminate group travel deadlock by combining multi-stakeholder preference aggregation, 
              weighted multi-criteria decision analysis (MCDA), and transparent explainable reasoning.
            </p>
            <div className="flex items-center space-x-4 pt-2 text-xs text-slate-400">
              <span className="flex items-center space-x-1.5">
                <BookOpen className="w-3.5 h-3.5 text-teal-400" />
                <span>Academic GDSS Model</span>
              </span>
              <span className="flex items-center space-x-1.5">
                <GitFork className="w-3.5 h-3.5 text-emerald-400" />
                <span>MCDA / TOPSIS / WSM</span>
              </span>
              <span className="flex items-center space-x-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                <span>Supabase Ready</span>
              </span>
            </div>
          </div>

          {/* Column 2: System Modules */}
          <div>
            <h3 className="text-white text-xs font-semibold uppercase tracking-wider mb-3">System Modules</h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/destinations" className="hover:text-teal-400 transition-colors">
                  1. Destination Knowledge Base
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-teal-400 transition-colors">
                  2. Trip Coordinator Dashboard
                </Link>
              </li>
              <li>
                <Link href="/trips/trip-1/preferences" className="hover:text-teal-400 transition-colors">
                  3. Individual Preference Capture
                </Link>
              </li>
              <li>
                <Link href="/trips/trip-1/voting" className="hover:text-teal-400 transition-colors">
                  4. Group Voting & Rating Matrix
                </Link>
              </li>
              <li>
                <Link href="/trips/trip-1/recommendation" className="hover:text-teal-400 transition-colors">
                  5. AI Decision Engine & XAI
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Architecture & Next Steps */}
          <div>
            <h3 className="text-white text-xs font-semibold uppercase tracking-wider mb-3">Architecture Note</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Currently operating in <span className="text-teal-400 font-semibold">Phase 1 UI / Academic Prototype mode</span>.
              Local reactive state simulates real-time group collaboration. Supabase schemas & backend functions are staged for Phase 2.
            </p>
            <div className="mt-4 p-2.5 rounded-lg bg-slate-800/80 border border-slate-700 text-[11px] text-slate-300">
              <strong>College Viva Tip:</strong> Use the top-right persona switcher to test as multiple group members casting votes!
            </div>
          </div>

        </div>

        <div className="mt-12 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <p>© 2026 AI-Based Destination Recommendation and Group Decision Support System.</p>
          <p className="mt-2 sm:mt-0 font-mono text-[11px]">Next.js • React • TypeScript • Tailwind CSS • Supabase Architecture</p>
        </div>
      </div>
    </footer>
  );
}
