// Target interface - what our application expects
interface PaymentProcessor {
  processPayment(amount: number, currency: string, cardToken: string): PaymentResult;
  refundPayment(transactionId: string, amount?: number): RefundResult;
  getTransactionStatus(transactionId: string): TransactionStatus;
}

// Common types used by our application
interface PaymentResult {
  success: boolean;
  transactionId: string;
  message: string;
  fees: number;
}

interface RefundResult {
  success: boolean;
  refundId: string;
  message: string;
  refundedAmount: number;
}

const TransactionStatus = {
  PENDING: "PENDING",
  COMPLETED: "COMPLETED",
  FAILED: "FAILED",
  REFUNDED: "REFUNDED"
} as const;
type TransactionStatus = typeof TransactionStatus[keyof typeof TransactionStatus];

// Adaptee 1 - Stripe API (existing third-party service)
class StripeAPI {
  private apiKey: string;
  
  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }
  
  charge(amountCents: number, source: string, currency: string): StripeChargeResponse {
    // Simulating Stripe API call
    console.log(`Stripe API: Charging ${amountCents} cents with source ${source}`);
    return {
      id: `ch_stripe_${Math.random().toString(36).substr(2, 9)}`,
      amount: amountCents,
      currency: currency.toLowerCase(),
      status: "succeeded",
      application_fee_amount: Math.round(amountCents * 0.029) + 30, // 2.9% + 30¢
      created: Date.now()
    };
  }
  
  refund(chargeId: string, amountCents?: number): StripeRefundResponse {
    console.log(`Stripe API: Refunding charge ${chargeId}`);
    return {
      id: `re_stripe_${Math.random().toString(36).substr(2, 9)}`,
      charge: chargeId,
      amount: amountCents || 0,
      status: "succeeded",
      created: Date.now()
    };
  }
  
  retrieve(chargeId: string): StripeChargeResponse {
    console.log(`Stripe API: Retrieving charge ${chargeId}`);
    return {
      id: chargeId,
      amount: 2000,
      currency: "usd",
      status: "succeeded",
      application_fee_amount: 88,
      created: Date.now()
    };
  }
}

interface StripeChargeResponse {
  id: string;
  amount: number;
  currency: string;
  status: string;
  application_fee_amount: number;
  created: number;
}

interface StripeRefundResponse {
  id: string;
  charge: string;
  amount: number;
  status: string;
  created: number;
}

// Adaptee 2 - PayPal API (different structure)
class PayPalAPI {
  private clientId: string;
  private clientSecret: string;
  
  constructor(clientId: string, clientSecret: string) {
    this.clientId = clientId;
    this.clientSecret = clientSecret;
  }
  
  executePayment(payment_data: PayPalPaymentData): PayPalPaymentResponse {
    console.log(`PayPal API: Executing payment for ${payment_data.amount.total} ${payment_data.amount.currency}`);
    return {
      id: `PAY-${Math.random().toString(36).substr(2, 16).toUpperCase()}`,
      state: "approved",
      transactions: [{
        amount: payment_data.amount,
        related_resources: [{
          sale: {
            id: `SALE-${Math.random().toString(36).substr(2, 16).toUpperCase()}`,
            state: "completed",
            amount: payment_data.amount,
            transaction_fee: {
              value: (parseFloat(payment_data.amount.total) * 0.035).toFixed(2), // 3.5%
              currency: payment_data.amount.currency
            }
          }
        }]
      }],
      create_time: new Date().toISOString()
    };
  }
  
  refundSale(saleId: string, refund_amount?: PayPalAmount): PayPalRefundResponse {
    console.log(`PayPal API: Refunding sale ${saleId}`);
    return {
      id: `REFUND-${Math.random().toString(36).substr(2, 16).toUpperCase()}`,
      state: "completed",
      amount: refund_amount || { total: "20.00", currency: "USD" },
      sale_id: saleId,
      create_time: new Date().toISOString()
    };
  }
  
  lookupTransaction(paymentId: string): PayPalPaymentResponse {
    console.log(`PayPal API: Looking up payment ${paymentId}`);
    return {
      id: paymentId,
      state: "approved",
      transactions: [{
        amount: { total: "20.00", currency: "USD" },
        related_resources: [{
          sale: {
            id: "SALE-12345",
            state: "completed",
            amount: { total: "20.00", currency: "USD" },
            transaction_fee: { value: "0.70", currency: "USD" }
          }
        }]
      }],
      create_time: new Date().toISOString()
    };
  }
}

