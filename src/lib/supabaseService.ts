import { supabase, isSupabaseConfigured } from './supabase';
import { Destination, Trip, TripMember, UserPreference, VoteRecord, User, MCDARankedResult, DestinationRating } from './types';

// Convert DB snake_case destination to frontend Destination
export function mapDbDestination(row: any): Destination {
  return {
    id: row.id,
    name: row.name,
    area: row.area,
    region: row.region,
    category: row.category,
    estimatedBudgetPerPerson: Number(row.estimated_budget_per_person),
    travelDistanceKm: Number(row.travel_distance_km),
    idealDurationDays: Number(row.ideal_duration_days),
    averageRating: Number(row.average_rating),
    ratingCount: Number(row.rating_count),
    imageUrl: row.image_url,
    activities: Array.isArray(row.activities) ? row.activities : [],
    highlights: Array.isArray(row.highlights) ? row.highlights : [],
    bestSeason: row.best_season,
    description: row.description,
  };
}

// Convert DB snake_case event + related tables to frontend Trip
export function mapDbTrip(
  eventRow: any,
  members: TripMember[] = [],
  preferences: UserPreference[] = [],
  votes: VoteRecord[] = []
): Trip {
  return {
    id: eventRow.id,
    code: eventRow.code,
    title: eventRow.title,
    originCity: eventRow.origin_city,
    description: eventRow.description || '',
    status: eventRow.status,
    createdAt: eventRow.created_at,
    leaderId: eventRow.leader_id,
    groupTargetBudget: Number(eventRow.group_target_budget),
    groupMaxDistanceKm: Number(eventRow.group_max_distance_km),
    groupDurationDays: Number(eventRow.group_duration_days),
    candidateDestinationIds: Array.isArray(eventRow.candidate_destination_ids)
      ? eventRow.candidate_destination_ids
      : [],
    members,
    preferences,
    votes,
  };
}

// ==========================================
// DESTINATIONS
// ==========================================

export async function fetchDestinationsFromDb(): Promise<Destination[] | null> {
  if (!isSupabaseConfigured()) return null;

  const { data, error } = await supabase
    .from('destinations')
    .select('*')
    .order('name', { ascending: true });

  if (error) {
    console.error('Error fetching destinations from Supabase:', error.message);
    return null;
  }

  return (data || []).map(mapDbDestination);
}

export async function createDestinationInDb(
  dest: Omit<Destination, 'id' | 'ratingCount' | 'averageRating'>,
  userId?: string
): Promise<Destination | null> {
  if (!isSupabaseConfigured()) return null;

  const { data, error } = await supabase
    .from('destinations')
    .insert({
      name: dest.name,
      area: dest.area,
      region: dest.region,
      category: dest.category,
      estimated_budget_per_person: dest.estimatedBudgetPerPerson,
      travel_distance_km: dest.travelDistanceKm,
      ideal_duration_days: dest.idealDurationDays,
      image_url: dest.imageUrl,
      activities: dest.activities,
      highlights: dest.highlights,
      best_season: dest.bestSeason,
      description: dest.description,
      created_by: userId || null,
    })
    .select()
    .single();

  if (error) {
    console.error('Error inserting destination:', error.message);
    throw new Error(error.message);
  }

  return mapDbDestination(data);
}

