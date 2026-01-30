import { Etcd3 } from 'etcd3';
import dotenv from 'dotenv';
import path from 'path';

// Load .env explicitly
dotenv.config({ path: path.join(__dirname, '../../.env') });

const client = new Etcd3({
    hosts: process.env.ETCD_HOSTS?.split(',') || ['localhost:2379'],
});

const configObject = {
    port: parseInt(process.env.PORT || '5000'),
    nodeEnv: process.env.NODE_ENV || 'development',
    mongodb: {
        uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce',
    },
    jwt: {
        secret: process.env.JWT_SECRET || 'your-secret-key',
        expiresIn: process.env.JWT_EXPIRES_IN || '1d',
        refreshSecret: process.env.JWT_REFRESH_SECRET || 'your-refresh-secret',
        refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
    },
    cors: {
        allowedOrigins: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
    },
    rateLimit: {
        windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'),
        maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
    },
    redis: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379'),
    },
    etcd: {
        hosts: process.env.ETCD_HOSTS?.split(',') || ['localhost:2379'],
    },
};

(async () => {
    try {
        console.log('🌱 Seeding Etcd with configurations...');

        // Store as single JSON
        await client.put('api_service/config').value(JSON.stringify(configObject));
        console.log('✅ Set api_service/config');

        console.log('✨ Etcd seeding complete!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding Etcd:', error);
        process.exit(1);
    }
})();