interface PayPalAmount {
  total: string;
  currency: string;
}

interface PayPalPaymentData {
  amount: PayPalAmount;
  description: string;
}

interface PayPalPaymentResponse {
  id: string;
  state: string;
  transactions: Array<{
    amount: PayPalAmount;
    related_resources: Array<{
      sale: {
        id: string;
        state: string;
        amount: PayPalAmount;
        transaction_fee: {
          value: string;
          currency: string;
        };
      };
    }>;
  }>;
  create_time: string;
}

interface PayPalRefundResponse {
  id: string;
  state: string;
  amount: PayPalAmount;
  sale_id: string;
  create_time: string;
}

// Adaptee 3 - Square API (yet another different structure)
class SquareAPI {
  private accessToken: string;
  
  constructor(accessToken: string) {
    this.accessToken = accessToken;
  }
  
  chargeCard(request: SquareChargeRequest): SquarePaymentResponse {
    console.log(`Square API: Charging ${request.amount_money.amount} ${request.amount_money.currency}`);
    return {
      payment: {
        id: `sq_payment_${Math.random().toString(36).substr(2, 12)}`,
        status: "COMPLETED",
        amount_money: request.amount_money,
        processing_fee: [{
          amount_money: {
            amount: Math.round(request.amount_money.amount * 0.026) + 10, // 2.6% + 10¢
            currency: request.amount_money.currency
          },
          type: "PROCESSING_FEE"
        }],
        created_at: new Date().toISOString()
      }
    };
  }
  
  refundPayment(paymentId: string, refundRequest: SquareRefundRequest): SquareRefundResponse {
    console.log(`Square API: Refunding payment ${paymentId}`);
    return {
      refund: {
        id: `sq_refund_${Math.random().toString(36).substr(2, 12)}`,
        status: "COMPLETED",
        amount_money: refundRequest.amount_money,
        payment_id: paymentId,
        created_at: new Date().toISOString()
      }
    };
  }
  
  getPayment(paymentId: string): SquarePaymentResponse {
    console.log(`Square API: Getting payment ${paymentId}`);
    return {
      payment: {
        id: paymentId,
        status: "COMPLETED",
        amount_money: { amount: 2000, currency: "USD" },
        processing_fee: [{ 
          amount_money: { amount: 62, currency: "USD" }, 
          type: "PROCESSING_FEE" 
        }],
        created_at: new Date().toISOString()
      }
    };
  }
}

interface SquareChargeRequest {
  source_id: string;
  amount_money: {
    amount: number;
    currency: string;
  };
}

interface SquareRefundRequest {
  amount_money: {
    amount: number;
    currency: string;
  };
  reason: string;
}

interface SquarePaymentResponse {
  payment: {
    id: string;
    status: string;
    amount_money: {
      amount: number;
      currency: string;
    };
    processing_fee: Array<{
      amount_money: {
        amount: number;
        currency: string;
      };
      type: string;
    }>;
    created_at: string;
  };
}

interface SquareRefundResponse {
  refund: {
    id: string;
    status: string;
    amount_money: {
      amount: number;
      currency: string;
    };
    payment_id: string;
    created_at: string;
  };
}

// Adapter 1 - Stripe Adapter
class StripeAdapter implements PaymentProcessor {
  private stripeApi: StripeAPI;

  constructor(stripeApi: StripeAPI) {
    this.stripeApi = stripeApi;
  }
  
  processPayment(amount: number, currency: string, cardToken: string): PaymentResult {
    try {
      // Convert dollars to cents for Stripe
      const amountCents = Math.round(amount * 100);
      const response = this.stripeApi.charge(amountCents, cardToken, currency);
      
      return {
        success: response.status === "succeeded",
        transactionId: response.id,
        message: response.status === "succeeded" ? "Payment processed successfully" : "Payment failed",
        fees: response.application_fee_amount / 100 // Convert cents back to dollars
      };
    } catch (error) {
      return {
        success: false,
        transactionId: "",
        message: `Stripe error: ${error}`,
        fees: 0
      };
    }
  }
  