export async function updateDestinationInDb(
  id: string,
  dest: Partial<Omit<Destination, 'id' | 'ratingCount' | 'averageRating'>>
): Promise<Destination | null> {
  if (!isSupabaseConfigured()) return null;

  const payload: Record<string, any> = {
    updated_at: new Date().toISOString(),
  };
  if (dest.name !== undefined) payload.name = dest.name;
  if (dest.area !== undefined) payload.area = dest.area;
  if (dest.region !== undefined) payload.region = dest.region;
  if (dest.category !== undefined) payload.category = dest.category;
  if (dest.estimatedBudgetPerPerson !== undefined) payload.estimated_budget_per_person = dest.estimatedBudgetPerPerson;
  if (dest.travelDistanceKm !== undefined) payload.travel_distance_km = dest.travelDistanceKm;
  if (dest.idealDurationDays !== undefined) payload.ideal_duration_days = dest.idealDurationDays;
  if (dest.imageUrl !== undefined) payload.image_url = dest.imageUrl;
  if (dest.activities !== undefined) payload.activities = dest.activities;
  if (dest.highlights !== undefined) payload.highlights = dest.highlights;
  if (dest.bestSeason !== undefined) payload.best_season = dest.bestSeason;
  if (dest.description !== undefined) payload.description = dest.description;

  const { data, error } = await supabase
    .from('destinations')
    .update(payload)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating destination:', error.message);
    throw new Error(error.message);
  }

  return mapDbDestination(data);
}

export async function deleteDestinationFromDb(id: string): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;

  const { error } = await supabase.from('destinations').delete().eq('id', id);
  if (error) {
    console.error('Error deleting destination:', error.message);
    throw new Error(error.message);
  }
  return true;
}

// ==========================================
// USER PROFILES & AUTH HELPERS
// ==========================================

export async function fetchUserProfile(userId: string): Promise<User | null> {
  if (!isSupabaseConfigured()) return null;

  let { data, error } = await supabase
    .from('profiles')
    .select('id, name, username, email, role, avatar_url')
    .eq('id', userId)
    .single();

  if (error && error.message?.toLowerCase().includes('username')) {
    const fallbackRes = await supabase
      .from('profiles')
      .select('id, name, email, role, avatar_url')
      .eq('id', userId)
      .single();
    data = fallbackRes.data as any;
    error = fallbackRes.error;
  }

  if (error || !data) {
    return null;
  }

  return {
    id: data.id,
    name: data.name,
    username: (data as any).username || undefined,
    email: data.email,
    role: data.role as 'user' | 'admin',
    avatar: data.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80',
  };
}

