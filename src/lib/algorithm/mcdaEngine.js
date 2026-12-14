"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEFAULT_WEIGHTS = void 0;
exports.runGroupRecommendationEngine = runGroupRecommendationEngine;
exports.DEFAULT_WEIGHTS = {
    budget: 0.22,
    distance: 0.18,
    duration: 0.12,
    activities: 0.24,
    rating: 0.10,
    voting: 0.14,
};
/**
 * Calculates a 0-100 score for budget compatibility.
 * If destination cost <= member budget: high score (90-100).
 * If destination exceeds budget: quadratic penalty applied.
 */
function calculateBudgetScore(destinationCost, targetBudget) {
    if (targetBudget <= 0)
        return 70;
    const ratio = destinationCost / targetBudget;
    if (ratio <= 0.8)
        return 100;
    if (ratio <= 1.0)
        return Math.round(100 - (ratio - 0.8) * 50); // 90-100
    if (ratio <= 1.25)
        return Math.max(30, Math.round(90 - (ratio - 1.0) * 200)); // 40-90
    return Math.max(10, Math.round(40 - (ratio - 1.25) * 60));
}
/**
 * Calculates a 0-100 score for travel distance acceptability.
 */
function calculateDistanceScore(actualDistance, maxDistance) {
    if (maxDistance <= 0)
        return 70;
    const ratio = actualDistance / maxDistance;
    if (ratio <= 0.5)
        return 100;
    if (ratio <= 1.0)
        return Math.round(100 - (ratio - 0.5) * 60); // 70-100
    if (ratio <= 1.3)
        return Math.max(25, Math.round(70 - (ratio - 1.0) * 150));
    return Math.max(10, Math.round(25 - (ratio - 1.3) * 50));
}
/**
 * Calculates duration match score (0-100).
 */
function calculateDurationScore(idealDays, preferredDays) {
    const diff = Math.abs(idealDays - preferredDays);
    if (diff === 0)
        return 100;
    if (diff === 1)
        return 85;
    if (diff === 2)
        return 65;
    return Math.max(20, 50 - diff * 10);
}
/**
 * Calculates activity alignment score (0-100) using weighted overlap.
 */
function calculateActivityScore(destActivities, preferredActivities) {
    if (!preferredActivities || preferredActivities.length === 0)
        return 75;
    const matches = destActivities.filter(act => preferredActivities.some(p => p.toLowerCase().includes(act.toLowerCase()) || act.toLowerCase().includes(p.toLowerCase())));
    const matchRatio = matches.length / Math.min(preferredActivities.length, 4);
    return Math.min(100, Math.round(matchRatio * 100));
}
/**
 * Normalizes destination rating (1-5 scale) to 0-100.
 */
function calculateRatingScore(avgRating) {
    return Math.min(100, Math.max(0, Math.round((avgRating / 5.0) * 100)));
}
/**
 * Aggregates group member votes & ratings for this destination (0-100).
 */
function calculateVotingScore(votes, destinationId) {
    const destVotes = votes.filter(v => v.destinationId === destinationId);
    if (destVotes.length === 0)
        return 60; // Neutral baseline when no votes cast yet
    const totalStars = destVotes.reduce((sum, v) => sum + v.rating, 0);
    const avgStars = totalStars / destVotes.length;
    // Convert 1-5 scale into 20-100
    return Math.round((avgStars / 5) * 100);
}
/**
 * Main Group Decision Support System Recommendation Engine.
 * Implements Multi-Criteria Decision Analysis (MCDA) with Group Consensus Aggregation.
 */