  refundPayment(transactionId: string, amount?: number): RefundResult {
    try {
      const amountCents = amount ? Math.round(amount * 100) : undefined;
      const response = this.stripeApi.refund(transactionId, amountCents);
      
      return {
        success: response.status === "succeeded",
        refundId: response.id,
        message: response.status === "succeeded" ? "Refund processed successfully" : "Refund failed",
        refundedAmount: response.amount / 100
      };
    } catch (error) {
      return {
        success: false,
        refundId: "",
        message: `Stripe refund error: ${error}`,
        refundedAmount: 0
      };
    }
  }
  
  getTransactionStatus(transactionId: string): TransactionStatus {
    try {
      const response = this.stripeApi.retrieve(transactionId);
      switch (response.status) {
        case "succeeded": return TransactionStatus.COMPLETED;
        case "pending": return TransactionStatus.PENDING;
        default: return TransactionStatus.FAILED;
      }
    } catch (error) {
      return TransactionStatus.FAILED;
    }
  }
}

// Adapter 2 - PayPal Adapter
class PayPalAdapter implements PaymentProcessor {
  private paypalApi: PayPalAPI;

  constructor(paypalApi: PayPalAPI) {
    this.paypalApi = paypalApi;
  }
  
  processPayment(amount: number, currency: string, cardToken: string): PaymentResult {
    try {
      const paymentData: PayPalPaymentData = {
        amount: {
          total: amount.toFixed(2),
          currency: currency.toUpperCase()
        },
        description: "Payment processed via PayPal adapter"
      };
      
      const response = this.paypalApi.executePayment(paymentData);
      const sale = response.transactions[0].related_resources[0].sale;
      
      return {
        success: response.state === "approved",
        transactionId: response.id,
        message: response.state === "approved" ? "Payment processed successfully" : "Payment failed",
        fees: parseFloat(sale.transaction_fee.value)
      };
    } catch (error) {
      return {
        success: false,
        transactionId: "",
        message: `PayPal error: ${error}`,
        fees: 0
      };
    }
  }
  
  refundPayment(transactionId: string, amount?: number): RefundResult {
    try {
      // In PayPal, we need the sale ID, not the payment ID
      // For this example, we'll simulate finding the sale ID
      const saleId = `SALE-${transactionId.substr(-16)}`;
      
      const refundAmount = amount ? {
        total: amount.toFixed(2),
        currency: "USD"
      } : undefined;
      
      const response = this.paypalApi.refundSale(saleId, refundAmount);
      
      return {
        success: response.state === "completed",
        refundId: response.id,
        message: response.state === "completed" ? "Refund processed successfully" : "Refund failed",
        refundedAmount: parseFloat(response.amount.total)
      };
    } catch (error) {
      return {
        success: false,
        refundId: "",
        message: `PayPal refund error: ${error}`,
        refundedAmount: 0
      };
    }
  }
  
  getTransactionStatus(transactionId: string): TransactionStatus {
    try {
      const response = this.paypalApi.lookupTransaction(transactionId);
      switch (response.state) {
        case "approved": return TransactionStatus.COMPLETED;
        case "created": return TransactionStatus.PENDING;
        default: return TransactionStatus.FAILED;
      }
    } catch (error) {
      return TransactionStatus.FAILED;
    }
  }
}

// Adapter 3 - Square Adapter
class SquareAdapter implements PaymentProcessor {
  private squareApi: SquareAPI;

  constructor(squareApi: SquareAPI) {
    this.squareApi = squareApi;
  }
  
  processPayment(amount: number, currency: string, cardToken: string): PaymentResult {
    try {
      // Square uses cents
      const amountCents = Math.round(amount * 100);
      const request: SquareChargeRequest = {
        source_id: cardToken,
        amount_money: {
          amount: amountCents,
          currency: currency.toUpperCase()
        }
      };
      
      const response = this.squareApi.chargeCard(request);
      const payment = response.payment;
      
      return {
        success: payment.status === "COMPLETED",
        transactionId: payment.id,
        message: payment.status === "COMPLETED" ? "Payment processed successfully" : "Payment failed",
        fees: payment.processing_fee[0].amount_money.amount / 100
      };
    } catch (error) {
      return {
        success: false,
        transactionId: "",
        message: `Square error: ${error}`,
        fees: 0
      };
    }
  }
  
