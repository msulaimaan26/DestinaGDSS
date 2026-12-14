'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useApp } from '@/lib/context/AppContext';
import { Destination, DestinationCategory, DestinationRating } from '@/lib/types';
import { formatINR } from '@/lib/utils/currency';
import { 
  Search, 
  MapPin, 
  Navigation, 
  Calendar, 
  Star, 
  Filter, 
  X, 
  Sparkles,
  ChevronRight,
  Info
} from 'lucide-react';

const CATEGORIES: DestinationCategory[] = ['Beach', 'Mountain', 'Heritage', 'Urban', 'Wildlife', 'Adventure'];

export default function DestinationsCatalogPage() {
  const { destinations, currentUser, getDestinationRatings, submitDestinationRating } = useApp();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [maxBudget, setMaxBudget] = useState<number>(50000);
  const [maxDistance, setMaxDistance] = useState<number>(700);
  const [activeModalDest, setActiveModalDest] = useState<Destination | null>(null);
  const [modalRatings, setModalRatings] = useState<DestinationRating[]>([]);
  const [userStar, setUserStar] = useState<number>(5);
  const [userReview, setUserReview] = useState<string>('');
  const [ratingMsg, setRatingMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!activeModalDest) {
      setModalRatings([]);
      setRatingMsg(null);
      return;
    }
    getDestinationRatings(activeModalDest.id).then(setModalRatings);
  }, [activeModalDest, getDestinationRatings]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeModalDest) return;
    const res = await submitDestinationRating(activeModalDest.id, userStar, userReview.trim() || undefined);
    setRatingMsg(res.message);
    if (res.success) {
      setUserReview('');
      const updated = await getDestinationRatings(activeModalDest.id);
      setModalRatings(updated);
    }
  };

  const filteredDestinations = destinations.filter(dest => {
    const matchesSearch = 
      dest.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dest.area.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dest.region.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = selectedCategory === 'All' || dest.category === selectedCategory;
    const matchesBudget = dest.estimatedBudgetPerPerson <= maxBudget;
    const matchesDistance = dest.travelDistanceKm <= maxDistance;

    return matchesSearch && matchesCategory && matchesBudget && matchesDistance;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Page Header */}
      <div className="space-y-2">
        <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded bg-teal-50 text-teal-700 text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Destination Knowledge Base</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Explore Travel Destinations</h1>
        <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">
          Curated destination data points powering the multi-criteria decision algorithm. Each destination contains calibrated budget estimates, transit metrics, and activity tags.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-5">
        <div className="flex flex-col md:flex-row items-center gap-4">
          
          {/* Search Input */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search by destination name, region, or area..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
            />
          </div>

          {/* Category Chips */}
          <div className="flex items-center space-x-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
            <button
              onClick={() => setSelectedCategory('All')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === 'All'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              All Categories
            </button>
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedCategory === cat
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

        </div>

        {/* Sliders for Budget & Distance Filter */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-3 border-t border-slate-100">
          <div>
            <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
              <span>Max Budget per Person: <strong className="text-teal-600 font-bold">{formatINR(maxBudget)}</strong></span>
              <span className="text-slate-400">{formatINR(5000)} - {formatINR(50000)}</span>
            </div>
            <input
              type="range"
              min={5000}
              max={50000}
              step={500}
              value={maxBudget}
              onChange={(e) => setMaxBudget(Number(e.target.value))}
              className="w-full accent-teal-600 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
              <span>Max Distance Radius: <strong className="text-teal-600 font-bold">{maxDistance} km</strong></span>
              <span className="text-slate-400">100 - 700 km</span>
            </div>
            <input
              type="range"
              min={100}
              max={700}
              step={50}
              value={maxDistance}
              onChange={(e) => setMaxDistance(Number(e.target.value))}
              className="w-full accent-teal-600 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Destinations Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
          <span>Displaying {filteredDestinations.length} matching destinations</span>
          {(searchQuery || selectedCategory !== 'All' || maxBudget < 50000 || maxDistance < 700) && (
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
                setMaxBudget(50000);
                setMaxDistance(700);
              }}
              className="text-teal-600 hover:underline flex items-center space-x-1"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reset filters</span>
            </button>
          )}
        </div>

        {filteredDestinations.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
            <Info className="w-8 h-8 text-slate-400 mx-auto" />
            <h3 className="font-bold text-slate-800 text-sm">No destinations match your filters</h3>
            <p className="text-xs text-slate-500">Try broadening your budget or distance threshold.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDestinations.map(dest => (
              <div
                key={dest.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-lg transition-all duration-200 flex flex-col justify-between group"
              >
                <div>
                  <div className="h-48 relative overflow-hidden bg-slate-100">
                    <img
                      src={dest.imageUrl}
                      alt={dest.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-xs font-bold bg-white/95 text-slate-800 shadow-sm backdrop-blur-sm">
                      {dest.category}
                    </span>
                    <span className="absolute bottom-3 right-3 px-2.5 py-0.5 rounded-lg text-xs font-bold bg-teal-600 text-white shadow-md">
                      {formatINR(dest.estimatedBudgetPerPerson)} / person
                    </span>
                    <div className="absolute bottom-3 left-3 flex items-center space-x-1 bg-slate-900/80 backdrop-blur-sm px-2 py-0.5 rounded text-white text-xs font-bold">
                      <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                      <span>{dest.averageRating.toFixed(1)}</span>
                      <span className="text-[10px] text-slate-300 font-normal">({dest.ratingCount})</span>
                    </div>
                  </div>

                  <div className="p-5 space-y-3">
                    <div>
                      <h3 className="font-bold text-slate-900 text-base group-hover:text-teal-600 transition-colors">
                        {dest.name}
                      </h3>
                      <p className="text-xs text-slate-500 flex items-center space-x-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        <span>{dest.area}, {dest.region} • {dest.travelDistanceKm} km</span>
                      </p>
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {dest.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {dest.activities.map(act => (
                        <span key={act} className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md font-medium">
                          {act}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-500 font-medium">
                    Best: <strong className="text-slate-700">{dest.bestSeason}</strong>
                  </span>
                  <button
                    onClick={() => setActiveModalDest(dest)}
                    className="inline-flex items-center space-x-1 text-xs font-bold text-teal-600 hover:text-teal-700"
                  >
                    <span>View Specifications</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Destination Detail Modal */}
      {activeModalDest && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-200 shadow-2xl space-y-5 p-6 animate-in fade-in zoom-in-95 duration-150">
            
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-bold text-teal-600 uppercase tracking-wider">{activeModalDest.category} Destination</span>
                <h2 className="text-2xl font-bold text-slate-900 mt-0.5">{activeModalDest.name}</h2>
                <p className="text-xs text-slate-500 flex items-center space-x-1 mt-0.5">
                  <MapPin className="w-3 h-3 text-slate-400" />
                  <span>{activeModalDest.area}, {activeModalDest.region}</span>
                </p>
              </div>
              <button
                onClick={() => setActiveModalDest(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="h-64 rounded-xl overflow-hidden relative">
              <img src={activeModalDest.imageUrl} alt="" className="w-full h-full object-cover" />
              <div className="absolute bottom-3 right-3 px-3 py-1 bg-teal-600 text-white rounded-lg text-sm font-bold shadow-md">
                {formatINR(activeModalDest.estimatedBudgetPerPerson)} / person
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Travel Distance</span>
                <span className="font-bold text-slate-800 text-sm">{activeModalDest.travelDistanceKm} km</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Ideal Stay</span>
                <span className="font-bold text-slate-800 text-sm">{activeModalDest.idealDurationDays} Days</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Visitor Rating</span>
                <span className="font-bold text-amber-600 text-sm">{activeModalDest.averageRating} ★</span>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">Detailed Description</h4>
              <p className="text-xs text-slate-600 leading-relaxed">{activeModalDest.description}</p>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">Key Highlights & Attractions</h4>
              <ul className="space-y-1 text-xs text-slate-600">
                {activeModalDest.highlights.map(hl => (
                  <li key={hl} className="flex items-center space-x-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-teal-500" />
                    <span>{hl}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">Offered Activities</h4>
              <div className="flex flex-wrap gap-2">
                {activeModalDest.activities.map(act => (
                  <span key={act} className="text-xs bg-teal-50 text-teal-800 border border-teal-200 px-2.5 py-1 rounded-lg font-medium">
                    {act}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-100">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Traveler Ratings & Reviews ({modalRatings.length})
              </h4>

              {currentUser && (
                <form onSubmit={handleReviewSubmit} className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-700">Rate this destination:</span>
                    <div className="flex items-center space-x-1">
                      {[1, 2, 3, 4, 5].map(star => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setUserStar(star)}
                          className="p-0.5"
                        >
                          <Star className={`w-4 h-4 ${star <= userStar ? 'text-amber-400 fill-amber-400' : 'text-slate-300'}`} />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={userReview}
                      onChange={(e) => setUserReview(e.target.value)}
                      placeholder="Share a short review (optional)..."
                      className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-300"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-lg text-xs font-bold bg-teal-600 text-white hover:bg-teal-700"
                    >
                      Submit
                    </button>
                  </div>
                  {ratingMsg && <p className="text-[11px] text-teal-700 font-medium">{ratingMsg}</p>}
                </form>
              )}

              {modalRatings.length > 0 && (
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {modalRatings.map(r => (
                    <div key={r.id} className="p-2.5 bg-slate-50 rounded-lg border border-slate-100 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-800">{r.userName}</span>
                        <span className="text-amber-600 font-bold">{r.rating} ★</span>
                      </div>
                      {r.review && <p className="text-slate-600 mt-1">{r.review}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setActiveModalDest(null)}
                className="px-4 py-2 rounded-lg text-xs font-bold bg-slate-900 text-white hover:bg-slate-800"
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
