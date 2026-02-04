import dotenv from 'dotenv';

dotenv.config();

class Config {
    public port: number;
    public nodeEnv: string;
    public kafka: {
        brokers: string[];
        groupId: string;
        topic: string;
    };
    public redis: {
        host: string;
        port: number;
    };
    public jwt: {
        secret: string;
    };
    public websocket: {
        cors: {
            origin: string;
        };
    };
    public offlineNotificationTTL: number;
    public etcd: {
        hosts: string[];
    };

    private static instance: Config;

    private constructor() {
        this.port = parseInt(process.env.PORT || '4000');
        this.nodeEnv = process.env.NODE_ENV || 'development';
        this.kafka = {
            brokers: process.env.KAFKA_BROKERS?.split(',') || ['localhost:9092'],
            groupId: process.env.KAFKA_GROUP_ID || 'alert-service-group',
            topic: process.env.KAFKA_TOPIC || 'notifications',
        };
        this.redis = {
            host: process.env.REDIS_HOST || 'localhost',
            port: parseInt(process.env.REDIS_PORT || '6379'),
        };
        this.jwt = {
            secret: process.env.JWT_SECRET || 'your-secret-key',
        };
        this.websocket = {
            cors: {
                origin: process.env.WS_CORS_ORIGIN || 'http://localhost:3000',
            },
        };
        this.offlineNotificationTTL = parseInt(process.env.OFFLINE_NOTIFICATION_TTL || '86400');
        this.etcd = {
            hosts: process.env.ETCD_HOSTS?.split(',') || ['localhost:2379'],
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
