// Observer interface - what all observers must implement
interface StockObserver {
  update(stock: Stock): void;
  getId(): string;
}

// Subject interface - what all subjects must implement
interface StockSubject {
  attach(observer: StockObserver): void;
  detach(observer: StockObserver): void;
  notify(): void;
}

// Stock data structure
interface StockData {
  symbol: string;
  price: number;
  previousPrice: number;
  volume: number;
  timestamp: Date;
  change: number;
  changePercent: number;
}

// Concrete Subject - Stock
class Stock implements StockSubject {
  private observers: StockObserver[] = [];
  private data: StockData;

  constructor(symbol: string, initialPrice: number) {
    this.data = {
      symbol,
      price: initialPrice,
      previousPrice: initialPrice,
      volume: 0,
      timestamp: new Date(),
      change: 0,
      changePercent: 0,
    };
  }

  attach(observer: StockObserver): void {
    const exists = this.observers.find(
      (obs) => obs.getId() === observer.getId()
    );
    if (exists) {
      console.log(
        `Observer ${observer.getId()} is already attached to ${
          this.data.symbol
        }`
      );
      return;
    }

    this.observers.push(observer);
    console.log(
      `✅ Observer ${observer.getId()} attached to ${this.data.symbol}`
    );
  }

  detach(observer: StockObserver): void {
    const index = this.observers.findIndex(
      (obs) => obs.getId() === observer.getId()
    );
    if (index === -1) {
      console.log(
        `Observer ${observer.getId()} not found for ${this.data.symbol}`
      );
      return;
    }

    this.observers.splice(index, 1);
    console.log(
      `❌ Observer ${observer.getId()} detached from ${this.data.symbol}`
    );
  }

  notify(): void {
    console.log(
      `📢 Notifying ${this.observers.length} observers about ${this.data.symbol} price change`
    );
    for (const observer of this.observers) {
      try {
        observer.update(this);
      } catch (error) {
        console.error(`Error notifying observer ${observer.getId()}: ${error}`);
      }
    }
  }

  // Business methods
  updatePrice(newPrice: number, volume: number = 0): void {
    this.data.previousPrice = this.data.price;
    this.data.price = newPrice;
    this.data.volume += volume;
    this.data.timestamp = new Date();
    this.data.change = newPrice - this.data.previousPrice;
    this.data.changePercent =
      (this.data.change / this.data.previousPrice) * 100;

    console.log(
      `\n📈 ${this.data.symbol} price updated: $${
        this.data.previousPrice
      } → $${newPrice} (${
        this.data.changePercent >= 0 ? "+" : ""
      }${this.data.changePercent.toFixed(2)}%)`
    );

    this.notify();
  }

  getSymbol(): string {
    return this.data.symbol;
  }

  getPrice(): number {
    return this.data.price;
  }

  getData(): StockData {
    return { ...this.data }; // Return copy to prevent mutation
  }

  getObserverCount(): number {
    return this.observers.length;
  }
}

// Concrete Observer 1 - Portfolio Tracker
class PortfolioTracker implements StockObserver {
  private id: string;
  private holdings: Map<string, { shares: number; averageCost: number }> =
    new Map();
  private totalValue: number = 0;

  constructor(userId: string) {
    this.id = `portfolio_${userId}`;
  }

  addHolding(symbol: string, shares: number, averageCost: number): void {
    this.holdings.set(symbol, { shares, averageCost });
    console.log(
      `📊 Added ${shares} shares of ${symbol} at $${averageCost} to portfolio ${this.id}`
    );
  }

  update(stock: Stock): void {
    const holding = this.holdings.get(stock.getSymbol());
    if (!holding) return;

    const stockData = stock.getData();
    const currentValue = holding.shares * stockData.price;
    const costBasis = holding.shares * holding.averageCost;
    const gain = currentValue - costBasis;
    const gainPercent = (gain / costBasis) * 100;

    console.log(`💼 Portfolio Update - ${stockData.symbol}:`);
    console.log(`   Shares: ${holding.shares}`);
    console.log(`   Current Value: $${currentValue.toFixed(2)}`);
    console.log(
      `   Gain/Loss: $${gain.toFixed(2)} (${
        gainPercent >= 0 ? "+" : ""
      }${gainPercent.toFixed(2)}%)`
    );
  }

