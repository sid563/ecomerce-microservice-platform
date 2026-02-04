import { Kafka, Consumer, EachMessagePayload } from 'kafkajs';
import { config } from '../config';
import { NotificationEvent } from '../types/notification.types';
import { notificationService } from './notification.service';

class KafkaService {
    private kafka: Kafka;
    private consumer: Consumer;
    private static instance: KafkaService;

    private constructor() {
        this.kafka = new Kafka({
            clientId: 'alert-service',
            brokers: config.kafka.brokers,
        });

        this.consumer = this.kafka.consumer({
            groupId: config.kafka.groupId,
        });
    }

    public static getInstance(): KafkaService {
        if (!KafkaService.instance) {
            KafkaService.instance = new KafkaService();
        }
        return KafkaService.instance;
    }

    /**
     * Connect and start consuming messages
     */
    public async start(): Promise<void> {
        try {
            await this.consumer.connect();
            console.log('✅ Kafka consumer connected');

            await this.consumer.subscribe({
                topic: config.kafka.topic,
                fromBeginning: false,
            });
            console.log(`📡 Subscribed to topic: ${config.kafka.topic}`);

            await this.consumer.run({
                eachMessage: this.handleMessage.bind(this),
            });

            console.log('🚀 Kafka consumer started');
        } catch (error) {
            console.error('❌ Failed to start Kafka consumer:', error);
            throw error;
        }
    }

    /**
     * Handle incoming Kafka messages
     */
    private async handleMessage(payload: EachMessagePayload): Promise<void> {
        const { topic, partition, message } = payload;

        try {
            if (!message.value) {
                console.warn('⚠️ Received empty message');
                return;
            }

            const notificationEvent: NotificationEvent = JSON.parse(message.value.toString());

            console.log(`📨 Received notification event: ${notificationEvent.eventType}`);

            // Forward to notification service for processing
            await notificationService.processNotification(notificationEvent);

        } catch (error) {
            console.error('❌ Error processing Kafka message:', error);
        }
    }

    /**
     * Disconnect Kafka consumer
     */
    public async disconnect(): Promise<void> {
        await this.consumer.disconnect();
        console.log('👋 Kafka consumer disconnected');
    }
}

export const kafkaService = KafkaService.getInstance();
