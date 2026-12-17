'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User, Trip, Destination, UserPreference, VoteRecord, TripMember, MCDARankedResult, DestinationRating } from '../types';
import { INITIAL_DESTINATIONS } from '../data/destinations';
import { INITIAL_TRIPS, INITIAL_USERS } from '../data/mockTrips';
import { supabase, isSupabaseConfigured } from '../supabase';
import {
  fetchDestinationsFromDb,
  createDestinationInDb,
  updateDestinationInDb,
  deleteDestinationFromDb,
  fetchTripsForUserFromDb,
  fetchFullEventDetails,
  createTripInDb,
  joinTripByCodeInDb,
  updateTripStatusInDb,
  savePreferencesInDb,
  saveVoteInDb,
  saveRecommendationsInDb,
  fetchRecommendationsForTripFromDb,
  fetchDestinationRatingsFromDb,
  saveDestinationRatingInDb,
  fetchUserProfile,
  updateUserProfileInDb,
  fetchAllUsers,
} from '../supabaseService';

interface AppContextType {
  currentUser: User | null;
  users: User[];
  destinations: Destination[];
  trips: Trip[];
  isLoading: boolean;
  error: string | null;
  isSupabaseConnected: boolean;
  setCurrentUser: (user: User | null) => void;
  login: (email: string, password?: string) => Promise<{ success: boolean; message?: string }>;
  register: (name: string, email: string, password?: string) => Promise<{ success: boolean; message?: string; requiresEmailConfirmation?: boolean }>;
  logout: () => Promise<void>;
  updateProfile: (updates: { name: string; avatar?: string }) => Promise<{ success: boolean; message?: string }>;
  createTrip: (tripData: {
    title: string;
    originCity: string;
    description: string;
    groupTargetBudget: number;
    groupMaxDistanceKm: number;
    groupDurationDays: number;
    candidateDestinationIds: string[];
  }) => Promise<string>;
  joinTripByCode: (code: string) => Promise<{ success: boolean; message: string; tripId?: string }>;
  submitPreferences: (tripId: string, preference: Omit<UserPreference, 'memberId' | 'memberName'>) => Promise<void>;
  submitVote: (tripId: string, destinationId: string, rating: number, comment?: string) => Promise<{ success: boolean; message: string }>;
  updateTripStatus: (tripId: string, newStatus: Trip['status']) => Promise<void>;
  addDestination: (destination: Omit<Destination, 'id' | 'ratingCount' | 'averageRating'>) => Promise<void>;
  updateDestination: (id: string, updates: Partial<Omit<Destination, 'id' | 'ratingCount' | 'averageRating'>>) => Promise<void>;
  deleteDestination: (id: string) => Promise<void>;
  saveTripRecommendations: (tripId: string, results: MCDARankedResult[]) => Promise<boolean>;
  loadSavedRecommendations: (tripId: string) => Promise<MCDARankedResult[]>;
  getDestinationRatings: (destinationId: string) => Promise<DestinationRating[]>;
  submitDestinationRating: (destinationId: string, rating: number, review?: string) => Promise<{ success: boolean; message: string }>;
  refreshData: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const isSupabaseConnected = isSupabaseConfigured();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(isSupabaseConnected ? [] : INITIAL_USERS);
  const [destinations, setDestinations] = useState<Destination[]>(INITIAL_DESTINATIONS);
  const [trips, setTrips] = useState<Trip[]>(isSupabaseConnected ? [] : INITIAL_TRIPS);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadInitialData = useCallback(async (activeUserId?: string) => {
    setIsLoading(true);
    setError(null);

    try {
      if (isSupabaseConnected) {
        const dbDests = await fetchDestinationsFromDb();
        if (dbDests && dbDests.length > 0) {
          setDestinations(dbDests);
        }

        const dbUsers = await fetchAllUsers();
        if (dbUsers && dbUsers.length > 0) {
          setUsers(dbUsers);
        }

        if (activeUserId) {
          const userTrips = await fetchTripsForUserFromDb(activeUserId);
          if (userTrips) {
            setTrips(userTrips);
          }
        }
      } else {
        const savedUser = localStorage.getItem('gdss_user');
        const savedTrips = localStorage.getItem('gdss_trips');
        const savedDests = localStorage.getItem('gdss_destinations');

        if (savedUser) setCurrentUser(JSON.parse(savedUser));
        if (savedTrips) setTrips(JSON.parse(savedTrips));
        if (savedDests) setDestinations(JSON.parse(savedDests));
      }
    } catch (err: any) {
      console.warn('Initialization notice:', err?.message || err);
    } finally {
      setIsLoading(false);
    }
  }, [isSupabaseConnected]);

