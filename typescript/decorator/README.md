A notification system where you can add different delivery methods to a base notification:This example demonstrates the Decorator pattern in a real-world notification system scenario. Here's why this pattern is useful:

**Key Benefits:**

1. **Flexible Composition**: You can combine different notification methods at runtime without creating a separate class for each combination
2. **Open/Closed Principle**: Easy to add new notification channels without modifying existing code
3. **Single Responsibility**: Each decorator handles one specific notification method
4. **Cost Calculation**: Each decorator can add its own cost, making it easy to calculate total delivery costs

**Real-World Applications:**

- **E-commerce platforms**: Order confirmations via email, SMS, and push notifications
- **Banking systems**: Transaction alerts through multiple channels
- **DevOps tools**: Alert systems that can notify via Slack, email, PagerDuty, etc.
- **Social media**: Post notifications across different platforms

**How it works:**

1. Start with a base notification
2. Wrap it with decorators for each delivery method you want
3. Each decorator adds its functionality while preserving the original behavior
4. The final object can handle multiple notification channels seamlessly

This approach is much cleaner than creating separate classes for every possible combination (EmailSMS, EmailSlack, EmailSMSSlack, etc.), which would lead to a combinatorial explosion of classes.