  getId(): string {
    return this.id;
  }

  getHoldings(): Map<string, { shares: number; averageCost: number }> {
    return new Map(this.holdings);
  }
}

// Concrete Observer 2 - Price Alert System
class PriceAlertSystem implements StockObserver {
  private id: string;
  private alerts: Map<
    string,
    { targetPrice: number; condition: "above" | "below"; triggered: boolean }
  > = new Map();

  constructor() {
    this.id = "price_alert_system";
  }

  setAlert(
    symbol: string,
    targetPrice: number,
    condition: "above" | "below"
  ): void {
    this.alerts.set(symbol, { targetPrice, condition, triggered: false });
    console.log(
      `🚨 Alert set for ${symbol}: Notify when price goes ${condition} $${targetPrice}`
    );
  }

  update(stock: Stock): void {
    const alert = this.alerts.get(stock.getSymbol());
    if (!alert || alert.triggered) return;

    const stockData = stock.getData();
    let shouldTrigger = false;

    if (alert.condition === "above" && stockData.price > alert.targetPrice) {
      shouldTrigger = true;
    } else if (
      alert.condition === "below" &&
      stockData.price < alert.targetPrice
    ) {
      shouldTrigger = true;
    }

    if (shouldTrigger) {
      alert.triggered = true;
      console.log(
        `🔔 ALERT TRIGGERED! ${stockData.symbol} is now $${stockData.price} (${alert.condition} $${alert.targetPrice})`
      );
      this.sendAlert(stockData, alert);
    }
  }

  private sendAlert(stockData: StockData, alert: any): void {
    // Simulate sending alert (email, push notification, etc.)
    console.log(`   📧 Sending email alert...`);
    console.log(`   📱 Sending push notification...`);
  }

  getId(): string {
    return this.id;
  }

  getActiveAlerts(): Map<
    string,
    { targetPrice: number; condition: "above" | "below"; triggered: boolean }
  > {
    return new Map(this.alerts);
  }
}

// Concrete Observer 3 - Trading Bot
class TradingBot implements StockObserver {
  private id: string;
  private strategy: TradingStrategy;
  private balance: number;
  private positions: Map<string, number> = new Map(); // symbol -> shares

  constructor(
    botId: string,
    strategy: TradingStrategy,
    initialBalance: number
  ) {
    this.id = `trading_bot_${botId}`;
    this.strategy = strategy;
    this.balance = initialBalance;
  }

  update(stock: Stock): void {
    const stockData = stock.getData();
    const decision = this.strategy.analyze(stockData);

    console.log(`🤖 Trading Bot ${this.id} analyzing ${stockData.symbol}:`);
    console.log(
      `   Strategy decision: ${decision.action} ${decision.quantity} shares (Confidence: ${decision.confidence}%)`
    );

    if (decision.confidence > 70) {
      // Only execute if confidence is high
      this.executeDecision(stockData, decision);
    }
  }

  private executeDecision(
    stockData: StockData,
    decision: TradingDecision
  ): void {
    const cost = decision.quantity * stockData.price;
    const currentPosition = this.positions.get(stockData.symbol) || 0;

    switch (decision.action) {
      case "BUY":
        if (this.balance >= cost) {
          this.balance -= cost;
          this.positions.set(
            stockData.symbol,
            currentPosition + decision.quantity
          );
          console.log(
            `   ✅ Executed BUY: ${decision.quantity} shares at $${stockData.price}`
          );
          console.log(`   💰 Remaining balance: $${this.balance.toFixed(2)}`);
        } else {
          console.log(`   ❌ Insufficient funds for BUY order`);
        }
        break;

      case "SELL":
        if (currentPosition >= decision.quantity) {
          this.balance += cost;
          this.positions.set(
            stockData.symbol,
            currentPosition - decision.quantity
          );
          console.log(
            `   ✅ Executed SELL: ${decision.quantity} shares at $${stockData.price}`
          );
          console.log(`   💰 New balance: $${this.balance.toFixed(2)}`);
        } else {
          console.log(`   ❌ Insufficient shares for SELL order`);
        }
        break;

      case "HOLD":
        console.log(`   ⏸️ Holding position`);
        break;
    }
  }

  getId(): string {
    return this.id;
  }

