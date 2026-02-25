import { z } from 'zod';

export const listMatchesQuerySchema = z.object({
    limit: z.coerce.number().int().positive().max(100).optional(),
});

export const MATCH_STATUS = {
    SCHEDULED: 'scheduled',
    LIVE: 'live',
    FINISHED: 'finished',
};

export const matchIdParamSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export const createMatchSchema = z.object({
    sport: z.string().trim().min(1, 'Sport must not be empty'),
    homeTeam: z.string().trim().min(1, 'Home team must not be empty'),
    awayTeam: z.string().trim().min(1, 'Away team must not be empty'),
    startTime: z.string().refine((dateString) => !isNaN(Date.parse(dateString)), {
        message: 'Must be a valid ISO date string',
    }),
    endTime: z.string().refine((dateString) => !isNaN(Date.parse(dateString)), {
        message: 'Must be a valid ISO date string',
    }),
    homeScore: z.coerce.number().int().nonnegative().optional(),
    awayScore: z.coerce.number().int().nonnegative().optional(),
}).superRefine((data, ctx) => {
    if (data.startTime && data.endTime) {
        const startDate = new Date(data.startTime);
        const endDate = new Date(data.endTime);

        if (endDate <= startDate) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ['endTime'],
                message: 'endTime must be chronologically after startTime',
            });
        }
    }
});

export const updateScoreSchema = z.object({
    homeScore: z.coerce.number().int().nonnegative(),
    awayScore: z.coerce.number().int().nonnegative(),
});
