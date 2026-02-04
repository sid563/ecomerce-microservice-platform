import { Request, Response, NextFunction } from 'express';
import { User } from '../models/User.model';
import { signupSchema, loginSchema } from '../validators/auth.validator';
import { generateAccessToken, generateRefreshToken } from '../utils/jwt.util';
import { ZodError } from 'zod';
import { notificationProducerService } from '../services/notification-producer.service';

export const signup = async (req: Request, res: Response, next: NextFunction) => {
    try {
        // Validate request body
        const validatedData = signupSchema.parse(req.body);

        // Check if user already exists
        const existingUser = await User.findOne({ email: validatedData.email });
        if (existingUser) {
            res.status(409).json({
                success: false,
                error: 'User with this email already exists',
            });
            return;
        }

        // Create new user
        const user = await User.create(validatedData);

        // Generate tokens
        const accessToken = generateAccessToken({
            userId: user._id.toString(),
            email: user.email,
            role: user.role,
        });

        const refreshToken = generateRefreshToken({
            userId: user._id.toString(),
            email: user.email,
            role: user.role,
        });

        // Return user data (without password)
        res.status(201).json({
            success: true,
            data: {
                user: {
                    id: user._id,
                    email: user.email,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    role: user.role,
                    isActive: user.isActive,
                },
                accessToken,
                refreshToken,
            },
            message: 'User registered successfully',
        });

        // Send welcome notification (async, don't wait)
        notificationProducerService.sendWelcomeNotification(
            user._id.toString(),
            user.email
        );
    } catch (error) {
        if (error instanceof ZodError) {
            res.status(400).json({
                success: false,
                error: 'Validation failed',
                details: error.errors,
            });
            return;
        }
        next(error);
    }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
    try {
        // Validate request body
        const validatedData = loginSchema.parse(req.body);

        // Find user by email (include password for comparison)
        const user = await User.findOne({ email: validatedData.email }).select('+password');

        if (!user) {
            res.status(401).json({
                success: false,
                error: 'Invalid email or password',
            });
            return;
        }

        // Check if user is active
        if (!user.isActive) {
            res.status(403).json({
                success: false,
                error: 'Account is deactivated. Please contact support.',
            });
            return;
        }

        // Compare passwords
        const isPasswordValid = await user.comparePassword(validatedData.password);
        if (!isPasswordValid) {
            res.status(401).json({
                success: false,
                error: 'Invalid email or password',
            });
            return;
        }

        // Generate tokens
        const accessToken = generateAccessToken({
            userId: user._id.toString(),
            email: user.email,
            role: user.role,
        });

        const refreshToken = generateRefreshToken({
            userId: user._id.toString(),
            email: user.email,
            role: user.role,
        });

        // Return user data
        res.status(200).json({
            success: true,
            data: {
                user: {
                    id: user._id,
                    email: user.email,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    role: user.role,
                    isActive: user.isActive,
                },
                accessToken,
                refreshToken,
            },
            message: 'Login successful',
        });

        // Send login notification (async, don't wait)
        notificationProducerService.sendLoginNotification(
            user._id.toString(),
            user.email
        );
    } catch (error) {
        if (error instanceof ZodError) {
            res.status(400).json({
                success: false,
                error: 'Validation failed',
                details: error.errors,
            });
            return;
        }
        next(error);
    }
};

export const getProfile = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = (req as any).user.userId;

        const user = await User.findById(userId);
        if (!user) {
            res.status(404).json({
                success: false,
                error: 'User not found',
            });
            return;
        }

        res.status(200).json({
            success: true,
            data: {
                id: user._id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                role: user.role,
                isActive: user.isActive,
            },
        });
    } catch (error) {
        next(error);
    }
};
