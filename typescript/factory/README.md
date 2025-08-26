A notification system that creates different types of notifications based on configuration and user preferences:This example demonstrates the Factory pattern in a comprehensive notification system. Here's why this pattern is powerful:

**Key Benefits:**

1. **Encapsulation**: Object creation logic is centralized and hidden from clients
2. **Flexibility**: Easy to add new notification types without changing existing code
3. **Polymorphism**: All notifications implement the same interface
4. **Configuration**: Different factories can apply different creation strategies
5. **Testability**: Easy to mock factories for unit testing

**Real-World Applications:**

- **UI Components**: Creating different types of form inputs, buttons, modals
- **Database Connections**: Creating connections for MySQL, PostgreSQL, MongoDB
- **File Parsers**: Creating parsers for JSON, XML, CSV based on file type
- **Authentication**: Creating different auth strategies (JWT, OAuth, SAML)
- **Cloud Services**: Creating instances for AWS, Azure, GCP based on configuration
- **Game Development**: Creating different types of enemies, weapons, power-ups

**Pattern Variations Shown:**

1. **Simple Factory** (`BasicNotificationFactory`): Creates objects based on type
2. **Priority-based Factory** (`PriorityNotificationFactory`): Applies business rules during creation
3. **Cost-optimized Factory** (`CostOptimizedFactory`): Makes decisions based on cost constraints

**Advanced Features:**

- **Template Method**: Base factory provides common workflow
- **Strategy Integration**: Different creation strategies for different needs
- **Runtime Switching**: Can change factories at runtime
- **Validation**: Each notification type validates its recipients
- **Cost Tracking**: Built-in cost calculation and optimization
- **Performance Metrics**: Delivery time estimates

**Key Factory Components:**

1. **Product Interface** (`Notification`): Common interface for all notifications
2. **Concrete Products** (`EmailNotification`, `SMSNotification`, etc.): Specific implementations
3. **Creator** (`NotificationFactory`): Abstract factory with template method
4. **Concrete Creators**: Different factory strategies
5. **Client** (`NotificationService`): Uses the factory without knowing specifics

**When to Use Factory Pattern:**

- When you need to create objects but don't know the exact types until runtime
- When creation logic is complex and should be centralized
- When you want to provide a library of related objects
- When you need to enforce constraints during object creation
- When object creation requires configuration or business rules

This pattern is especially valuable in systems where you need to create objects dynamically based on configuration, user preferences, or business rules, while keeping the creation logic organized and maintainable.