  getBalance(): number {
    return this.balance;
  }

  getPositions(): Map<string, number> {
    return new Map(this.positions);
  }
}

// Trading Strategy interface and implementations
interface TradingStrategy {
  analyze(stockData: StockData): TradingDecision;
}

interface TradingDecision {
  action: "BUY" | "SELL" | "HOLD";
  quantity: number;
  confidence: number; // 0-100%
}

class MomentumStrategy implements TradingStrategy {
  analyze(stockData: StockData): TradingDecision {
    const changePercent = stockData.changePercent;

    if (changePercent > 2) {
      return {
        action: "BUY",
        quantity: 10,
        confidence: Math.min(95, 70 + changePercent * 5),
      };
    } else if (changePercent < -2) {
      return {
        action: "SELL",
        quantity: 5,
        confidence: Math.min(95, 70 + Math.abs(changePercent) * 5),
      };
    } else {
      return { action: "HOLD", quantity: 0, confidence: 50 };
    }
  }
}

class ValueStrategy implements TradingStrategy {
  private targetPrices: Map<string, number> = new Map([
    ["AAPL", 150],
    ["GOOGL", 2500],
    ["TSLA", 800],
  ]);

  analyze(stockData: StockData): TradingDecision {
    const targetPrice = this.targetPrices.get(stockData.symbol);
    if (!targetPrice) {
      return { action: "HOLD", quantity: 0, confidence: 30 };
    }

    const discountPercent =
      ((targetPrice - stockData.price) / targetPrice) * 100;

    if (discountPercent > 10) {
      // Stock is undervalued
      return {
        action: "BUY",
        quantity: 15,
        confidence: Math.min(90, 60 + discountPercent * 2),
      };
    } else if (discountPercent < -10) {
      // Stock is overvalued
      return {
        action: "SELL",
        quantity: 10,
        confidence: Math.min(90, 60 + Math.abs(discountPercent) * 2),
      };
    } else {
      return { action: "HOLD", quantity: 0, confidence: 40 };
    }
  }
}

// Concrete Observer 4 - Market Data Logger
class MarketDataLogger implements StockObserver {
  private id: string;
  private logEntries: Array<{
    timestamp: Date;
    symbol: string;
    price: number;
    change: number;
  }> = [];

  constructor() {
    this.id = "market_data_logger";
  }

  update(stock: Stock): void {
    const stockData = stock.getData();
    this.logEntries.push({
      timestamp: stockData.timestamp,
      symbol: stockData.symbol,
      price: stockData.price,
      change: stockData.change,
    });

    console.log(
      `📝 Logged price change for ${stockData.symbol}: $${
        stockData.price
      } at ${stockData.timestamp.toISOString()}`
    );
  }

  getId(): string {
    return this.id;
  }

  getLogEntries(): Array<{
    timestamp: Date;
    symbol: string;
    price: number;
    change: number;
  }> {
    return [...this.logEntries];
  }

  exportToCsv(): string {
    const header = "Timestamp,Symbol,Price,Change\n";
    const rows = this.logEntries
      .map(
        (entry) =>
          `${entry.timestamp.toISOString()},${entry.symbol},${entry.price},${
            entry.change
          }`
      )
      .join("\n");
    return header + rows;
  }
}

// Stock Market - manages multiple stocks
class StockMarket {
  private stocks: Map<string, Stock> = new Map();
  private globalObservers: StockObserver[] = [];

  addStock(symbol: string, initialPrice: number): Stock {
    const stock = new Stock(symbol, initialPrice);
    this.stocks.set(symbol, stock);

    // Attach global observers to new stock
    this.globalObservers.forEach((observer) => stock.attach(observer));

    console.log(`📈 Added ${symbol} to market at $${initialPrice}`);
    return stock;
  }

  getStock(symbol: string): Stock | undefined {
    return this.stocks.get(symbol);
  }

  addGlobalObserver(observer: StockObserver): void {
    this.globalObservers.push(observer);
    // Attach to all existing stocks
    this.stocks.forEach((stock) => stock.attach(observer));
    console.log(`🌍 Added global observer ${observer.getId()}`);
  }

