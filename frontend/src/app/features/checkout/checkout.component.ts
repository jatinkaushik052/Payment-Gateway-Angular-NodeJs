import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PaymentService, CreateOrderResponse } from '../../core/payment.service';
import { RazorpayOptions, RazorpayPaymentResponse } from '../../types/razorpay';

type PaymentStatus = 'idle' | 'verifying' | 'success' | 'failed';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.scss'
})
export class CheckoutComponent {
  amount = 500;
  isProcessing = signal(false);
  paymentStatus = signal<PaymentStatus>('idle');

  constructor(private paymentService: PaymentService) {}

  payNow(): void {
    this.isProcessing.set(true);

    this.paymentService.createOrder(this.amount).subscribe({
      next: (response) => {
        this.isProcessing.set(false);
        this.openRazorpayCheckout(response);
      },
      error: (err) => {
        this.isProcessing.set(false);
        console.error('Failed to create order', err);
        alert('Something went wrong while starting the payment. Please try again.');
      }
    });
  }

  private openRazorpayCheckout(response: CreateOrderResponse): void {
    const options: RazorpayOptions = {
      key: response.key,
      amount: response.order.amount,
      currency: response.order.currency,
      order_id: response.order.id,
      name: 'Supplyvalid',
      description: 'Test Transaction',
      prefill: {
        name: 'Test User',
        email: 'test@example.com',
        contact: '9999999999'
      },
      theme: {
        color: '#3399cc'
      },
      handler: (paymentResponse: RazorpayPaymentResponse) => {
        this.onPaymentSuccess(paymentResponse);
      },
      modal: {
        ondismiss: () => {
          console.log('Checkout closed by user without completing payment');
        }
      }
    };

    const razorpay = new window.Razorpay(options);
    razorpay.open();
  }

  private onPaymentSuccess(response: RazorpayPaymentResponse): void {
    console.log('Payment successful:', response);
    this.paymentStatus.set('verifying');

    this.paymentService
      .verifyPayment({
        razorpay_order_id: response.razorpay_order_id,
        razorpay_payment_id: response.razorpay_payment_id,
        razorpay_signature: response.razorpay_signature
      })
      .subscribe({
        next: (result) => {
          this.paymentStatus.set(result.success ? 'success' : 'failed');
        },
        error: () => {
          this.paymentStatus.set('failed');
        }
      });
  }
}