export async function updateUserProfileInDb(
  userId: string,
  updates: { name: string; avatarUrl?: string }
): Promise<User | null> {
  if (!isSupabaseConfigured()) return null;

  let { data, error } = await supabase
    .from('profiles')
    .update({
      name: updates.name,
      avatar_url: updates.avatarUrl || null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId)
    .select('id, name, username, email, role, avatar_url')
    .single();

  if (error && error.message?.toLowerCase().includes('username')) {
    const fallbackRes = await supabase
      .from('profiles')
      .update({
        name: updates.name,
        avatar_url: updates.avatarUrl || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId)
      .select('id, name, email, role, avatar_url')
      .single();
    data = fallbackRes.data as any;
    error = fallbackRes.error;
  }

  if (error || !data) {
    console.error('Error updating profile:', error?.message);
    throw new Error(error?.message || 'Failed to update profile');
  }

  return {
    id: data.id,
    name: data.name,
    username: (data as any).username || undefined,
    email: data.email,
    role: data.role as 'user' | 'admin',
    avatar: data.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80',
  };
}

export async function fetchAllUsers(): Promise<User[]> {
  if (!isSupabaseConfigured()) return [];

  let { data, error } = await supabase
    .from('profiles')
    .select('id, name, username, email, role, avatar_url')
    .order('name', { ascending: true });

  if (error && error.message?.toLowerCase().includes('username')) {
    const fallbackRes = await supabase
      .from('profiles')
      .select('id, name, email, role, avatar_url')
      .order('name', { ascending: true });
    data = fallbackRes.data as any;
    error = fallbackRes.error;
  }

  if (error || !data) return [];

  return data.map((p: any) => ({
    id: p.id,
    name: p.name,
    username: p.username || undefined,
    email: p.email,
    role: p.role as 'user' | 'admin',
    avatar: p.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80',
  }));
}

// ==========================================
// TRIPS & EVENTS
// ==========================================

export async function fetchTripsForUserFromDb(userId: string): Promise<Trip[] | null> {
  if (!isSupabaseConfigured()) return null;

  // 1. Get events where user is leader or member
  const { data: memberRows, error: memberErr } = await supabase
    .from('event_members')
    .select('event_id')
    .eq('user_id', userId);

  if (memberErr) {
    console.error('Error fetching user memberships:', memberErr.message);
    return null;
  }

  const eventIds = Array.from(new Set((memberRows || []).map(r => r.event_id)));
  if (eventIds.length === 0) {
    return [];
  }

  // 2. Fetch full events
  const { data: events, error: eventsErr } = await supabase
    .from('events')
    .select('*')
    .in('id', eventIds)
    .order('created_at', { ascending: false });

  if (eventsErr || !events) {
    console.error('Error fetching events:', eventsErr?.message);
    return null;
  }

  // 3. For each event, hydrate members, preferences, and votes
  const result: Trip[] = [];
  for (const ev of events) {
    const fullTrip = await fetchFullEventDetails(ev.id, ev);
    if (fullTrip) {
      result.push(fullTrip);
    }
  }

  return result;
}

export async function fetchFullEventDetails(eventId: string, cachedEventRow?: any): Promise<Trip | null> {
  if (!isSupabaseConfigured()) return null;

  let eventRow = cachedEventRow;
  if (!eventRow) {
    const { data, error } = await supabase.from('events').select('*').eq('id', eventId).single();
    if (error || !data) return null;
    eventRow = data;
  }

  // Fetch members with profiles
  const { data: memberRows } = await supabase
    .from('event_members')
    .select(`
      id,
      event_id,
      user_id,
      is_leader,
      has_submitted_preferences,
      has_voted,
      profiles ( id, name, email, avatar_url )
    `)
    .eq('event_id', eventId);

  const members: TripMember[] = (memberRows || []).map((m: any) => ({
    id: m.user_id,
    name: m.profiles?.name || 'Member',
    email: m.profiles?.email || '',
    avatar: m.profiles?.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80',
    isLeader: m.is_leader,
    hasSubmittedPreferences: m.has_submitted_preferences,
    hasVoted: m.has_voted,
  }));

  // Fetch preferences with profile name
  const { data: prefRows } = await supabase
    .from('preferences')
    .select(`
      id,
      event_id,
      user_id,
      max_budget,
      max_distance_km,
      preferred_duration_days,
      preferred_categories,
      preferred_activities,
      weight_budget,
      weight_distance,
      weight_duration,
      weight_activities,
      weight_rating,
      profiles ( name )
    `)
    .eq('event_id', eventId);

  const preferences: UserPreference[] = (prefRows || []).map((p: any) => ({
    memberId: p.user_id,
    memberName: p.profiles?.name || 'Member',
    maxBudget: Number(p.max_budget),
    maxDistanceKm: Number(p.max_distance_km),
    preferredDurationDays: Number(p.preferred_duration_days),
    preferredCategories: Array.isArray(p.preferred_categories) ? p.preferred_categories : [],
    preferredActivities: Array.isArray(p.preferred_activities) ? p.preferred_activities : [],
    weights: {
      budget: Number(p.weight_budget),
      distance: Number(p.weight_distance),
      duration: Number(p.weight_duration),
      activities: Number(p.weight_activities),
      rating: Number(p.weight_rating),
    },
  }));

  // Fetch votes with profile name
  const { data: voteRows } = await supabase
    .from('votes')
    .select(`
      id,
      event_id,
      user_id,
      destination_id,
      rating,
      comment,
      created_at,
      profiles ( name )
    `)
    .eq('event_id', eventId);

  const votes: VoteRecord[] = (voteRows || []).map((v: any) => ({
    id: v.id,
    tripId: v.event_id,
    memberId: v.user_id,
    memberName: v.profiles?.name || 'Member',
    destinationId: v.destination_id,
    rating: Number(v.rating),
    comment: v.comment || undefined,
    submittedAt: v.created_at,
  }));

  return mapDbTrip(eventRow, members, preferences, votes);
}

export async function createTripInDb(
  tripData: {
    title: string;
    originCity: string;
    description: string;
    groupTargetBudget: number;
    groupMaxDistanceKm: number;
    groupDurationDays: number;
    candidateDestinationIds: string[];
  },
  leaderId: string
): Promise<Trip | null> {
  if (!isSupabaseConfigured()) return null;

  // Generate unique passkey e.g. TRIP-8491
  const code = `TRIP-${Math.floor(1000 + Math.random() * 9000)}`;

  const { data, error } = await supabase
    .from('events')
    .insert({
      code,
      title: tripData.title,
      origin_city: tripData.originCity,
      description: tripData.description,
      leader_id: leaderId,
      group_target_budget: tripData.groupTargetBudget,
      group_max_distance_km: tripData.groupMaxDistanceKm,
      group_duration_days: tripData.groupDurationDays,
      candidate_destination_ids: tripData.candidateDestinationIds,
      status: 'preferences_gathering',
    })
    .select()
    .single();

  if (error || !data) {
    console.error('Error creating trip in DB:', error?.message);
    throw new Error(error?.message || 'Failed to create trip');
  }

  // The DB trigger trg_new_event_leader automatically adds the leader as an event_member
  return fetchFullEventDetails(data.id, data);
}

export async function joinTripByCodeInDb(
  code: string
): Promise<{ success: boolean; message: string; tripId?: string }> {
  if (!isSupabaseConfigured()) {
    return { success: false, message: 'Supabase is not configured' };
  }

  const cleanCode = code.trim().toUpperCase();

  // Call the hardened join_event_by_code RPC function
  const { data: eventId, error } = await supabase.rpc('join_event_by_code', {
    p_trip_code: cleanCode,
  });

  if (error) {
    return { success: false, message: error.message };
  }

  return {
    success: true,
    message: 'Successfully joined group trip!',
    tripId: eventId as string,
  };
}

export async function updateTripStatusInDb(
  tripId: string,
  newStatus: Trip['status']
): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;

  const { error } = await supabase
    .from('events')
    .update({ status: newStatus, updated_at: new Date().toISOString() })
    .eq('id', tripId);

  if (error) {
    console.error('Error updating trip status:', error.message);
    throw new Error(error.message);
  }
  return true;
}

// ==========================================
// PREFERENCES
// ==========================================

export async function savePreferencesInDb(
  tripId: string,
  userId: string,
  pref: Omit<UserPreference, 'memberId' | 'memberName'>
): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;

  const { error } = await supabase.from('preferences').upsert(
    {
      event_id: tripId,
      user_id: userId,
      max_budget: pref.maxBudget,
      max_distance_km: pref.maxDistanceKm,
      preferred_duration_days: pref.preferredDurationDays,
      preferred_categories: pref.preferredCategories,
      preferred_activities: pref.preferredActivities,
      weight_budget: pref.weights.budget,
      weight_distance: pref.weights.distance,
      weight_duration: pref.weights.duration,
      weight_activities: pref.weights.activities,
      weight_rating: pref.weights.rating,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'event_id,user_id' }
  );

  if (error) {
    console.error('Error saving preferences to DB:', error.message);
    throw new Error(error.message);
  }
  return true;
}

