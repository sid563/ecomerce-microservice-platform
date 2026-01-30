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
            // Fetch single config object
            const configString = await this.client.get('api_service/config').string();

            if (!configString) {
                console.log('⚠️ No config found in Etcd for key "api_service/config"');
                return;
            }

            console.log('✅ Loaded config object from Etcd');

            const remoteConfig = JSON.parse(configString);

            // Apply configs to singleton (merge)
            // We can iterate and assign, or just assign nested objects if they match structure
            if (remoteConfig.port) config.port = remoteConfig.port;
            if (remoteConfig.nodeEnv) config.nodeEnv = remoteConfig.nodeEnv;
            if (remoteConfig.mongodb) config.mongodb = remoteConfig.mongodb;
            if (remoteConfig.jwt) config.jwt = remoteConfig.jwt;
            if (remoteConfig.cors) config.cors = remoteConfig.cors;
            if (remoteConfig.rateLimit) config.rateLimit = remoteConfig.rateLimit;
            if (remoteConfig.redis) config.redis = remoteConfig.redis;
            // We don't overwrite entcd hosts from itself usually, but we could

        } catch (error) {
            console.error('❌ Failed to load config from Etcd (falling back to local):', error);
        }
    }

    public getClient(): Etcd3 {
        return this.client;
    }
}

export const etcdService = EtcdService.getInstance();
