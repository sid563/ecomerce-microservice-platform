import { createApp } from './app';
import { connectDatabase } from './config/database';
import { config } from './config';

import { etcdService } from './services/etcd.service';
import { redisService } from './services/redis.service';

const startServer = async () => {
    try {
        // Load configs from Etcd
        await etcdService.loadConfig();

        // Connect to MongoDB
        await connectDatabase();

        // Ensure Redis is connected
        await redisService.getClient().ping();
        console.log('✅ Redis connection verified');

        // Create Express app
        const app = createApp();

        // Start server
        app.listen(config.port, () => {
            console.log(`🚀 Server running on port ${config.port}`);
            console.log(`📝 Environment: ${config.nodeEnv}`);
            console.log(`🔗 API URL: http://localhost:${config.port}/api`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
};

startServer();