  useEffect(() => {
    if (!isSupabaseConnected) {
      loadInitialData();
      return;
    }

    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session?.user) {
        const profile = await fetchUserProfile(session.user.id);
        if (profile) {
          setCurrentUser(profile);
          await loadInitialData(profile.id);
        } else {
          const fallbackUser: User = {
            id: session.user.id,
            name: session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'User',
            email: session.user.email || '',
            role: 'user',
            avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80',
          };
          setCurrentUser(fallbackUser);
          await loadInitialData(fallbackUser.id);
        }
      } else {
        loadInitialData();
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if ((event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') && session?.user) {
        const profile = await fetchUserProfile(session.user.id);
        const resolvedUser: User = profile || {
          id: session.user.id,
          name: session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'User',
          email: session.user.email || '',
          role: 'user',
          avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80',
        };
        setCurrentUser(resolvedUser);
        if (event === 'SIGNED_IN') {
          loadInitialData(resolvedUser.id);
        }
      } else if (event === 'SIGNED_OUT') {
        setCurrentUser(null);
        setTrips([]);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [isSupabaseConnected, loadInitialData]);

  useEffect(() => {
    if (isSupabaseConnected) return;

    try {
      if (currentUser) localStorage.setItem('gdss_user', JSON.stringify(currentUser));
      else localStorage.removeItem('gdss_user');

      localStorage.setItem('gdss_trips', JSON.stringify(trips));
      localStorage.setItem('gdss_destinations', JSON.stringify(destinations));
    } catch (e) {
      // Ignore storage errors
    }
  }, [currentUser, trips, destinations, isSupabaseConnected]);

  // AUTHENTICATION METHODS

  const login = async (
    email: string,
    password?: string
  ): Promise<{ success: boolean; message?: string }> => {
    if (isSupabaseConnected) {
      if (!password) {
        return { success: false, message: 'Password is required to sign in.' };
      }

      const { data, error: authErr } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authErr) {
        return { success: false, message: authErr.message };
      }

      if (data.user) {
        const profile = await fetchUserProfile(data.user.id);
        const resolvedUser: User = profile || {
          id: data.user.id,
          name: data.user.user_metadata?.name || data.user.email?.split('@')[0] || 'User',
          email: data.user.email || email,
          role: 'user',
          avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80',
        };
        setCurrentUser(resolvedUser);
        return { success: true };
      }

      return { success: false, message: 'Unable to sign in.' };
    }

    const existing = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      setCurrentUser(existing);
      return { success: true };
    }

    return { success: false, message: 'Supabase is not configured. Add .env.local to authenticate real accounts.' };
  };

  const register = async (
    name: string,
    email: string,
    password?: string
  ): Promise<{ success: boolean; message?: string; requiresEmailConfirmation?: boolean }> => {
    if (isSupabaseConnected) {
      if (!password || password.length < 6) {
        return { success: false, message: 'Password must be at least 6 characters long.' };
      }

      const { data, error: authErr } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { name: name.trim() },
          emailRedirectTo: `${window.location.origin}/auth/login`,
        },
      });

      if (authErr) {
        return { success: false, message: authErr.message };
      }

