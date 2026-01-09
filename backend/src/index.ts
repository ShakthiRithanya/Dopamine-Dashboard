import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { Pool } from 'pg';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Database connection (placeholder)
// In a real scenario, ensure DATABASE_URL is set in .env
const pool = new Pool({
    connectionString: process.env.DATABASE_URL || 'postgres://user:password@localhost:5432/dopamine_db',
});

app.get('/health', (req: Request, res: Response) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// In-memory store for demo (since Docker is missing)
// In production, this would be a Postgres INSERT
interface Visit {
    domain: string;
    timeSpent: number; // seconds
    scrollEvents: number;
    timestamp: string;
}

let visits: Visit[] = [];

app.post('/api/track', (req: Request, res: Response) => {
    const newVisits: Visit[] = req.body.visits;
    if (Array.isArray(newVisits)) {
        visits.push(...newVisits);
        console.log(`[Analytics] Received ${newVisits.length} visits. Total stored: ${visits.length}`);
        // Log the first one for debug
        if (newVisits.length > 0) {
            console.log('Sample:', newVisits[0]);
        }
        res.json({ success: true, count: newVisits.length });
    } else {
        res.status(400).json({ error: "Invalid format" });
    }
});

// Basic Analytics Endpoint
app.get('/api/analytics/summary', (req: Request, res: Response) => {
    // Aggregate data from memory
    const summary: Record<string, number> = {};
    let totalTime = 0;

    visits.forEach(v => {
        totalTime += v.timeSpent;
        summary[v.domain] = (summary[v.domain] || 0) + v.timeSpent;
    });

    const topSites = Object.entries(summary)
        .map(([domain, time]) => ({ domain, time, category: 'NEUTRAL' }))
        .sort((a, b) => b.time - a.time)
        .slice(0, 5);

    res.json({
        totalActiveTime: totalTime,
        dopamineScore: Math.min(100, Math.floor(totalTime / 60)), // Mock score logic
        topSites
    });
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
