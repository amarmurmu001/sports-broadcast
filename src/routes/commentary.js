import { Router } from "express";
import { desc, eq } from "drizzle-orm"; // Required for query building
import { createCommentarySchema, listCommentaryQuerySchema } from "../validation/commentary.js";
import { matchIdParamSchema } from "../validation/matches.js";
import { db } from "../db/db.js";
import { commentary } from "../db/schema.js";

// mergeParams: true ensures we can access `id` from `/matches/:id/commentary`
export const commentaryRouter = Router({ mergeParams: true });

const MAX_LIMIT = 10;

commentaryRouter.get("/", async (req, res) => {
    const matchIdParsed = matchIdParamSchema.safeParse(req.params);
    if (!matchIdParsed.success) {
        return res.status(400).json({
            error: "invalid path parameter.",
            details: JSON.stringify(matchIdParsed.error)
        });
    }

    const queryParsed = listCommentaryQuerySchema.safeParse(req.query);
    if (!queryParsed.success) {
        return res.status(400).json({
            error: "invalid query parameter.",
            details: JSON.stringify(queryParsed.error)
        });
    }

    const matchId = matchIdParsed.data.id;
    const limit = Math.min(queryParsed.data.limit ?? 10, MAX_LIMIT);

    try {
        const data = await db
            .select()
            .from(commentary)
            .where(eq(commentary.matchId, matchId))
            .orderBy(desc(commentary.createdAt))
            .limit(limit);

        res.status(200).json({ data });
    } catch (error) {
        console.error("Failed to list commentary", error);
        res.status(500).json({ error: "internal server error." });
    }
});

commentaryRouter.post("/", async (req, res) => {
    // Validate matchId parameter
    const matchIdParsed = matchIdParamSchema.safeParse(req.params);
    if (!matchIdParsed.success) {
        return res.status(400).json({
            error: "invalid path parameter.",
            details: JSON.stringify(matchIdParsed.error)
        });
    }

    // Validate body payload
    const bodyParsed = createCommentarySchema.safeParse(req.body);
    if (!bodyParsed.success) {
        return res.status(400).json({
            error: "invalid payload.",
            details: JSON.stringify(bodyParsed.error)
        });
    }

    const matchId = matchIdParsed.data.id;
    const commentaryData = bodyParsed.data;

    try {
        const [insertedCommentary] = await db.insert(commentary).values({
            matchId,
            ...commentaryData,
        }).returning();

        res.status(201).json({ data: insertedCommentary });
    } catch (error) {
        console.error("Failed to insert commentary", error);
        res.status(500).json({ error: "internal server error." });
    }
});