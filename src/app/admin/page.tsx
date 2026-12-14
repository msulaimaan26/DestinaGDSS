'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/lib/context/AppContext';
import { Destination, DestinationCategory } from '@/lib/types';
import { formatINR } from '@/lib/utils/currency';
import { 
  ShieldCheck, 
  Users, 
  MapPin, 
  Vote, 
  PlusCircle, 
  Trash2, 
  Pencil,
  BrainCircuit, 
  AlertCircle,
  CheckCircle2
} from 'lucide-react';

const CATEGORIES: DestinationCategory[] = ['Beach', 'Mountain', 'Heritage', 'Urban', 'Wildlife', 'Adventure'];

export default function AdminDashboardPage() {
  const { 
    currentUser, 
    isLoading,
    users, 
    destinations, 
    trips, 
    addDestination, 
    updateDestination,
    deleteDestination 
  } = useApp();

  const [activeTab, setActiveTab] = useState<'destinations' | 'users' | 'trips' | 'votes'>('destinations');
  const [adminFeedback, setAdminFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  
  // Destination Add / Edit Form State
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingDestId, setEditingDestId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [area, setArea] = useState('');
  const [region, setRegion] = useState('');
  const [category, setCategory] = useState<DestinationCategory>('Beach');
  const [budget, setBudget] = useState(15000);
  const [distance, setDistance] = useState(350);
  const [duration, setDuration] = useState(3);
  const [imageUrl, setImageUrl] = useState('https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80');
  const [description, setDescription] = useState('');
  const [activitiesInput, setActivitiesInput] = useState('Sightseeing, Photography, Local Food');

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center text-sm text-slate-500">
        Verifying administrator access...
      </div>
    );
  }

  // Role Gate: Protect admin dashboard against non-admin accounts
  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto border border-amber-200">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-slate-800">Administrator Access Required</h2>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          The Admin Portal is restricted to authorized faculty and system administrators. You are currently signed in as a student/trip member.
        </p>
        <div className="pt-2">
          <Link href="/dashboard" className="inline-block px-4 py-2 rounded-lg text-xs font-semibold bg-teal-600 text-white">
            Return to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const openCreateModal = () => {
    setEditingDestId(null);
    setName('');
    setArea('');
    setRegion('');
    setCategory('Beach');
    setBudget(15000);
    setDistance(350);
    setDuration(3);
    setImageUrl('https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80');
    setDescription('');
    setActivitiesInput('Sightseeing, Photography, Local Food');
    setShowAddModal(true);
  };

  const openEditModal = (d: Destination) => {
    setEditingDestId(d.id);
    setName(d.name);
    setArea(d.area);
    setRegion(d.region);
    setCategory(d.category);
    setBudget(d.estimatedBudgetPerPerson);
    setDistance(d.travelDistanceKm);
    setDuration(d.idealDurationDays);
    setImageUrl(d.imageUrl);
    setDescription(d.description);
    setActivitiesInput(d.activities.join(', '));
    setShowAddModal(true);
  };

  const handleSaveDestination = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !area) return;

    setSubmitting(true);
    setAdminFeedback(null);
    const payload = {
      name,
      area,
      region: region || 'General Region',
      category,
      estimatedBudgetPerPerson: Number(budget),
      travelDistanceKm: Number(distance),
      idealDurationDays: Number(duration),
      imageUrl,
      description: description || `${name} offers fantastic experiences with rich scenery and culture.`,
      highlights: ['Iconic scenic landscapes', 'Local dining experience', 'Curated cultural points'],
      activities: activitiesInput.split(',').map(a => a.trim()).filter(Boolean),
      bestSeason: 'Year-round',
    };

    try {
      if (editingDestId) {
        await updateDestination(editingDestId, payload);
        setAdminFeedback({ type: 'success', message: `Updated "${name}" successfully.` });
      } else {
        await addDestination(payload);
        setAdminFeedback({ type: 'success', message: `Added "${name}" to destination catalog.` });
      }
      setShowAddModal(false);
    } catch (err: any) {
      setAdminFeedback({ type: 'error', message: err?.message || 'Failed to save destination.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteDestination = async (d: Destination) => {
    setAdminFeedback(null);
    try {
      await deleteDestination(d.id);
      setAdminFeedback({ type: 'success', message: `Deleted "${d.name}".` });
    } catch (err: any) {
      setAdminFeedback({
        type: 'error',
        message: err?.message || `Could not delete "${d.name}". It may be shortlisted in an active trip.`,
      });
    }
  };

  // Flatten all votes for audit view
  const allVotes = trips.flatMap(t => 
    t.votes.map(v => ({
      ...v,
      tripTitle: t.title,
      tripCode: t.code,
    }))
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Admin Header */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-md border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded bg-teal-500/20 text-teal-300 text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Academic System Administration</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Admin & Faculty Portal</h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-xl">
            Audit system entities, manage destination criteria baselines, inspect student user activity, and trace decision algorithm logs.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={openCreateModal}
            className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-teal-500 hover:bg-teal-400 text-slate-950 shadow-md transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add Destination</span>
          </button>
        </div>
      </div>

      {adminFeedback && (
        <div className={`p-3 rounded-xl text-xs flex items-center space-x-2 border ${
          adminFeedback.type === 'success'
            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
            : 'bg-rose-50 border-rose-200 text-rose-800'
        }`}>
          {adminFeedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
          )}
          <span>{adminFeedback.message}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-200 pb-2 overflow-x-auto text-xs font-semibold">
        <button
          onClick={() => setActiveTab('destinations')}
          className={`px-4 py-2 rounded-lg transition-all flex items-center space-x-2 ${
            activeTab === 'destinations' ? 'bg-teal-600 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <MapPin className="w-3.5 h-3.5" />
          <span>Destinations Database ({destinations.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('trips')}
          className={`px-4 py-2 rounded-lg transition-all flex items-center space-x-2 ${
            activeTab === 'trips' ? 'bg-teal-600 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <BrainCircuit className="w-3.5 h-3.5" />
          <span>Group Trips ({trips.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2 rounded-lg transition-all flex items-center space-x-2 ${
            activeTab === 'users' ? 'bg-teal-600 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>Registered Users ({users.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('votes')}
          className={`px-4 py-2 rounded-lg transition-all flex items-center space-x-2 ${
            activeTab === 'votes' ? 'bg-teal-600 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Vote className="w-3.5 h-3.5" />
          <span>Audit Ballots ({allVotes.length})</span>
        </button>
      </div>

      {/* Tab 1: Destinations Management */}
      {activeTab === 'destinations' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-3 px-4 font-semibold">Name & Area</th>
                  <th className="py-3 px-4 font-semibold">Category</th>
                  <th className="py-3 px-4 font-semibold">Est. Budget</th>
                  <th className="py-3 px-4 font-semibold">Distance</th>
                  <th className="py-3 px-4 font-semibold">Rating</th>
                  <th className="py-3 px-4 font-semibold">Activities</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {destinations.map(d => (
                  <tr key={d.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-3">
                        <img src={d.imageUrl} alt="" className="w-10 h-10 rounded-lg object-cover" />
                        <div>
                          <p className="font-bold text-slate-900">{d.name}</p>
                          <p className="text-[10px] text-slate-500">{d.area}, {d.region}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700">
                        {d.category}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800">
                      {formatINR(d.estimatedBudgetPerPerson)}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {d.travelDistanceKm} km
                    </td>
                    <td className="py-3 px-4 text-amber-600 font-bold">
                      {d.averageRating} ★
                    </td>
                    <td className="py-3 px-4 text-slate-500 max-w-xs truncate">
                      {d.activities.join(', ')}
                    </td>
                    <td className="py-3 px-4 text-right space-x-1">
                      <button
                        onClick={() => openEditModal(d)}
                        className="p-1.5 rounded hover:bg-teal-50 text-teal-600 transition-colors"
                        title="Edit Destination"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteDestination(d)}
                        className="p-1.5 rounded hover:bg-rose-50 text-rose-600 transition-colors"
                        title="Delete Destination"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Trips Management */}
      {activeTab === 'trips' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-3 px-4 font-semibold">Trip Title</th>
                  <th className="py-3 px-4 font-semibold">Passkey</th>
                  <th className="py-3 px-4 font-semibold">Origin Hub</th>
                  <th className="py-3 px-4 font-semibold">Target Budget</th>
                  <th className="py-3 px-4 font-semibold">Members</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Direct Link</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {trips.map(trip => (
                  <tr key={trip.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      {trip.title}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-teal-700">
                      {trip.code}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {trip.originCity}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-800">
                      {formatINR(trip.groupTargetBudget)}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {trip.members.length} members ({trip.preferences.length} prefs)
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="capitalize font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded text-[11px]">
                        {trip.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Link
                        href={`/trips/${trip.id}`}
                        className="text-teal-600 font-semibold hover:underline"
                      >
                        Open Workspace &rarr;
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Users Management */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-3 px-4 font-semibold">User</th>
                  <th className="py-3 px-4 font-semibold">Email</th>
                  <th className="py-3 px-4 font-semibold">System Role</th>
                  <th className="py-3 px-4 font-semibold">Trips Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map(u => {
                  const tripsJoined = trips.filter(t => t.members.some(m => m.id === u.id)).length;
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-3">
                          <img src={u.avatar} alt="" className="w-8 h-8 rounded-full object-cover" />
                          <span className="font-bold text-slate-900">{u.name}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {u.email}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          u.role === 'admin' ? 'bg-purple-50 text-purple-700' : 'bg-teal-50 text-teal-700'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-800">
                        {tripsJoined} trip{tripsJoined > 1 ? 's' : ''}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Ballots & Votes Audit */}
      {activeTab === 'votes' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-3 px-4 font-semibold">Trip</th>
                  <th className="py-3 px-4 font-semibold">Participant</th>
                  <th className="py-3 px-4 font-semibold">Destination</th>
                  <th className="py-3 px-4 font-semibold">Rating</th>
                  <th className="py-3 px-4 font-semibold">Comments</th>
                  <th className="py-3 px-4 font-semibold">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {allVotes.map(v => {
                  const dest = destinations.find(d => d.id === v.destinationId);
                  return (
                    <tr key={v.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-medium text-slate-800">
                        {v.tripTitle} <span className="text-[10px] text-slate-400 font-mono">({v.tripCode})</span>
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-900">
                        {v.memberName}
                      </td>
                      <td className="py-3 px-4 text-teal-700 font-semibold">
                        {dest ? dest.name : v.destinationId}
                      </td>
                      <td className="py-3 px-4 font-bold text-amber-600">
                        {v.rating} ★
                      </td>
                      <td className="py-3 px-4 text-slate-500 italic">
                        {v.comment || '—'}
                      </td>
                      <td className="py-3 px-4 text-slate-400 text-[10px]">
                        {new Date(v.submittedAt).toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal: Add Destination */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-slate-200 shadow-2xl p-6 space-y-4">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base">
                {editingDestId ? 'Edit Destination Point' : 'Add New Destination Point'}
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleSaveDestination} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Destination Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Coorg Coffee Hills"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Area / District</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Kodagu"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as DestinationCategory)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                  >
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Est. Cost (₹)</label>
                  <input
                    type="number"
                    value={budget}
                    onChange={(e) => setBudget(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Distance (km)</label>
                  <input
                    type="number"
                    value={distance}
                    onChange={(e) => setDistance(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Days</label>
                  <input
                    type="number"
                    value={duration}
                    onChange={(e) => setDuration(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Image URL (Unsplash)</label>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Activities (comma-separated)</label>
                <input
                  type="text"
                  value={activitiesInput}
                  onChange={(e) => setActivitiesInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>

              <div className="pt-2 border-t border-slate-100 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-2 rounded-lg text-slate-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-lg bg-teal-600 text-white font-bold disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : editingDestId ? 'Update Destination' : 'Save Destination'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
