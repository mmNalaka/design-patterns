// Common types - using const objects instead of enums
const NotificationTypes = {
  EMAIL: "EMAIL",
  SMS: "SMS", 
  PUSH: "PUSH",
  SLACK: "SLACK",
  WEBHOOK: "WEBHOOK"
} as const;

const Priorities = {
  LOW: "LOW",
  MEDIUM: "MEDIUM", 
  HIGH: "HIGH",
  URGENT: "URGENT"
} as const;

type NotificationType = typeof NotificationTypes[keyof typeof NotificationTypes];
type Priority = typeof Priorities[keyof typeof Priorities];

// Product interface - what all notifications implement
interface INotification {
    send(recipient: string, message: string): Promise<NotificationResult>;
    validateRecipient(recipient: string): boolean;
    getType(): NotificationType;
    getCost(): number;
    getDeliveryTime(): number; // in seconds
  }
  
  // Common types
  interface NotificationResult {
    success: boolean;
    messageId?: string;
    error?: string;
    deliveredAt?: Date;
    cost: number;
  }
  
  interface NotificationConfig {
    type: NotificationType;
    priority: Priority;
    retryAttempts?: number;
    template?: string;
    metadata?: Record<string, any>;
  }
  
  // Concrete Product 1 - Email Notification
  class EmailNotification implements INotification {
    private smtpConfig: {
      host: string;
      port: number;
      secure: boolean;
      auth: { user: string; pass: string };
    };
  
    constructor(smtpConfig: any) {
      this.smtpConfig = smtpConfig;
    }
  
    async send(recipient: string, message: string): Promise<NotificationResult> {
      if (!this.validateRecipient(recipient)) {
        return {
          success: false,
          error: "Invalid email address",
          cost: 0
        };
      }
  
      console.log(`📧 Sending email to ${recipient}`);
      console.log(`Subject: Notification`);
      console.log(`Body: ${message}`);
      
      // Simulate email sending
      await this.delay(2000);
      
      return {
        success: true,
        messageId: `email_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        deliveredAt: new Date(),
        cost: this.getCost()
      };
    }
  
    validateRecipient(recipient: string): boolean {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return emailRegex.test(recipient);
    }
  
    getType(): NotificationType {
      return NotificationTypes.EMAIL;
    }
  
    getCost(): number {
      return 0.01; // $0.01 per email
    }
  
    getDeliveryTime(): number {
      return 30; // 30 seconds average
    }
  
    private delay(ms: number): Promise<void> {
      return new Promise(resolve => setTimeout(resolve, ms));
    }
  }
  
  // Concrete Product 2 - SMS Notification
  class SMSNotification implements INotification {
    private twilioConfig: {
      accountSid: string;
      authToken: string;
      fromNumber: string;
    };
  
    constructor(twilioConfig: any) {
      this.twilioConfig = twilioConfig;
    }
  
    async send(recipient: string, message: string): Promise<NotificationResult> {
      if (!this.validateRecipient(recipient)) {
        return {
          success: false,
          error: "Invalid phone number",
          cost: 0
        };
      }
  
      console.log(`📱 Sending SMS to ${recipient}`);
      console.log(`Message: ${message.substring(0, 160)}${message.length > 160 ? '...' : ''}`);
      
      // Simulate SMS sending
      await this.delay(1000);
      
      return {
        success: true,
        messageId: `sms_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        deliveredAt: new Date(),
        cost: this.getCost()
      };
    }
  
    validateRecipient(recipient: string): boolean {
      const phoneRegex = /^\+?[\d\s\-\(\)]{10,}$/;
      return phoneRegex.test(recipient);
    }
  
    getType(): NotificationType {
      return NotificationTypes.SMS;
    }
  
    getCost(): number {
      return 0.05; // $0.05 per SMS
    }
  
    getDeliveryTime(): number {
      return 5; // 5 seconds average
    }
  
    private delay(ms: number): Promise<void> {
      return new Promise(resolve => setTimeout(resolve, ms));
    }
  }
  
  // Concrete Product 3 - Push Notification
  class PushNotification implements INotification {
    private fcmConfig: {
      serverKey: string;
      senderId: string;
    };
  
    constructor(fcmConfig: any) {
      this.fcmConfig = fcmConfig;
    }
  
    async send(recipient: string, message: string): Promise<NotificationResult> {
      if (!this.validateRecipient(recipient)) {
        return {
          success: false,
          error: "Invalid device token",
          cost: 0
        };
      }
  
      console.log(`📲 Sending push notification to device ${recipient.substring(0, 20)}...`);
      console.log(`Title: App Notification`);
      console.log(`Body: ${message}`);
      
      // Simulate push notification sending
      await this.delay(500);
      
      return {
        success: true,
        messageId: `push_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        deliveredAt: new Date(),
        cost: this.getCost()
      };
    }
  
    validateRecipient(recipient: string): boolean {
      // FCM tokens are typically 152+ characters
      return recipient.length > 100;
    }
  
    getType(): NotificationType {
      return NotificationTypes.PUSH;
    }
  
    getCost(): number {
      return 0.001; // $0.001 per push notification
    }
  
    getDeliveryTime(): number {
      return 2; // 2 seconds average
    }
  
    private delay(ms: number): Promise<void> {
      return new Promise(resolve => setTimeout(resolve, ms));
    }
  }
  
  // Concrete Product 4 - Slack Notification
  class SlackNotification implements INotification {
    private slackConfig: {
      botToken: string;
      defaultChannel: string;
    };
  
    constructor(slackConfig: any) {
      this.slackConfig = slackConfig;
    }
  
    async send(recipient: string, message: string): Promise<NotificationResult> {
      if (!this.validateRecipient(recipient)) {
        return {
          success: false,
          error: "Invalid Slack channel or user",
          cost: 0
        };
      }
  
      console.log(`💬 Sending Slack message to ${recipient}`);
      console.log(`Message: ${message}`);
      
      // Simulate Slack API call
      await this.delay(1500);
      
      return {
        success: true,
        messageId: `slack_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        deliveredAt: new Date(),
        cost: this.getCost()
      };
    }
  
    validateRecipient(recipient: string): boolean {
      // Slack channels start with # or user IDs start with @
      return recipient.startsWith('#') || recipient.startsWith('@') || recipient.startsWith('U');
    }
  
    getType(): NotificationType {
      return NotificationTypes.SLACK;
    }
  
    getCost(): number {
      return 0; // Free for most Slack integrations
    }
  
    getDeliveryTime(): number {
      return 3; // 3 seconds average
    }
  
    private delay(ms: number): Promise<void> {
      return new Promise(resolve => setTimeout(resolve, ms));
    }
  }
  
  // Concrete Product 5 - Webhook Notification
  class WebhookNotification implements INotification {
    private webhookConfig: {
      timeout: number;
      retries: number;
      headers: Record<string, string>;
    };
  
    constructor(webhookConfig: any) {
      this.webhookConfig = webhookConfig;
    }
  
    async send(recipient: string, message: string): Promise<NotificationResult> {
      if (!this.validateRecipient(recipient)) {
        return {
          success: false,
          error: "Invalid webhook URL",
          cost: 0
        };
      }
  
      console.log(`🔗 Sending webhook to ${recipient}`);
      console.log(`Payload: ${JSON.stringify({ message, timestamp: new Date() })}`);
      
      // Simulate webhook call
      await this.delay(3000);
      
      return {
        success: true,
        messageId: `webhook_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        deliveredAt: new Date(),
        cost: this.getCost()
      };
    }
  
    validateRecipient(recipient: string): boolean {
      try {
        new URL(recipient);
        return recipient.startsWith('http://') || recipient.startsWith('https://');
      } catch {
        return false;
      }
    }
  
    getType(): NotificationType {
      return NotificationTypes.WEBHOOK;
    }
  
    getCost(): number {
      return 0.002; // $0.002 per webhook call
    }
  
    getDeliveryTime(): number {
      return 10; // 10 seconds average (depends on target server)
    }
  
    private delay(ms: number): Promise<void> {
      return new Promise(resolve => setTimeout(resolve, ms));
    }
  }
  
  // Creator - Abstract Factory
  abstract class NotificationFactory {
    abstract createNotification(config: NotificationConfig): INotification;

    // Template method that uses the factory method
    async sendNotification(recipient: string, message: string, config: NotificationConfig): Promise<NotificationResult> {
      const notification = this.createNotification(config);
      
      console.log(`\n--- Creating ${notification.getType()} notification ---`);
      console.log(`Priority: ${config.priority}`);
      console.log(`Expected cost: $${notification.getCost()}`);
      console.log(`Expected delivery time: ${notification.getDeliveryTime()}s`);
      
      return await notification.send(recipient, message);
    }
  }
  
  // Concrete Creator 1 - Basic Factory
  class BasicNotificationFactory extends NotificationFactory {
    private configs: Map<NotificationType, any> = new Map();
  
    constructor() {
      super();
      // Initialize with default configurations
      this.configs.set(NotificationTypes.EMAIL, {
        host: 'smtp.gmail.com',
        port: 587,
        secure: false,
        auth: { user: 'noreply@company.com', pass: 'password' }
      });
      
      this.configs.set(NotificationTypes.SMS, {
        accountSid: 'AC123456789',
        authToken: 'auth_token',
        fromNumber: '+1234567890'
      });
      
      this.configs.set(NotificationTypes.PUSH, {
        serverKey: 'fcm_server_key',
        senderId: '123456789'
      });
      
      this.configs.set(NotificationTypes.SLACK, {
        botToken: 'xoxb-slack-bot-token',
        defaultChannel: '#general'
      });
      
      this.configs.set(NotificationTypes.WEBHOOK, {  
        timeout: 30000,
        retries: 3,
        headers: { 'Content-Type': 'application/json' }
      });
    }
  
    createNotification(config: NotificationConfig): INotification {
      const serviceConfig = this.configs.get(config.type);
      
      switch (config.type) {
        case NotificationTypes.EMAIL:
          return new EmailNotification(serviceConfig);
        
        case NotificationTypes.SMS:
          return new SMSNotification(serviceConfig);
        
        case NotificationTypes.PUSH:
          return new PushNotification(serviceConfig);
        
        case NotificationTypes.SLACK:
          return new SlackNotification(serviceConfig);
        
        case NotificationTypes.WEBHOOK:
          return new WebhookNotification(serviceConfig);
        
        default:
          throw new Error(`Unsupported notification type: ${config.type}`);
      }
    }
  }
  
  // Concrete Creator 2 - Priority-based Factory
  class PriorityNotificationFactory extends NotificationFactory {
    private basicFactory: BasicNotificationFactory;
    
    // Priority-based routing rules
    private priorityRouting: Map<Priority, NotificationType[]> = new Map([
      [Priorities.LOW, [NotificationTypes.EMAIL]],
      [Priorities.MEDIUM, [NotificationTypes.EMAIL, NotificationTypes.PUSH]],
      [Priorities.HIGH, [NotificationTypes.EMAIL, NotificationTypes.PUSH, NotificationTypes.SMS]],
      [Priorities.URGENT, [NotificationTypes.SMS, NotificationTypes.PUSH, NotificationTypes.SLACK]]
    ]);
  
    constructor() {
      super();
      this.basicFactory = new BasicNotificationFactory();
    }
  
    createNotification(config: NotificationConfig): INotification {
      // For urgent notifications, prefer faster delivery methods
      if (config.priority === Priorities.URGENT) {
        // Always use SMS for urgent notifications
        return this.basicFactory.createNotification({
          ...config,
          type: NotificationTypes.SMS
        });
      }
      
      // For other priorities, use the original type
      return this.basicFactory.createNotification(config);
    }
  
    // Additional method to get recommended notification types by priority
    getRecommendedTypes(priority: Priority): NotificationType[] {
      return this.priorityRouting.get(priority) || [NotificationTypes.EMAIL];
    }
  }
  
  // Concrete Creator 3 - Cost-Optimized Factory
  class CostOptimizedFactory extends NotificationFactory {
    private basicFactory: BasicNotificationFactory;
    private costThreshold: number;
  
    constructor(costThreshold: number = 0.02) {
      super();
      this.basicFactory = new BasicNotificationFactory();
      this.costThreshold = costThreshold;
    }
  
    createNotification(config: NotificationConfig): INotification {
      // Create a temporary notification to check cost
      const tempNotification = this.basicFactory.createNotification(config);
      
      // If cost exceeds threshold, use cheaper alternative
      if (tempNotification.getCost() > this.costThreshold) {
        console.log(`⚠️  ${config.type} cost (${tempNotification.getCost()}) exceeds threshold (${this.costThreshold})`);
        
        // Use push notification as cheaper alternative
        if (config.type !== NotificationTypes.PUSH) {
          console.log(`🔄 Switching to PUSH notification for cost optimization`);
          return this.basicFactory.createNotification({
            ...config,
            type: NotificationTypes.PUSH        
          });
        }
      }
      
      return tempNotification;
    }
  }
  
  // Client - Notification Service
  class NotificationService {
    private factory: NotificationFactory;
    private sentNotifications: NotificationResult[] = [];
  
    constructor(factory: NotificationFactory) {
      this.factory = factory;
    }
  
    async sendNotification(recipient: string, message: string, config: NotificationConfig): Promise<NotificationResult> {
      try {
        const result = await this.factory.sendNotification(recipient, message, config);
        this.sentNotifications.push(result);
        return result;
      } catch (error) {
        const errorResult: NotificationResult = {
          success: false,
          error: `Failed to send notification: ${error}`,
          cost: 0
        };
        this.sentNotifications.push(errorResult);
        return errorResult;
      }
    }
  
    getNotificationHistory(): NotificationResult[] {
      return [...this.sentNotifications];
    }
  
    getTotalCost(): number {
      return this.sentNotifications.reduce((total, notification) => total + notification.cost, 0);
    }
  
    setFactory(factory: NotificationFactory): void {
      this.factory = factory;
    }
  }
  
  // Usage Examples
  async function demonstrateFactoryPattern() {
    console.log("=== Notification System Factory Pattern Demo ===\n");
  
    // Example 1: Basic Factory
    console.log("🏭 Using Basic Factory");
    const basicFactory = new BasicNotificationFactory();
    const basicService = new NotificationService(basicFactory);
  
    await basicService.sendNotification(
      "user@example.com",
      "Welcome to our platform!",
      { type: NotificationTypes.EMAIL, priority: Priorities.MEDIUM }
    );

    await basicService.sendNotification(
      "+1234567890",
      "Your verification code is 123456",
      { type: NotificationTypes.SMS, priority: Priorities.HIGH }
    );
  
    // Example 2: Priority-based Factory
    console.log("\n🎯 Using Priority-based Factory");
    const priorityFactory = new PriorityNotificationFactory();
    const priorityService = new NotificationService(priorityFactory);
  
    await priorityService.sendNotification(
      "+1987654321",
      "URGENT: Security alert detected!",
      { type: NotificationTypes.EMAIL, priority: Priorities.URGENT } // Will be converted to SMS
    );
  
    // Example 3: Cost-Optimized Factory
    console.log("\n💰 Using Cost-Optimized Factory");
    const costFactory = new CostOptimizedFactory(0.02);
    const costService = new NotificationService(costFactory);
  
    await costService.sendNotification(
      "+1555123456",
      "This SMS might be too expensive",
      { type: NotificationTypes.SMS, priority: Priorities.MEDIUM } // Will be converted to PUSH
    );
  
    // Example 4: Multiple notification types
    console.log("\n📡 Testing Multiple Notification Types");
    const configs: NotificationConfig[] = [
      { type: NotificationTypes.EMAIL, priority: Priorities.LOW },
      { type: NotificationTypes.PUSH, priority: Priorities.MEDIUM },
      { type: NotificationTypes.SLACK, priority: Priorities.HIGH },
      { type: NotificationTypes.WEBHOOK, priority: Priorities.URGENT }
    ];
  
    const recipients = [
      "admin@company.com",
      "fcm_device_token_very_long_string_here_12345678901234567890123456789012345678901234567890",
      "#alerts",
      "https://api.company.com/webhooks/notifications"
    ];
  
    for (let i = 0; i < configs.length; i++) {
      await basicService.sendNotification(
        recipients[i],
        `Test message ${i + 1}`,
        configs[i]
      );
    }
  
    // Show summary
    console.log("\n📊 Notification Summary");
    console.log(`Total notifications sent: ${basicService.getNotificationHistory().length}`);
    console.log(`Total cost: $${basicService.getTotalCost().toFixed(4)}`);
    
    const successCount = basicService.getNotificationHistory().filter(n => n.success).length;
    console.log(`Success rate: ${(successCount / basicService.getNotificationHistory().length * 100).toFixed(1)}%`);
  
    // Example 5: Runtime factory switching
    console.log("\n🔄 Runtime Factory Switching");
    basicService.setFactory(priorityFactory);
    await basicService.sendNotification(
      "emergency@company.com",
      "System is down!",
      { type: NotificationTypes.EMAIL, priority: Priorities.URGENT }
    );
  }
  
  // Run the demonstration
  demonstrateFactoryPattern().catch(console.error);