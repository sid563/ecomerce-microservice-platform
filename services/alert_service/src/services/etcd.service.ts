import { Etcd3 } from 'etcd3';
import { config } from '../config';

class EtcdService {
    private client: Etcd3;
    private static instance: EtcdService;

    private constructor() {
        this.client = new Etcd3({
            hosts: config.etcd.hosts,
        });
    }

    public static getInstance(): EtcdService {
        if (!EtcdService.instance) {
            EtcdService.instance = new EtcdService();
        }
        return EtcdService.instance;
    }

    public async loadConfig(): Promise<void> {
        try {
            console.log('🔄 Loading configuration from Etcd...');
            const configString = await this.client.get('ecom-alert-service/').string();

            if (!configString) {
                console.log('⚠️ No config found in Etcd for key "ecom-alert-service/"');
                console.log('📋 Using local environment variables');
                return;
            }

            console.log('✅ Loaded config from Etcd');

            const remoteConfig = JSON.parse(configString);

            // Apply remote configs (merge with local)
            if (remoteConfig.port) config.port = remoteConfig.port;
            if (remoteConfig.kafka) config.kafka = { ...config.kafka, ...remoteConfig.kafka };
            if (remoteConfig.redis) config.redis = { ...config.redis, ...remoteConfig.redis };
            if (remoteConfig.jwt) config.jwt = { ...config.jwt, ...remoteConfig.jwt };
            if (remoteConfig.websocket) config.websocket = { ...config.websocket, ...remoteConfig.websocket };
            if (remoteConfig.offlineNotificationTTL) config.offlineNotificationTTL = remoteConfig.offlineNotificationTTL;

        } catch (error) {
            console.error('❌ Failed to load config from Etcd (falling back to local):', error);
        }
    }

    public getClient(): Etcd3 {
        return this.client;
    }
}

export const etcdService = EtcdService.getInstance();
