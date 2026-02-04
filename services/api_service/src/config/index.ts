import dotenv from 'dotenv';

dotenv.config();

class Config {
    public port: number;
    public nodeEnv: string;
    public mongodb: { uri: string };
    public jwt: { secret: string; expiresIn: string; refreshSecret: string; refreshExpiresIn: string };
    public cors: { allowedOrigins: string[] };
    public rateLimit: { windowMs: number; maxRequests: number };
    public redis: { host: string; port: number };
    public etcd: { hosts: string[] };
    public kafka?: { brokers: string[] };

    private static instance: Config;

    private constructor() {
        this.port = parseInt(process.env.PORT || '5000');
        this.nodeEnv = process.env.NODE_ENV || 'development';
        this.mongodb = {
            uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce',
        };
        this.jwt = {
            secret: process.env.JWT_SECRET || 'your-secret-key',
            expiresIn: process.env.JWT_EXPIRES_IN || '1d',
            refreshSecret: process.env.JWT_REFRESH_SECRET || 'your-refresh-secret',
            refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
        };
        this.cors = {
            allowedOrigins: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
        };
        this.rateLimit = {
            windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'),
            maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
        };
        this.redis = {
            host: process.env.REDIS_HOST || 'localhost',
            port: parseInt(process.env.REDIS_PORT || '6379'),
        };
        this.etcd = {
            hosts: process.env.ETCD_HOSTS?.split(',') || ['localhost:2379'],
        };
        this.kafka = {
            brokers: process.env.KAFKA_BROKERS?.split(',') || ['localhost:9092'],
        };
    }

    public static getInstance(): Config {
        if (!Config.instance) {
            Config.instance = new Config();
        }
        return Config.instance;
    }
}

export const config = Config.getInstance();
