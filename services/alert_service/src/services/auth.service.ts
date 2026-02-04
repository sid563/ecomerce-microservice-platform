import jwt from 'jsonwebtoken';
import { config } from '../config';

interface JWTPayload {
    userId: string;
    email: string;
    role: string;
    iat?: number;
    exp?: number;
}

class AuthService {
    private static instance: AuthService;

    private constructor() { }

    public static getInstance(): AuthService {
        if (!AuthService.instance) {
            AuthService.instance = new AuthService();
        }
        return AuthService.instance;
    }

    /**
     * Verify JWT token and extract user information
     */
    public verifyToken(token: string): JWTPayload | null {
        try {
            const decoded = jwt.verify(token, config.jwt.secret) as JWTPayload;
            return decoded;
        } catch (error) {
            if (error instanceof jwt.TokenExpiredError) {
                console.log('⚠️ Token expired');
            } else if (error instanceof jwt.JsonWebTokenError) {
                console.log('⚠️ Invalid token');
            } else {
                console.error('❌ Token verification error:', error);
            }
            return null;
        }
    }

    /**
     * Extract token from authorization header or query string
     */
    public extractToken(authHeader?: string, queryToken?: string): string | null {
        // Try authorization header first (Bearer token)
        if (authHeader) {
            const parts = authHeader.split(' ');
            if (parts.length === 2 && parts[0] === 'Bearer') {
                return parts[1];
            }
        }

        // Try query string token
        if (queryToken) {
            return queryToken;
        }

        return null;
    }
}

export const authService = AuthService.getInstance();