  refundPayment(transactionId: string, amount?: number): RefundResult {
    try {
      const amountCents = amount ? Math.round(amount * 100) : 2000; // Default for example
      const refundRequest: SquareRefundRequest = {
        amount_money: {
          amount: amountCents,
          currency: "USD"
        },
        reason: "Customer refund request"
      };
      
      const response = this.squareApi.refundPayment(transactionId, refundRequest);
      const refund = response.refund;
      
      return {
        success: refund.status === "COMPLETED",
        refundId: refund.id,
        message: refund.status === "COMPLETED" ? "Refund processed successfully" : "Refund failed",
        refundedAmount: refund.amount_money.amount / 100
      };
    } catch (error) {
      return {
        success: false,
        refundId: "",
        message: `Square refund error: ${error}`,
        refundedAmount: 0
      };
    }
  }
  
  getTransactionStatus(transactionId: string): TransactionStatus {
    try {
      const response = this.squareApi.getPayment(transactionId);
      switch (response.payment.status) {
        case "COMPLETED": return TransactionStatus.COMPLETED;
        case "PENDING": return TransactionStatus.PENDING;
        default: return TransactionStatus.FAILED;
      }
    } catch (error) {
      return TransactionStatus.FAILED;
    }
  }
}

// Client - Payment Service that uses the adapters
class PaymentService {
  private processors = new Map<string, PaymentProcessor>();
  
  registerProcessor(name: string, processor: PaymentProcessor): void {
    this.processors.set(name, processor);
  }
  
  processPayment(processorName: string, amount: number, currency: string, cardToken: string): PaymentResult {
    const processor = this.processors.get(processorName);
    if (!processor) {
      return {
        success: false,
        transactionId: "",
        message: `Unknown payment processor: ${processorName}`,
        fees: 0
      };
    }
    
    console.log(`\n--- Processing $${amount} ${currency} payment via ${processorName} ---`);
    return processor.processPayment(amount, currency, cardToken);
  }
  
  refundPayment(processorName: string, transactionId: string, amount?: number): RefundResult {
    const processor = this.processors.get(processorName);
    if (!processor) {
      return {
        success: false,
        refundId: "",
        message: `Unknown payment processor: ${processorName}`,
        refundedAmount: 0
      };
    }
    
    console.log(`\n--- Refunding transaction ${transactionId} via ${processorName} ---`);
    return processor.refundPayment(transactionId, amount);
  }
  
  getAvailableProcessors(): string[] {
    return Array.from(this.processors.keys());
  }
}

// Usage Example
console.log("=== Payment Gateway Integration with Adapter Pattern ===");

// Initialize third-party APIs
const stripeAPI = new StripeAPI("sk_test_...");
const paypalAPI = new PayPalAPI("client_id", "client_secret");
const squareAPI = new SquareAPI("sandbox_token");

// Create adapters
const stripeAdapter = new StripeAdapter(stripeAPI);
const paypalAdapter = new PayPalAdapter(paypalAPI);
const squareAdapter = new SquareAdapter(squareAPI);

// Set up payment service
const paymentService = new PaymentService();
paymentService.registerProcessor("stripe", stripeAdapter);
paymentService.registerProcessor("paypal", paypalAdapter);
paymentService.registerProcessor("square", squareAdapter);

console.log("Available processors:", paymentService.getAvailableProcessors());

// Process payments using different adapters
const testAmount = 25.99;
const testCurrency = "USD";
const testCardToken = "card_token_123";

// Test each payment processor
const stripeResult = paymentService.processPayment("stripe", testAmount, testCurrency, testCardToken);
console.log("Stripe Result:", stripeResult);

const paypalResult = paymentService.processPayment("paypal", testAmount, testCurrency, testCardToken);
console.log("PayPal Result:", paypalResult);

const squareResult = paymentService.processPayment("square", testAmount, testCurrency, testCardToken);
console.log("Square Result:", squareResult);

// Test refunds
if (stripeResult.success) {
  const refundResult = paymentService.refundPayment("stripe", stripeResult.transactionId, 10.00);
  console.log("Stripe Refund Result:", refundResult);
}

console.log("\n=== Transaction Status Check ===");
const processors = ["stripe", "paypal", "square"];
processors.forEach(processorName => {
  const processor = paymentService['processors'].get(processorName);
  if (processor) {
    const status = processor.getTransactionStatus("test_transaction_123");
    console.log(`${processorName} transaction status:`, status);
  }
});