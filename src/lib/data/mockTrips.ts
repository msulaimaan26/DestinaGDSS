import { Trip, User } from '../types';

export const INITIAL_USERS: User[] = [
  {
    id: 'user-1',
    name: 'Alex Rivera',
    email: 'alex.rivera@example.com',
    role: 'user',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80',
  },
  {
    id: 'user-2',
    name: 'Priya Sharma',
    email: 'priya.s@example.com',
    role: 'user',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80',
  },
  {
    id: 'user-3',
    name: 'Carlos Mendez',
    email: 'carlos.m@example.com',
    role: 'user',
    avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=120&q=80',
  },
  {
    id: 'user-4',
    name: 'Sarah Chen',
    email: 'sarah.c@example.com',
    role: 'user',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=120&q=80',
  },
  {
    id: 'admin-1',
    name: 'Prof. David Vance',
    email: 'admin.vance@university.edu',
    role: 'admin',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=120&q=80',
  },
];

export const INITIAL_TRIPS: Trip[] = [
  {
    id: 'trip-1',
    code: 'TRIP-7492',
    title: 'Computer Science Graduation Getaway',
    originCity: 'Bangalore Hub',
    description: 'Annual class graduation trip balancing relaxation, scenic trekking, budget constraints, and group team-building activities.',
    status: 'voting_active',
    createdAt: '2026-11-01T10:00:00Z',
    leaderId: 'user-1',
    groupTargetBudget: 18000,
    groupMaxDistanceKm: 450,
    groupDurationDays: 4,
    candidateDestinationIds: [
      '11111111-1111-4111-8111-111111111101', // Goa
      '11111111-1111-4111-8111-111111111102', // Manali
      '11111111-1111-4111-8111-111111111104', // Munnar
      '11111111-1111-4111-8111-111111111105', // Rishikesh
      '11111111-1111-4111-8111-111111111108', // Pondicherry
    ],
    members: [
      {
        id: 'user-1',
        name: 'Alex Rivera',
        email: 'alex.rivera@example.com',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80',
        isLeader: true,
        hasSubmittedPreferences: true,
        hasVoted: true,
      },
      {
        id: 'user-2',
        name: 'Priya Sharma',
        email: 'priya.s@example.com',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80',
        isLeader: false,
        hasSubmittedPreferences: true,
        hasVoted: true,
      },
      {
        id: 'user-3',
        name: 'Carlos Mendez',
        email: 'carlos.m@example.com',
        avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=120&q=80',
        isLeader: false,
        hasSubmittedPreferences: true,
        hasVoted: true,
      },
      {
        id: 'user-4',
        name: 'Sarah Chen',
        email: 'sarah.c@example.com',
        avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=120&q=80',
        isLeader: false,
        hasSubmittedPreferences: true,
        hasVoted: false,
      },
    ],
    preferences: [
      {
        memberId: 'user-1',
        memberName: 'Alex Rivera',
        maxBudget: 19000,
        maxDistanceKm: 450,
        preferredDurationDays: 4,
        preferredCategories: ['Beach', 'Adventure'],
        preferredActivities: ['Water Sports', 'Nightlife', 'River Rafting'],
        weights: { budget: 7, distance: 6, duration: 8, activities: 9, rating: 7 },
      },
      {
        memberId: 'user-2',
        memberName: 'Priya Sharma',
        maxBudget: 16000,
        maxDistanceKm: 400,
        preferredDurationDays: 4,
        preferredCategories: ['Mountain', 'Beach'],
        preferredActivities: ['Photography', 'Tea Plantation Trek', 'Yoga & Meditation'],
        weights: { budget: 9, distance: 8, duration: 7, activities: 8, rating: 9 },
      },
      {
        memberId: 'user-3',
        memberName: 'Carlos Mendez',
        maxBudget: 21000,
        maxDistanceKm: 500,
        preferredDurationDays: 5,
        preferredCategories: ['Adventure', 'Mountain'],
        preferredActivities: ['River Rafting', 'Snow Trekking', 'Camping', 'Paragliding'],
        weights: { budget: 6, distance: 5, duration: 8, activities: 10, rating: 8 },
      },
      {
        memberId: 'user-4',
        memberName: 'Sarah Chen',
        maxBudget: 14000,
        maxDistanceKm: 350,
        preferredDurationDays: 3,
        preferredCategories: ['Beach', 'Heritage'],
        preferredActivities: ['Bicycle Tours', 'Seafood Dining', 'Museums & Architecture'],
        weights: { budget: 9, distance: 9, duration: 7, activities: 7, rating: 8 },
      },
    ],
    votes: [
      {
        id: 'vote-1',
        tripId: 'trip-1',
        memberId: 'user-1',
        memberName: 'Alex Rivera',
        destinationId: '11111111-1111-4111-8111-111111111101', // Goa
        rating: 5,
        comment: 'Perfect for water sports and evening bonding!',
        submittedAt: '2026-11-04T12:00:00Z',
      },
      {
        id: 'vote-2',
        tripId: 'trip-1',
        memberId: 'user-2',
        memberName: 'Priya Sharma',
        destinationId: '11111111-1111-4111-8111-111111111104', // Munnar
        rating: 5,
        comment: 'Peaceful tea plantations and very reasonable budget.',
        submittedAt: '2026-11-04T13:30:00Z',
      },
      {
        id: 'vote-3',
        tripId: 'trip-1',
        memberId: 'user-3',
        memberName: 'Carlos Mendez',
        destinationId: '11111111-1111-4111-8111-111111111105', // Rishikesh
        rating: 5,
        comment: 'Rafting and cliff camping will be unforgettable.',
        submittedAt: '2026-11-04T15:10:00Z',
      },
      {
        id: 'vote-4',
        tripId: 'trip-1',
        memberId: 'user-1',
        memberName: 'Alex Rivera',
        destinationId: '11111111-1111-4111-8111-111111111104', // Munnar
        rating: 4,
        comment: 'Great backup scenic option.',
        submittedAt: '2026-11-04T12:05:00Z',
      },
      {
        id: 'vote-5',
        tripId: 'trip-1',
        memberId: 'user-2',
        memberName: 'Priya Sharma',
        destinationId: '11111111-1111-4111-8111-111111111101', // Goa
        rating: 4,
        comment: 'A bit noisy, but love the coastal food.',
        submittedAt: '2026-11-04T13:35:00Z',
      },
    ],
  },
  {
    id: 'trip-2',
    code: 'TRIP-9104',
    title: 'Heritage & Architectural Exploration',
    originCity: 'Delhi NCR',
    description: 'Weekend historic photography expedition focusing on forts, palaces, and local handicrafts.',
    status: 'preferences_gathering',
    createdAt: '2026-11-08T09:30:00Z',
    leaderId: 'user-2',
    groupTargetBudget: 14000,
    groupMaxDistanceKm: 320,
    groupDurationDays: 3,
    candidateDestinationIds: [
      '11111111-1111-4111-8111-111111111103', // Jaipur
      '11111111-1111-4111-8111-111111111107', // Udaipur
      '11111111-1111-4111-8111-111111111105', // Rishikesh
    ],
    members: [
      {
        id: 'user-2',
        name: 'Priya Sharma',
        email: 'priya.s@example.com',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80',
        isLeader: true,
        hasSubmittedPreferences: true,
        hasVoted: false,
      },
      {
        id: 'user-1',
        name: 'Alex Rivera',
        email: 'alex.rivera@example.com',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80',
        isLeader: false,
        hasSubmittedPreferences: false,
        hasVoted: false,
      },
    ],
    preferences: [
      {
        memberId: 'user-2',
        memberName: 'Priya Sharma',
        maxBudget: 15000,
        maxDistanceKm: 300,
        preferredDurationDays: 3,
        preferredCategories: ['Heritage'],
        preferredActivities: ['Museums & Architecture', 'Fort Tours', 'Photography'],
        weights: { budget: 8, distance: 9, duration: 8, activities: 9, rating: 8 },
      },
    ],
    votes: [],
  },
];
