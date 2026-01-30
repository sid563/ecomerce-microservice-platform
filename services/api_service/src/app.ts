import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import mongoSanitize from 'express-mongo-sanitize';
import { config } from './config';
import { errorHandler, notFound } from './middleware/error.middleware';
import routes from './routes';

export const createApp = (): Application => {
    const app = express();

    // Security middleware
    app.use(helmet());
    app.use(mongoSanitize());

    // CORS
    app.use(
        cors({
            origin: config.cors.allowedOrigins,
            credentials: true,
        })
    );

    // Rate limiting
    const limiter = rateLimit({
        windowMs: config.rateLimit.windowMs,
        max: config.rateLimit.maxRequests,
        message: {
            success: false,
            error: 'Too many requests, please try again later',
        },
        standardHeaders: true,
        legacyHeaders: false,
    });

    app.use('/api', limiter);

    // Logging
    if (config.nodeEnv === 'development') {
        app.use(morgan('dev'));
    }

    // Body parsing
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));

    // Routes
    app.use('/api', routes);

    // Error handling
    app.use(notFound);
    app.use(errorHandler);

    return app;
};