      if (data.user) {
        // Supabase returns identities: [] with HTTP 200 when email confirmation is enabled
        // and an account with this email already exists (anti-enumeration response).
        if (Array.isArray(data.user.identities) && data.user.identities.length === 0) {
          return {
            success: false,
            message: 'An account with this email already exists. Please sign in instead.',
          };
        }

        if (data.session) {
          const profile = await fetchUserProfile(data.user.id);
          const resolvedUser: User = profile || {
            id: data.user.id,
            name: name.trim() || data.user.email?.split('@')[0] || 'User',
            email: data.user.email || email.trim(),
            role: 'user',
            avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80',
          };
          setCurrentUser(resolvedUser);
          return {
            success: true,
            requiresEmailConfirmation: false,
            message: 'Registration successful!',
          };
        }

        return {
          success: true,
          requiresEmailConfirmation: true,
          message: 'Please check your email to confirm registration.',
        };
      }

      return { success: false, message: 'Registration could not be completed.' };
    }

    const newUser: User = {
      id: `user-${Date.now()}`,
      name,
      email,
      role: 'user',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
    };

    setUsers(prev => [...prev, newUser]);
    setCurrentUser(newUser);
    return { success: true };
  };

  const logout = async () => {
    if (isSupabaseConnected) {
      await supabase.auth.signOut();
    }

    setCurrentUser(null);
    setTrips([]);
  };

  const updateProfile = async (updates: {
    name: string;
    avatar?: string;
  }): Promise<{ success: boolean; message?: string }> => {
    if (!currentUser) {
      return { success: false, message: 'You must be signed in to update your profile.' };
    }

    if (isSupabaseConnected) {
      try {
        const updated = await updateUserProfileInDb(currentUser.id, {
          name: updates.name,
          avatarUrl: updates.avatar,
        });

        if (updated) {
          setCurrentUser(updated);
          setUsers(prev => prev.map(u => (u.id === updated.id ? updated : u)));
          return { success: true, message: 'Profile updated successfully.' };
        }
      } catch (err: any) {
        return { success: false, message: err?.message || 'Failed to update profile.' };
      }
    }

    const localUpdated: User = {
      ...currentUser,
      name: updates.name,
      avatar: updates.avatar || currentUser.avatar,
    };

    setCurrentUser(localUpdated);
    setUsers(prev => prev.map(u => (u.id === localUpdated.id ? localUpdated : u)));
    return { success: true, message: 'Profile updated.' };
  };

  // TRIP & GROUP METHODS

  const createTrip = async (tripData: {
    title: string;
    originCity: string;
    description: string;
    groupTargetBudget: number;
    groupMaxDistanceKm: number;
    groupDurationDays: number;
    candidateDestinationIds: string[];
  }): Promise<string> => {
    if (!currentUser) throw new Error('Must be logged in to create a trip');

    if (isSupabaseConnected) {
      const newTrip = await createTripInDb(tripData, currentUser.id);
      if (newTrip) {
        setTrips(prev => [newTrip, ...prev]);
        return newTrip.id;
      }
    }

    const tripId = `trip-${Date.now()}`;
    const code = `TRIP-${Math.floor(1000 + Math.random() * 9000)}`;

    const leaderMember: TripMember = {
      id: currentUser.id,
      name: currentUser.name,
      email: currentUser.email,
      avatar: currentUser.avatar,
      isLeader: true,
      hasSubmittedPreferences: false,
      hasVoted: false,
    };

    const newTrip: Trip = {
      id: tripId,
      code,
      title: tripData.title,
      originCity: tripData.originCity,
      description: tripData.description,
      status: 'preferences_gathering',
      createdAt: new Date().toISOString(),
      leaderId: leaderMember.id,
      groupTargetBudget: tripData.groupTargetBudget,
      groupMaxDistanceKm: tripData.groupMaxDistanceKm,
      groupDurationDays: tripData.groupDurationDays,
      candidateDestinationIds:
        tripData.candidateDestinationIds.length > 0
          ? tripData.candidateDestinationIds
          : destinations.slice(0, 4).map(d => d.id),
      members: [leaderMember],
      preferences: [],
      votes: [],
    };

    setTrips(prev => [newTrip, ...prev]);
    return tripId;
  };

  const joinTripByCode = async (
    code: string
  ): Promise<{ success: boolean; message: string; tripId?: string }> => {
    if (!currentUser) {
      return { success: false, message: 'Please log in to join this trip.' };
    }

    if (isSupabaseConnected) {
      const res = await joinTripByCodeInDb(code);
      if (res.success && res.tripId) {
        const userTrips = await fetchTripsForUserFromDb(currentUser.id);
        if (userTrips) setTrips(userTrips);
      }
      return res;
    }

    const cleanCode = code.trim().toUpperCase();
    const trip = trips.find(t => t.code === cleanCode);

    if (!trip) {
      return { success: false, message: `No active trip found matching code "${code}".` };
    }

    const alreadyMember = trip.members.some(m => m.id === currentUser.id);

    if (alreadyMember) {
      return { success: true, message: 'You are already a member of this trip.', tripId: trip.id };
    }

    const newMember: TripMember = {
      id: currentUser.id,
      name: currentUser.name,
      email: currentUser.email,
      avatar: currentUser.avatar,
      isLeader: false,
      hasSubmittedPreferences: false,
      hasVoted: false,
    };

    setTrips(prev =>
      prev.map(t => (t.id === trip.id ? { ...t, members: [...t.members, newMember] } : t))
    );

    return { success: true, message: `Successfully joined "${trip.title}"!`, tripId: trip.id };
  };

  const submitPreferences = async (
    tripId: string,
    preference: Omit<UserPreference, 'memberId' | 'memberName'>
  ) => {
    if (!currentUser) return;

    if (isSupabaseConnected) {
      await savePreferencesInDb(tripId, currentUser.id, preference);
      const updated = await fetchFullEventDetails(tripId);
      if (updated) {
        setTrips(prev => prev.map(t => (t.id === tripId ? updated : t)));
      }
      return;
    }

    setTrips(prev =>
      prev.map(trip => {
        if (trip.id !== tripId) return trip;

        const newPref: UserPreference = {
          ...preference,
          memberId: currentUser.id,
          memberName: currentUser.name,
        };

        const updatedPreferences = trip.preferences.filter(p => p.memberId !== currentUser.id);
        updatedPreferences.push(newPref);

        const updatedMembers = trip.members.map(m =>
          m.id === currentUser.id ? { ...m, hasSubmittedPreferences: true } : m
        );

        return {
          ...trip,
          preferences: updatedPreferences,
          members: updatedMembers,
        };
      })
    );
  };

  const submitVote = async (
    tripId: string,
    destinationId: string,
    rating: number,
    comment?: string
  ): Promise<{ success: boolean; message: string }> => {
    if (!currentUser) {
      return { success: false, message: 'Please sign in to vote.' };
    }

    if (isSupabaseConnected) {
      const res = await saveVoteInDb(tripId, currentUser.id, destinationId, rating, comment);
      if (res.success) {
        const updated = await fetchFullEventDetails(tripId);
        if (updated) {
          setTrips(prev => prev.map(t => (t.id === tripId ? updated : t)));
        }
      }
      return res;
    }

    let alreadyVoted = false;

    setTrips(prev =>
      prev.map(trip => {
        if (trip.id !== tripId) return trip;

        const existingVoteIndex = trip.votes.findIndex(
          v => v.memberId === currentUser.id && v.destinationId === destinationId
        );

        const updatedVotes = [...trip.votes];

        if (existingVoteIndex >= 0) {
          updatedVotes[existingVoteIndex] = {
            ...updatedVotes[existingVoteIndex],
            rating,
            comment,
            submittedAt: new Date().toISOString(),
          };
          alreadyVoted = true;
        } else {
          const newVote: VoteRecord = {
            id: `vote-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            tripId,
            memberId: currentUser.id,
            memberName: currentUser.name,
            destinationId,
            rating,
            comment,
            submittedAt: new Date().toISOString(),
          };
          updatedVotes.push(newVote);
        }

        const updatedMembers = trip.members.map(m =>
          m.id === currentUser.id ? { ...m, hasVoted: true } : m
        );

        return {
          ...trip,
          votes: updatedVotes,
          members: updatedMembers,
        };
      })
    );

    return {
      success: true,
      message: alreadyVoted
        ? 'Your vote was updated successfully!'
        : 'Your vote has been counted successfully!',
    };
  };

  const updateTripStatus = async (tripId: string, newStatus: Trip['status']) => {
    if (isSupabaseConnected) {
      await updateTripStatusInDb(tripId, newStatus);
    }

    setTrips(prev => prev.map(t => (t.id === tripId ? { ...t, status: newStatus } : t)));
  };

  const addDestination = async (
    newDestData: Omit<Destination, 'id' | 'ratingCount' | 'averageRating'>
  ) => {
    if (isSupabaseConnected) {
      const created = await createDestinationInDb(newDestData, currentUser?.id);
      if (created) {
        setDestinations(prev => [created, ...prev]);
        return;
      }
    }

    const newDest: Destination = {
      ...newDestData,
      id: `dest-${Date.now()}`,
      averageRating: 4.5,
      ratingCount: 1,
    };

    setDestinations(prev => [newDest, ...prev]);
  };

  const updateDestination = async (
    id: string,
    updates: Partial<Omit<Destination, 'id' | 'ratingCount' | 'averageRating'>>
  ) => {
    if (isSupabaseConnected) {
      const updated = await updateDestinationInDb(id, updates);
      if (updated) {
        setDestinations(prev => prev.map(d => (d.id === id ? updated : d)));
        return;
      }
    }

    setDestinations(prev => prev.map(d => (d.id === id ? { ...d, ...updates } : d)));
  };

  const deleteDestination = async (id: string) => {
    if (isSupabaseConnected) {
      await deleteDestinationFromDb(id);
    }

    setDestinations(prev => prev.filter(d => d.id !== id));
  };

  const saveTripRecommendations = async (
    tripId: string,
    results: MCDARankedResult[]
  ): Promise<boolean> => {
    if (isSupabaseConnected) {
      return await saveRecommendationsInDb(tripId, results);
    }
    return true;
  };

  const loadSavedRecommendations = async (tripId: string): Promise<MCDARankedResult[]> => {
    if (isSupabaseConnected) {
      return await fetchRecommendationsForTripFromDb(tripId, destinations);
    }
    return [];
  };

  const getDestinationRatings = async (destinationId: string): Promise<DestinationRating[]> => {
    if (isSupabaseConnected) {
      return await fetchDestinationRatingsFromDb(destinationId);
    }
    return [];
  };

  const submitDestinationRating = async (
    destinationId: string,
    rating: number,
    review?: string
  ): Promise<{ success: boolean; message: string }> => {
    if (!currentUser) {
      return { success: false, message: 'Please sign in to submit a destination rating.' };
    }

    if (isSupabaseConnected) {
      const res = await saveDestinationRatingInDb(destinationId, currentUser.id, rating, review);
      if (res.success) {
        const dbDests = await fetchDestinationsFromDb();
        if (dbDests) setDestinations(dbDests);
      }
      return res;
    }

    return { success: true, message: 'Rating recorded in local preview.' };
  };

  const refreshData = async () => {
    await loadInitialData(currentUser?.id);
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        users,
        destinations,
        trips,
        isLoading,
        error,
        isSupabaseConnected,
        setCurrentUser,
        login,
        register,
        logout,
        updateProfile,
        createTrip,
        joinTripByCode,
        submitPreferences,
        submitVote,
        updateTripStatus,
        addDestination,
        updateDestination,
        deleteDestination,
        saveTripRecommendations,
        loadSavedRecommendations,
        getDestinationRatings,
        submitDestinationRating,
        refreshData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}