export type DestinationCategory = 'Beach' | 'Mountain' | 'Heritage' | 'Urban' | 'Wildlife' | 'Adventure';

export interface Destination {
  id: string;
  name: string;
  area: string;
  region: string;
  category: DestinationCategory;
  estimatedBudgetPerPerson: number; // In Indian Rupees (INR - ₹)
  travelDistanceKm: number; // Baseline distance from major regional hub
  idealDurationDays: number;
  averageRating: number; // 1 to 5 scale
  ratingCount: number;
  imageUrl: string;
  activities: string[];
  highlights: string[];
  bestSeason: string;
  description: string;
}

export interface User {
  id: string;
  name: string;
  username?: string;
  email: string;
  role: 'user' | 'admin';
  avatar?: string;
}

export interface TripMember {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  isLeader: boolean;
  hasSubmittedPreferences: boolean;
  hasVoted: boolean;
}

export interface UserPreference {
  memberId: string;
  memberName: string;
  maxBudget: number;
  maxDistanceKm: number;
  preferredDurationDays: number;
  preferredCategories: DestinationCategory[];
  preferredActivities: string[];
  weights: {
    budget: number;      // 1 to 10
    distance: number;    // 1 to 10
    duration: number;    // 1 to 10
    activities: number;  // 1 to 10
    rating: number;      // 1 to 10
  };
}

export interface VoteRecord {
  id: string;
  tripId: string;
  memberId: string;
  memberName: string;
  destinationId: string;
  rating: number; // 1 to 5
  comment?: string;
  submittedAt: string;
}

export type TripStatus = 'preferences_gathering' | 'voting_active' | 'recommendation_ready';

export interface Trip {
  id: string;
  code: string;
  title: string;
  originCity: string;
  description: string;
  status: TripStatus;
  createdAt: string;
  leaderId: string;
  groupTargetBudget: number;
  groupMaxDistanceKm: number;
  groupDurationDays: number;
  candidateDestinationIds: string[];
  members: TripMember[];
  preferences: UserPreference[];
  votes: VoteRecord[];
}

export interface CriteriaBreakdown {
  budgetScore: number;    // 0 - 100
  distanceScore: number;  // 0 - 100
  durationScore: number;  // 0 - 100
  activityScore: number;  // 0 - 100
  ratingScore: number;    // 0 - 100
  votingScore: number;    // 0 - 100
}

export interface DestinationRating {
  id: string;
  destinationId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  review?: string;
  createdAt: string;
}

export interface MCDARankedResult {
  destination: Destination;
  rank: number;
  overallScore: number; // 0 - 100
  criteriaScores: CriteriaBreakdown;
  consensusScore: number; // 0 - 100% agreement index
  explanationPoints: string[];
  budgetDelta: number; // Difference from group mean
  distanceDelta: number;
}
