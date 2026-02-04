import { createServer } from 'http';
import { config } from './config';
import { etcdService } from './services/etcd.service';
import { websocketService } from './services/websocket.service';
import { kafkaService } from './services/kafka.service';
import { redisService } from './services/redis.service';

async function bootstrap() {
    try {
        console.log('🚀 Starting Alert Service...');

        // Load configuration from Etcd
        await etcdService.loadConfig();

        // Create HTTP server for Socket.IO
        const httpServer = createServer((req, res) => {
            res.writeHead(200, { 'Content-Type': 'text/plain' });
            res.end('Alert Service is running');
        });

        // Initialize WebSocket server
        websocketService.initialize(httpServer);

        // Start Kafka consumer
        await kafkaService.start();

        // Start HTTP server
        httpServer.listen(config.port, () => {
            console.log(`✅ Alert Service running on port ${config.port}`);
            console.log(`🌍 Environment: ${config.nodeEnv}`);
        });

        // Graceful shutdown
        const gracefulShutdown = async (signal: string) => {
            console.log(`\n⚠️ Received ${signal}, shutting down gracefully...`);

            try {
                await kafkaService.disconnect();
                await redisService.disconnect();

                httpServer.close(() => {
                    console.log('✅ HTTP server closed');
                    process.exit(0);
                });

                // Force close after 10 seconds
                setTimeout(() => {
                    console.error('❌ Forced shutdown after timeout');
                    process.exit(1);
                }, 10000);
            } catch (error) {
                console.error('❌ Error during shutdown:', error);
                process.exit(1);
            }
        };

        process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
        process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    } catch (error) {
        console.error('❌ Failed to start Alert Service:', error);
        process.exit(1);
    }
}

bootstrap();
