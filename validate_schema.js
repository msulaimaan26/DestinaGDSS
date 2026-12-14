const fs = require('fs');
const sql = fs.readFileSync('D:/JAVA AI DETECTION/supabase/migrations/20261110000000_init_destinagdss_schema.sql', 'utf8');

console.log('--- DESTINAGDSS FINAL SQL VALIDATION ---');
console.log('File length:', sql.length, 'characters');

// Tables Check
const expectedTables = [
  'profiles', 'destinations', 'events', 'event_members',
  'preferences', 'votes', 'ratings', 'recommendations'
];
console.log('\n[1] Tables Check:');
for (const t of expectedTables) {
  const match = sql.match(new RegExp(`CREATE TABLE IF NOT EXISTS public\\.${t}\\s*\\(`, 'i'));
  console.log(` - public.${t}: ${match ? 'CONFIRMED' : 'MISSING'}`);
}

// MCDA Columns Check
const mcdaCols = [
  'overall_score', 'budget_score', 'distance_score', 'duration_score',
  'activity_score', 'rating_score', 'voting_score', 'consensus_score',
  'budget_delta', 'distance_delta', 'explanation_points'
];
console.log('\n[2] MCDA Columns Check:');
for (const col of mcdaCols) {
  const match = sql.match(new RegExp(`\\b${col}\\b`, 'i'));
  console.log(` - ${col}: ${match ? 'CONFIRMED' : 'MISSING'}`);
}

// 8 Indian Seed Destinations Check
const destinations = [
  { name: 'Goa Coastal Haven', budget: '18500.00' },
  { name: 'Manali & Solang Valley', budget: '22000.00' },
  { name: 'Jaipur Pink City', budget: '12500.00' },
  { name: 'Munnar & Tea Highlands', budget: '15000.00' },
  { name: 'Rishikesh Adventure & Yoga', budget: '11500.00' },
  { name: 'Jim Corbett Safari Wilderness', budget: '19500.00' },
  { name: 'Udaipur City of Lakes', budget: '16000.00' },
  { name: 'Pondicherry French Quarter', budget: '13000.00' }
];
console.log('\n[3] Seed Destinations Check (INR):');
for (const d of destinations) {
  const hasName = sql.includes(d.name);
  const hasBudget = sql.includes(d.budget);
  console.log(` - ${d.name} (₹${d.budget}): ${hasName && hasBudget ? 'CONFIRMED' : 'FAILED'}`);
}

// Indexes Check
console.log('\n[4] Explicit Indexes:');
const indexRegex = /CREATE\s+INDEX\s+IF\s+NOT\s+EXISTS\s+(\w+)\s+ON\s+public\.(\w+)(?:\s+USING\s+(\w+))?\s*\(([^)]+)\)/gi;
let idxMatch;
let indexCount = 0;
while ((idxMatch = indexRegex.exec(sql)) !== null) {
  indexCount++;
  console.log(` - [${indexCount}] ${idxMatch[1]} ON public.${idxMatch[2]} (${idxMatch[4].trim()}) ${idxMatch[3] ? 'USING ' + idxMatch[3] : ''}`);
}

// Triggers Check
console.log('\n[5] Triggers Check:');
const triggerRegex = /CREATE\s+TRIGGER\s+(\w+)\s+(BEFORE|AFTER)\s+([A-Z\s,]+)\s+ON\s+public\.(\w+)/gi;
let trgMatch;
let trgCount = 0;
while ((trgMatch = triggerRegex.exec(sql)) !== null) {
  trgCount++;
  console.log(` - [${trgCount}] ${trgMatch[1]} ON public.${trgMatch[4]} (${trgMatch[2]} ${trgMatch[3].trim()})`);
}

// Functions Check
console.log('\n[6] Functions Check:');
const funcRegex = /CREATE\s+OR\s+REPLACE\s+FUNCTION\s+public\.(\w+)\s*\([^)]*\)\s*RETURNS\s+([A-Za-z_]+)/gi;
let funcMatch;
let funcCount = 0;
while ((funcMatch = funcRegex.exec(sql)) !== null) {
  funcCount++;
  console.log(` - [${funcCount}] public.${funcMatch[1]}() RETURNS ${funcMatch[2]}`);
}

// Check Dollar Quotes pairing
const dollarMatches = sql.match(/\$\$/g) || [];
console.log('\n[7] Dollar Quotes ($$) Pairing:');
console.log(` - Total $$ tags: ${dollarMatches.length} (${dollarMatches.length % 2 === 0 ? 'BALANCED' : 'UNBALANCED ERROR'})`);

// Verify Zero Custom GUCs
console.log('\n[8] GUC Security Verification:');
const gucMatches = sql.match(/app\.\w+/g) || [];
console.log(` - Custom 'app.*' settings count: ${gucMatches.length} (${gucMatches.length === 0 ? 'CLEAN / ZERO GUCs' : 'FOUND GUCs: ' + gucMatches.join(', ')})`);

console.log('\nValidation complete.');
