import { Request, Response, NextFunction } from 'express';
import { RateLimiterRedis } from 'rate-limiter-flexible';
import { redisService } from '../services/redis.service';
import { config } from '../config';

// Initialize rate limiter
// We use a getter or lazy initialization because redisService might not be connected immediately on import
let rateLimiter: RateLimiterRedis | null = null;

const getRateLimiter = () => {
    if (!rateLimiter) {
        rateLimiter = new RateLimiterRedis({
            storeClient: redisService.getClient(),
            keyPrefix: 'rate_limit',
            points: config.rateLimit.maxRequests, // Number of points
            duration: config.rateLimit.windowMs / 1000, // Per second(s)
        });
    }
    return rateLimiter;
};

export const rateLimiterMiddleware = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const limiter = getRateLimiter();
        // Use IP as key
        await limiter.consume(req.ip || 'unknown');
        next();
    } catch (rateLimiterRes) {
        res.status(429).json({
            success: false,
            error: 'Too many requests, please try again later.',
        });
    }
};
