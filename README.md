# AI-Based Destination Recommendation and Group Decision Support System (GDSS)

**College Mini Project**  
*Academic Focus: Multi-Criteria Group Decision Support Systems (GDSS), Preference Aggregation, Consensus Analysis, and Explainable AI (XAI).*

---

## 🎯 Project Overview

In social choice theory and group travel planning, simple majority voting often causes **deadlocks** or the **tyranny of the majority**, forcing price-sensitive or time-restricted members to compromise unfairly.

**DestinaGDSS** is an intelligent decision support web application that calculates an **optimal group consensus destination** by evaluating:
1. **Budget Constraints:** Penalizes options exceeding group median budgets.
2. **Travel Distance & Transit Feasibility:** Distance radius normalization from the origin city.
3. **Trip Duration Fit:** Alignment with members' available vacation days.
4. **Activity Affinity:** Intersection of individual activity preferences with destination offerings.
5. **Destination Reputation:** Verified quality benchmark ratings.
6. **Peer Voting & Star Ratings:** Aggregated member reviews with anti-duplicate vote prevention.
7. **Consensus Index:** Variance-based harmony metric ensuring fair compromise.
8. **Explainable AI (XAI):** Clear rationale detailing why the #1 choice was chosen.
9. **Interactive Sensitivity Analysis ("What-If"):** Real-time criteria weight adjustments for academic evaluation and defense.

---

## 🛠️ Technology Stack

- **Framework:** Next.js 14 (App Router)
- **Frontend Library:** React 18 / TypeScript
- **Styling & UI:** Tailwind CSS, Lucide React Icons
- **Algorithm:** Weighted Sum Model (WSM) / Multi-Criteria Decision Analysis (MCDA)
- **State Architecture:** React Context API + LocalStorage state persistence (ready for Supabase migration)
- **Deployment Targets:** GitHub & Vercel

---

## 📂 Project Architecture

```
d:\JAVA AI DETECTION\
├── src/
│   ├── app/
│   │   ├── layout.tsx                   # Master layout with Navbar & Footer
│   │   ├── page.tsx                     # Module 1: Academic Landing Page & Comparisons
│   │   ├── globals.css                  # Tailwind styles & glassmorphic utility classes
│   │   ├── auth/
│   │   │   ├── login/page.tsx           # Module 2: Authentication & 1-click viva personas
│   │   │   └── register/page.tsx        # Module 2: User registration
│   │   ├── dashboard/page.tsx           # Module 3: Trip Coordinator & Member Dashboard
│   │   ├── destinations/page.tsx        # Module 5: Destination Knowledge Base & Filters
│   │   ├── trips/
│   │   │   ├── new/page.tsx             # Module 4: Trip Event Creation & Shortlisting
│   │   │   └── [id]/
│   │   │       ├── page.tsx             # Module 4: Trip Overview, Roster & Phase Gates
│   │   │       ├── preferences/page.tsx # Module 6: Individual Preference Formulation
│   │   │       ├── voting/page.tsx      # Module 7: Balloting & Duplicate Prevention
│   │   │       └── recommendation/page.tsx # Module 8: AI Decision Engine & Sensitivity
│   │   └── admin/page.tsx               # Module 9: Admin Portal (Users, Dest, Ballots)
│   ├── components/
│   │   └── layout/
│   │       ├── Navbar.tsx               # Top navigation with live Persona Switcher
│   │       └── Footer.tsx               # Academic project credits & links
│   └── lib/
│       ├── types.ts                     # TypeScript schemas for all entities
│       ├── context/AppContext.tsx       # State engine simulating collaborative group state
│       ├── data/
│       │   ├── destinations.ts          # Curated realistic destinations with tags & images
│       │   └── mockTrips.ts             # Pre-configured CS graduation trip (TRIP-7492)
│       └── algorithm/
│           └── mcdaEngine.ts            # Mathematical MCDA / WSM Decision Engine
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── README.md
```

---

## 🚀 How to Run the Website

### Step 1: Open Terminal in the project root
```bash
cd "d:\JAVA AI DETECTION"
```

### Step 2: Start Development Server
```bash
npm run dev
```

### Step 3: Open in Browser
Open `http://localhost:3000` in your web browser.

---

## 🎓 College Viva Demonstration Guide

1. **Quick Persona Switching:**  
   Click the persona badge in the top-right navbar to test as:
   - **Alex Rivera** (Trip Coordinator / Budget-focused)
   - **Priya Sharma** (Nature & Wellness enthusiast)
   - **Carlos Mendez** (Adventure & Sports enthusiast)
   - **Prof. David Vance** (Faculty Admin)

2. **Demonstrating Decision Intelligence:**  
   - Navigate to the pre-loaded **Computer Science Graduation Getaway** (`TRIP-7492`).
   - Open **AI Decision Engine** (`/trips/trip-1/recommendation`).
   - Adjust the **Budget Priority** or **Distance Priority** sliders under *Interactive Sensitivity Analysis*.
   - Watch the destination ranking adapt dynamically!
   - Click **Academic Algorithm Specs** to show the mathematical formulation to your professors.

---

## 🔜 Next Steps for Phase 2 (Supabase Integration)
1. Initialize a Supabase project at [supabase.com](https://supabase.com).
2. Create PostgreSQL database tables (`users`, `trips`, `trip_members`, `destinations`, `preferences`, `votes`).
3. Set up Row Level Security (RLS) policies.
4. Replace `AppContext.tsx` state mutations with Supabase client queries.
5. Push repository to GitHub and deploy on Vercel.
