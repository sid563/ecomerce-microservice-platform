import jwt from 'jsonwebtoken';
import { config } from '../config';
import { UserRole } from '../models/User.model';

export interface JWTPayload {
    userId: string;
    email: string;
    role: UserRole;
}

export const generateAccessToken = (payload: JWTPayload): string => {
    return jwt.sign(payload, config.jwt.secret as jwt.Secret, {
        expiresIn: config.jwt.expiresIn,
    } as jwt.SignOptions);
};

export const generateRefreshToken = (payload: JWTPayload): string => {
    return jwt.sign(payload, config.jwt.refreshSecret as jwt.Secret, {
        expiresIn: config.jwt.refreshExpiresIn,
    } as jwt.SignOptions);
};

export const verifyAccessToken = (token: string): JWTPayload => {
    return jwt.verify(token, config.jwt.secret) as JWTPayload;
};

export const verifyRefreshToken = (token: string): JWTPayload => {
    return jwt.verify(token, config.jwt.refreshSecret) as JWTPayload;
};
