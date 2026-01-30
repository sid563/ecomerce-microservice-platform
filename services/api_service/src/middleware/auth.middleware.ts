import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken, JWTPayload } from '../utils/jwt.util';

export interface AuthRequest extends Request {
    user?: JWTPayload;
}

import { User } from '../models/User.model';
import { redisService } from '../services/redis.service';

export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            res.status(401).json({
                success: false,
                error: 'No token provided',
            });
            return;
        }

        const token = authHeader.substring(7); // Remove 'Bearer ' prefix
        const decoded = verifyAccessToken(token);

        // Check cache first
        const cacheKey = `session:user:${decoded.userId}`;
        const cachedUser = await redisService.get(cacheKey);

        if (cachedUser) {
            console.log('Redis Cache Hit:', cachedUser);
            (req as AuthRequest).user = JSON.parse(cachedUser);
            return next();
        }

        // Fallback to DB
        const user = await User.findById(decoded.userId).select('-password');
        if (!user) {
            res.status(401).json({
                success: false,
                error: 'User not found',
            });
            return;
        }

        // Store in cache (expire in 15 minutes) - keeping it fresh
        // We store the payload structure to match what JWT returns + extra DB fields if needed
        const userPayload: JWTPayload = {
            userId: user.id,
            email: user.email,
            role: user.role,
        };

        await redisService.set(cacheKey, JSON.stringify(userPayload), 900);

        (req as AuthRequest).user = userPayload;
        next();
    } catch (error) {
        res.status(401).json({
            success: false,
            error: 'Invalid or expired token',
        });
        return;
    }
};

export const authorize = (...roles: string[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const user = (req as AuthRequest).user;

        if (!user) {
            res.status(401).json({
                success: false,
                error: 'Authentication required',
            });
            return;
        }

        if (!roles.includes(user.role)) {
            res.status(403).json({
                success: false,
                error: 'Insufficient permissions',
            });
            return;
        }

        next();
    };
};