// ==========================================
// VOTES
// ==========================================

export async function saveVoteInDb(
  tripId: string,
  userId: string,
  destinationId: string,
  rating: number,
  comment?: string
): Promise<{ success: boolean; message: string }> {
  if (!isSupabaseConfigured()) {
    return { success: false, message: 'Supabase is not configured' };
  }

  const { error } = await supabase.from('votes').upsert(
    {
      event_id: tripId,
      user_id: userId,
      destination_id: destinationId,
      rating,
      comment: comment || null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'event_id,user_id,destination_id' }
  );

  if (error) {
    console.error('Error saving vote in DB:', error.message);
    return { success: false, message: error.message };
  }

  return { success: true, message: 'Your vote has been saved successfully!' };
}

// ==========================================
// RECOMMENDATIONS
// ==========================================

export async function saveRecommendationsInDb(
  tripId: string,
  results: MCDARankedResult[]
): Promise<boolean> {
  if (!isSupabaseConfigured() || results.length === 0) return false;

  const rows = results.map(r => ({
    event_id: tripId,
    destination_id: r.destination.id,
    rank: r.rank,
    overall_score: r.overallScore,
    budget_score: r.criteriaScores.budgetScore,
    distance_score: r.criteriaScores.distanceScore,
    duration_score: r.criteriaScores.durationScore,
    activity_score: r.criteriaScores.activityScore,
    rating_score: r.criteriaScores.ratingScore,
    voting_score: r.criteriaScores.votingScore,
    consensus_score: r.consensusScore,
    budget_delta: r.budgetDelta,
    distance_delta: r.distanceDelta,
    explanation_points: r.explanationPoints,
    computed_at: new Date().toISOString(),
  }));

  const { error } = await supabase.from('recommendations').upsert(
    rows,
    { onConflict: 'event_id,destination_id' }
  );

  if (error) {
    console.error('Error saving recommendations to DB:', error.message);
    return false;
  }
  return true;
}