function runGroupRecommendationEngine(destinations, preferences, votes, groupDefaults, customWeights) {
    // 1. Calculate aggregated group averages from individual preferences
    const hasPreferences = preferences.length > 0;
    const avgBudget = hasPreferences
        ? Math.round(preferences.reduce((acc, p) => acc + p.maxBudget, 0) / preferences.length)
        : groupDefaults.targetBudget;
    const avgDistance = hasPreferences
        ? Math.round(preferences.reduce((acc, p) => acc + p.maxDistanceKm, 0) / preferences.length)
        : groupDefaults.maxDistanceKm;
    const avgDuration = hasPreferences
        ? Math.round(preferences.reduce((acc, p) => acc + p.preferredDurationDays, 0) / preferences.length)
        : groupDefaults.durationDays;
    // Aggregate union of preferred activities
    const allGroupActivities = Array.from(new Set(preferences.flatMap(p => p.preferredActivities || [])));
    // Derive criteria weights: if customWeights is provided (e.g. from sensitivity sliders), use it;
    // otherwise, aggregate individual group members' submitted weight vectors (scale 1-10 normalized).
    const memberAvgWeights = preferences.length > 0 ? {
        budget: preferences.reduce((acc, p) => acc + (p.weights?.budget || 5), 0) / preferences.length / 10,
        distance: preferences.reduce((acc, p) => acc + (p.weights?.distance || 5), 0) / preferences.length / 10,
        duration: preferences.reduce((acc, p) => acc + (p.weights?.duration || 5), 0) / preferences.length / 10,
        activities: preferences.reduce((acc, p) => acc + (p.weights?.activities || 5), 0) / preferences.length / 10,
        rating: preferences.reduce((acc, p) => acc + (p.weights?.rating || 5), 0) / preferences.length / 10,
        voting: exports.DEFAULT_WEIGHTS.voting,
    } : exports.DEFAULT_WEIGHTS;
    const weights = {
        budget: customWeights?.budget ?? memberAvgWeights.budget,
        distance: customWeights?.distance ?? memberAvgWeights.distance,
        duration: customWeights?.duration ?? memberAvgWeights.duration,
        activities: customWeights?.activities ?? memberAvgWeights.activities,
        rating: customWeights?.rating ?? memberAvgWeights.rating,
        voting: customWeights?.voting ?? memberAvgWeights.voting,
    };
    // Normalize weights so sum equals 1.0
    const weightSum = weights.budget + weights.distance + weights.duration + weights.activities + weights.rating + weights.voting;
    const normW = {
        budget: weights.budget / weightSum,
        distance: weights.distance / weightSum,
        duration: weights.duration / weightSum,
        activities: weights.activities / weightSum,
        rating: weights.rating / weightSum,
        voting: weights.voting / weightSum,
    };
    const results = destinations.map(dest => {
        // Calculate criteria scores
        const budgetScore = calculateBudgetScore(dest.estimatedBudgetPerPerson, avgBudget);
        const distanceScore = calculateDistanceScore(dest.travelDistanceKm, avgDistance);
        const durationScore = calculateDurationScore(dest.idealDurationDays, avgDuration);
        const activityScore = calculateActivityScore(dest.activities, allGroupActivities);
        const ratingScore = calculateRatingScore(dest.averageRating);
        const votingScore = calculateVotingScore(votes, dest.id);
        const criteriaScores = {
            budgetScore,
            distanceScore,
            durationScore,
            activityScore,
            ratingScore,
            votingScore,
        };
        // Calculate overall MCDA score
        const overallScore = Math.round(budgetScore * normW.budget +
            distanceScore * normW.distance +
            durationScore * normW.duration +
            activityScore * normW.activities +
            ratingScore * normW.rating +
            votingScore * normW.voting);
        // Calculate individual scores to determine Group Consensus Index (inverse variance)
        const memberIndividualScores = preferences.map(pref => {
            const b = calculateBudgetScore(dest.estimatedBudgetPerPerson, pref.maxBudget);
            const d = calculateDistanceScore(dest.travelDistanceKm, pref.maxDistanceKm);
            const dur = calculateDurationScore(dest.idealDurationDays, pref.preferredDurationDays);
            const act = calculateActivityScore(dest.activities, pref.preferredActivities);
            return (b * 0.3 + d * 0.25 + dur * 0.15 + act * 0.3);
        });
        let consensusScore = 85; // Default healthy baseline
        if (memberIndividualScores.length > 1) {
            const mean = memberIndividualScores.reduce((a, b) => a + b, 0) / memberIndividualScores.length;
            const variance = memberIndividualScores.reduce((sum, s) => sum + Math.pow(s - mean, 2), 0) / memberIndividualScores.length;
            const stdDev = Math.sqrt(variance);
            // Lower standard deviation means higher group harmony/consensus
            consensusScore = Math.max(45, Math.min(99, Math.round(100 - stdDev * 2.2)));
        }
        // Generate academic explainable AI reasons
        const explanationPoints = [];
        const budgetDelta = dest.estimatedBudgetPerPerson - avgBudget;
        if (budgetDelta <= 0) {
            explanationPoints.push(`Cost efficiency: ₹${Math.abs(budgetDelta)} under the collective group budget limit.`);
        }
        else {
            explanationPoints.push(`Budget caution: Exceeds collective average budget by ₹${budgetDelta}.`);
        }
        const distanceDelta = dest.travelDistanceKm - avgDistance;
        if (distanceDelta <= 0) {
            explanationPoints.push(`Convenient transit: Located within the preferred distance threshold (${dest.travelDistanceKm} km).`);
        }
        else {
            explanationPoints.push(`Extended distance: Requires traveling ${distanceDelta} km further than preference.`);
        }
        if (activityScore >= 70) {
            explanationPoints.push(`High activity affinity (${activityScore}%): Matches sought activities (${dest.activities.slice(0, 3).join(', ')}).`);
        }
        const destVotes = votes.filter(v => v.destinationId === dest.id);
        if (destVotes.length > 0) {
            const avgVoteStar = (destVotes.reduce((s, v) => s + v.rating, 0) / destVotes.length).toFixed(1);
            explanationPoints.push(`Group peer reception: Rated ${avgVoteStar}/5.0 by ${destVotes.length} group participant(s).`);
        }
        else {
            explanationPoints.push(`Benchmark rating: Holds an established visitor reputation of ${dest.averageRating}/5.0 stars.`);
        }
        if (consensusScore >= 80) {
            explanationPoints.push(`Equitable agreement: High consensus index (${consensusScore}%), minimizing member compromise.`);
        }
        return {
            destination: dest,
            rank: 0, // Assigned after sorting
            overallScore,
            criteriaScores,
            consensusScore,
            explanationPoints,
            budgetDelta,
            distanceDelta,
        };
    });
    // Sort descending by overall suitability score
    results.sort((a, b) => b.overallScore - a.overallScore);
    // Assign ranks
    results.forEach((item, index) => {
        item.rank = index + 1;
    });
    return results;
}
