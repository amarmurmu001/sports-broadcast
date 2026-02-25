import { Router } from 'express';

export const matchRouter = Router();

matchRouter.get('/', async (req, res) => {
    const parsed = listMatchesSchema.safeParse(req.query);
    if (!parsed.success) {
        return res.status(400).json({ error: "invalid payload.", details: JSON.stringify(parsed.error) });
    }

    const limit = Math.min(parsed.data.limit ?? 50, MAX_LIMIT);

    try {
        const data = await db.select().from(matches).limit(limit);
        res.status(200).json({ data: events });
    } catch (error) {
        res.status(500).json({ error: "Failed to list matches." });
    }


});

matchRouter.post('/', async (req, res) => {
    const parsed = createMatchSchema.safeParse(req.body);
    const { data: { startTime, endTime, homeScore, awayScore } } = parsed;
    if (!parsed.success) {
        return res.status(400).json({ error: "invalid payload.", details: JSON.stringify(parsed.error) });
    }

    try {
        const [event] = await db.insert(matches).values({
            ...parsed.data,
            startTime: new Date(startTime),
            endTime: new Date(endTime),
            homeScore: homeScore ?? 0,
            awayScore: awayScore ?? 0,
            status: getMatchStatus(startTime, endTime),
        }).returning();

        if (res.broadcastMatchCreated) {
            res.broadcastMatchCreated(event);
        }

        res.status(201).json({ data: event });
    } catch (error) {
        res.status(500).json({ error: "internal server error." });
    }
});