export async function fetchRecommendationsForTripFromDb(
  tripId: string,
  allDestinations: Destination[]
): Promise<MCDARankedResult[]> {
  if (!isSupabaseConfigured()) return [];

  const { data, error } = await supabase
    .from('recommendations')
    .select('*')
    .eq('event_id', tripId)
    .order('rank', { ascending: true });

  if (error || !data) {
    if (error) console.error('Error fetching recommendations:', error.message);
    return [];
  }

  const results: MCDARankedResult[] = [];
  for (const row of data) {
    const dest = allDestinations.find(d => d.id === row.destination_id);
    if (!dest) continue;
    results.push({
      destination: dest,
      rank: Number(row.rank),
      overallScore: Number(row.overall_score),
      criteriaScores: {
        budgetScore: Number(row.budget_score),
        distanceScore: Number(row.distance_score),
        durationScore: Number(row.duration_score),
        activityScore: Number(row.activity_score),
        ratingScore: Number(row.rating_score),
        votingScore: Number(row.voting_score),
      },
      consensusScore: Number(row.consensus_score),
      budgetDelta: Number(row.budget_delta),
      distanceDelta: Number(row.distance_delta),
      explanationPoints: Array.isArray(row.explanation_points) ? row.explanation_points : [],
    });
  }
  return results;
}

// ==========================================
// GLOBAL DESTINATION RATINGS
// ==========================================

export async function fetchDestinationRatingsFromDb(destinationId: string): Promise<DestinationRating[]> {
  if (!isSupabaseConfigured()) return [];

  const { data, error } = await supabase
    .from('ratings')
    .select(`
      id,
      destination_id,
      user_id,
      rating,
      review,
      created_at,
      profiles ( name, avatar_url )
    `)
    .eq('destination_id', destinationId)
    .order('created_at', { ascending: false });

  if (error || !data) {
    if (error) console.error('Error fetching ratings:', error.message);
    return [];
  }

  return data.map((r: any) => ({
    id: r.id,
    destinationId: r.destination_id,
    userId: r.user_id,
    userName: r.profiles?.name || 'Traveler',
    userAvatar: r.profiles?.avatar_url || undefined,
    rating: Number(r.rating),
    review: r.review || undefined,
    createdAt: r.created_at,
  }));
}

export async function saveDestinationRatingInDb(
  destinationId: string,
  userId: string,
  rating: number,
  review?: string
): Promise<{ success: boolean; message: string }> {
  if (!isSupabaseConfigured()) {
    return { success: false, message: 'Supabase is not configured' };
  }

  const { error } = await supabase.from('ratings').upsert(
    {
      destination_id: destinationId,
      user_id: userId,
      rating,
      review: review || null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'destination_id,user_id' }
  );

  if (error) {
    console.error('Error saving destination rating:', error.message);
    return { success: false, message: error.message };
  }

  return { success: true, message: 'Rating submitted successfully!' };
}
