
// Base interface for all notification components
interface NotificationComponent {
  send(message: string): string;
  getCost(): number;
}

// Concrete base notification class
class BasicNotification implements NotificationComponent {
  send(message: string): string {
    return `Basic notification: ${message}`;
  }

  getCost(): number {
    return 1; // Base cost
  }
}

// Base decorator class
abstract class NotificationDecorator implements NotificationComponent {
  protected notification: NotificationComponent;

  constructor(notification: NotificationComponent) {
    this.notification = notification;
  }

  send(message: string): string {
    return this.notification.send(message);
  }

  getCost(): number {
    return this.notification.getCost();
  }
}

// Concrete decorators for different notification methods
class EmailDecorator extends NotificationDecorator {
  send(message: string): string {
    return this.notification.send(message) + this.addEmail(message);
  }

  getCost(): number {
    return this.notification.getCost() + 2;
  }

  private addEmail(message: string): string {
    return ` + Email: Sending "${message}" to user@example.com`;
  }
}

class SMSDecorator extends NotificationDecorator {
  send(message: string): string {
    return this.notification.send(message) + this.addSMS(message);
  }

  getCost(): number {
    return this.notification.getCost() + 5;
  }

  private addSMS(message: string): string {
    return ` + SMS: Sending "${message}" to +1234567890`;
  }
}

class SlackDecorator extends NotificationDecorator {
  send(message: string): string {
    return this.notification.send(message) + this.addSlack(message);
  }

  getCost(): number {
    return this.notification.getCost() + 3;
  }

  private addSlack(message: string): string {
    return ` + Slack: Posting "${message}" to #general channel`;
  }
}

class PushDecorator extends NotificationDecorator {
  send(message: string): string {
    return this.notification.send(message) + this.addPush(message);
  }

  getCost(): number {
    return this.notification.getCost() + 4;
  }

  private addPush(message: string): string {
    return ` + Push: Mobile notification "${message}"`;
  }
}

// Usage examples
console.log("=== Decorator Pattern Examples ===\n");

// Example 1: Basic notification only
const basicNotification = new BasicNotification();
console.log("Basic only:");
console.log(basicNotification.send("System maintenance scheduled"));
console.log(`Cost: ${basicNotification.getCost()}\n`);

// Example 2: Basic + Email
const emailNotification = new EmailDecorator(basicNotification);
console.log("Basic + Email:");
console.log(emailNotification.send("System maintenance scheduled"));
console.log(`Cost: ${emailNotification.getCost()}\n`);

// Example 3: Basic + Email + SMS
const emailSmsNotification = new SMSDecorator(emailNotification);
console.log("Basic + Email + SMS:");
console.log(emailSmsNotification.send("System maintenance scheduled"));
console.log(`Cost: ${emailSmsNotification.getCost()}\n`);

// Example 4: All notification methods
const allNotifications = new PushDecorator(
  new SlackDecorator(
    new SMSDecorator(
      new EmailDecorator(basicNotification)
    )
  )
);
console.log("All notifications:");
console.log(allNotifications.send("Critical system alert!"));
console.log(`Cost: ${allNotifications.getCost()}\n`);

// Example 5: Different combination - Basic + Slack + Push
const slackPushNotification = new PushDecorator(
  new SlackDecorator(basicNotification)
);
console.log("Basic + Slack + Push:");
console.log(slackPushNotification.send("New feature released"));
console.log(`Cost: ${slackPushNotification.getCost()}`);

// Real-world usage in a notification service
class NotificationsService {
  static createNotification(channels: string[]): NotificationComponent {
    let notification: NotificationComponent = new BasicNotification();
    for (const channel of channels) {
      switch (channel.toLowerCase()) {
        case 'email':
          notification = new EmailDecorator(notification);
          break;
        case 'sms':
          notification = new SMSDecorator(notification);
          break;
        case 'slack':
          notification = new SlackDecorator(notification);
          break;
        case 'push':
          notification = new PushDecorator(notification);
          break;
      }
    }

    return notification;
  }
}

console.log("\n=== NotificationsService Example ===");
const userPreferences = ['email', 'push'];
const userNotification = NotificationsService.createNotification(userPreferences);
console.log(userNotification.send("Welcome to our platform!"));
console.log(`Total cost: ${userNotification.getCost()}`);