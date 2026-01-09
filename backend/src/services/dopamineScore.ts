interface SessionData {
    domain: string;
    activeSeconds: number;
    scrollEvents: number;
    isDopamineDomain: boolean;
}

export const calculateDopamineScore = (session: SessionData): number => {
    // specific weights for our heuristic
    const W_DOPAMINE_BASE = 20;
    const W_SCROLL = 0.5; // High weight on scrolling
    const W_DURATION_PENALTY = 0.1; // Longer time -> higher score if it's a dopamine site

    let score = 0;

    if (session.isDopamineDomain) {
        score += W_DOPAMINE_BASE;
        // Penalize long checks on dopamine sites
        score += session.activeSeconds * W_DURATION_PENALTY;
    }

    // Scrolling adds to the score (proxy for 'seeking')
    score += session.scrollEvents * W_SCROLL;

    // Normalize to 0-100 for display (soft cap)
    const finalScore = Math.min(100, Math.max(0, score));
    return Math.round(finalScore);
};