  removeGlobalObserver(observer: StockObserver): void {
    const index = this.globalObservers.findIndex(
      (obs) => obs.getId() === observer.getId()
    );
    if (index !== -1) {
      this.globalObservers.splice(index, 1);
      // Detach from all stocks
      this.stocks.forEach((stock) => stock.detach(observer));
      console.log(`🌍 Removed global observer ${observer.getId()}`);
    }
  }

  simulateMarketMovement(): void {
    console.log(`\n🎲 Simulating random market movements...`);
    this.stocks.forEach((stock) => {
      // Random price change between -5% and +5%
      const changePercent = (Math.random() - 0.5) * 10;
      const currentPrice = stock.getPrice();
      const newPrice = currentPrice * (1 + changePercent / 100);
      const volume = Math.floor(Math.random() * 10000) + 1000;

      stock.updatePrice(newPrice, volume);
    });
  }

  getMarketSummary(): void {
    console.log(`\n📊 Market Summary:`);
    this.stocks.forEach((stock) => {
      const data = stock.getData();
      console.log(
        `   ${data.symbol}: $${data.price.toFixed(2)} (${
          data.changePercent >= 0 ? "+" : ""
        }${data.changePercent.toFixed(
          2
        )}%) - ${stock.getObserverCount()} observers`
      );
    });
  }
}

// Usage Example
async function demonstrateObserverPattern() {
  console.log("=== Stock Trading Platform - Observer Pattern Demo ===\n");

  // Create stock market
  const market = new StockMarket();

  // Add stocks
  const appleStock = market.addStock("AAPL", 150.0);
  const googleStock = market.addStock("GOOGL", 2500.0);
  const teslaStock = market.addStock("TSLA", 800.0);

  // Create observers
  const portfolio1 = new PortfolioTracker("john_doe");
  const portfolio2 = new PortfolioTracker("jane_smith");
  const alertSystem = new PriceAlertSystem();
  const momentumBot = new TradingBot("momentum", new MomentumStrategy(), 10000);
  const valueBot = new TradingBot("value", new ValueStrategy(), 15000);
  const logger = new MarketDataLogger();

  // Set up portfolios
  portfolio1.addHolding("AAPL", 100, 145.0);
  portfolio1.addHolding("GOOGL", 10, 2400.0);
  portfolio2.addHolding("TSLA", 50, 750.0);

  // Set up price alerts
  alertSystem.setAlert("AAPL", 160, "above");
  alertSystem.setAlert("TSLA", 750, "below");

  // Attach observers to specific stocks
  appleStock.attach(portfolio1);
  appleStock.attach(alertSystem);
  appleStock.attach(momentumBot);

  googleStock.attach(portfolio1);
  googleStock.attach(valueBot);

  teslaStock.attach(portfolio2);
  teslaStock.attach(alertSystem);
  teslaStock.attach(momentumBot);

  // Add global observers
  market.addGlobalObserver(logger);

  // Simulate price changes
  console.log("\n" + "=".repeat(60));
  console.log("Starting price updates...");
  console.log("=".repeat(60));

  // Manual price updates
  appleStock.updatePrice(155.5, 5000);
  await delay(1000);

  googleStock.updatePrice(2450.0, 2000);
  await delay(1000);

  teslaStock.updatePrice(740.0, 8000); // Should trigger alert
  await delay(1000);

  appleStock.updatePrice(162.0, 7500); // Should trigger alert
  await delay(1000);

  // Simulate random market movements
  market.simulateMarketMovement();
  await delay(1000);

  market.simulateMarketMovement();
  await delay(1000);

  // Show market summary
  market.getMarketSummary();

  // Show trading bot results
  console.log(`\n🤖 Trading Bot Performance:`);
  console.log(`Momentum Bot Balance: $${momentumBot.getBalance().toFixed(2)}`);
  console.log(`Value Bot Balance: $${valueBot.getBalance().toFixed(2)}`);

  // Show logged data
  console.log(`\n📝 Total logged entries: ${logger.getLogEntries().length}`);

  // Demonstrate observer removal
  console.log(`\n🔄 Removing momentum bot from AAPL...`);
  appleStock.detach(momentumBot);

  appleStock.updatePrice(165.0, 3000); // Momentum bot won't be notified

  console.log(`\n✅ Observer pattern demonstration complete!`);
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Run the demonstration
demonstrateObserverPattern().catch(console.error);
