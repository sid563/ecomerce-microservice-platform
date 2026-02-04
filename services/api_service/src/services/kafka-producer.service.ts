import { Kafka, Producer } from 'kafkajs';
import { config } from '../config';

class KafkaProducerService {
    private kafka: Kafka;
    private producer: Producer;
    private static instance: KafkaProducerService;
    private isConnected: boolean = false;

    private constructor() {
        this.kafka = new Kafka({
            clientId: 'api-service',
            brokers: config.kafka?.brokers || ['localhost:9092'],
        });

        this.producer = this.kafka.producer();
    }

    public static getInstance(): KafkaProducerService {
        if (!KafkaProducerService.instance) {
            KafkaProducerService.instance = new KafkaProducerService();
        }
        return KafkaProducerService.instance;
    }

    public async connect(): Promise<void> {
        if (this.isConnected) {
            return;
        }

        try {
            await this.producer.connect();
            this.isConnected = true;
            console.log('✅ Kafka producer connected');
        } catch (error) {
            console.error('❌ Failed to connect Kafka producer:', error);
            throw error;
        }
    }

    public async sendMessage(topic: string, message: any): Promise<void> {
        if (!this.isConnected) {
            await this.connect();
        }

        try {
            await this.producer.send({
                topic,
                messages: [
                    {
                        value: JSON.stringify(message),
                    },
                ],
            });
            console.log(`📤 Message sent to topic: ${topic}`);
        } catch (error) {
            console.error('❌ Failed to send message to Kafka:', error);
            throw error;
        }
    }

    public async disconnect(): Promise<void> {
        if (!this.isConnected) {
            return;
        }

        await this.producer.disconnect();
        this.isConnected = false;
        console.log('👋 Kafka producer disconnected');
    }
}

export const kafkaProducerService = KafkaProducerService.getInstance();
