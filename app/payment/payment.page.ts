import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { NavController } from '@ionic/angular';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { trigger, state, style, transition, animate } from '@angular/animations';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';

export interface PaymentMethod {
  id: string;
  type: 'card' | 'paypal' | 'apple_pay';
  name: string;
  description: string;
  isDefault?: boolean;
}

export interface PaymentBreakdown {
  basePrice: number;
  surcharges: number;
  taxes: number;
  discount: number;
  total: number;
}

@Component({
  selector: 'app-payment',
  templateUrl: './payment.page.html',
  styleUrls: ['./payment.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule],
  animations: [
    trigger('slideInOut', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(-20px)' }),
        animate('300ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ]),
      transition(':leave', [
        animate('300ms ease-in', style({ opacity: 0, transform: 'translateY(-20px)' }))
      ])
    ])
  ]
})
export class PaymentPage implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  // Payment data
  rideData: any = {};
  selectedMethod: string = 'card_1';
  processing = false;
  showDetails = false;
  
  // Payment breakdown
  basePrice = 12.50;
  surcharges = 2.00;
  taxes = 2.90;
  discount = 0.00;
  totalAmount = 17.40;
  
  // Available payment methods
  paymentMethods: PaymentMethod[] = [
    {
      id: 'card_1',
      type: 'card',
      name: 'Carte Visa',
      description: '•••• •••• •••• 1234',
      isDefault: true
    },
    {
      id: 'card_2',
      type: 'card',
      name: 'Carte Mastercard',
      description: '•••• •••• •••• 5678'
    },
    {
      id: 'paypal',
      type: 'paypal',
      name: 'PayPal',
      description: 'user@example.com'
    },
    {
      id: 'apple_pay',
      type: 'apple_pay',
      name: 'Apple Pay',
      description: 'Touch ID ou Face ID'
    }
  ];

  constructor(
    private router: Router,
    private navCtrl: NavController
  ) {}

  ngOnInit() {
    this.loadRideData();
    this.calculatePaymentBreakdown();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadRideData() {
    // Get ride data from router state or storage
    const navigation = this.router.getCurrentNavigation();
    if (navigation?.extras?.state) {
      this.rideData = navigation.extras.state;
    } else {
      // Fallback to localStorage or default data
      const storedData = localStorage.getItem('currentRideData');
      if (storedData) {
        this.rideData = JSON.parse(storedData);
      } else {
        // Default ride data for demonstration
        this.rideData = {
          bookingData: {
            pickup: 'Place de la République',
            destination: 'Gare du Nord',
            rideType: 'standard',
            estimatedPrice: 17.40
          },
          driver: {
            name: 'Mohamed Ali',
            rating: 4.8,
            vehicle: {
              brand: 'Yamaha',
              model: 'MT-07',
              plate: 'AB-123-CD'
            }
          }
        };
      }
    }
  }

  private calculatePaymentBreakdown() {
    if (this.rideData?.bookingData?.estimatedPrice) {
      this.totalAmount = this.rideData.bookingData.estimatedPrice;
      
      // Calculate breakdown based on total
      this.basePrice = Math.round((this.totalAmount * 0.72) * 100) / 100;
      this.surcharges = Math.round((this.totalAmount * 0.11) * 100) / 100;
      this.taxes = Math.round((this.totalAmount * 0.17) * 100) / 100;
      this.discount = 0;
      
      // Adjust to ensure total matches
      const calculatedTotal = this.basePrice + this.surcharges + this.taxes - this.discount;
      if (Math.abs(calculatedTotal - this.totalAmount) > 0.01) {
        this.basePrice += (this.totalAmount - calculatedTotal);
        this.basePrice = Math.round(this.basePrice * 100) / 100;
      }
    }
  }

  goBack() {
    this.navCtrl.navigateBack('/ride-complete', {
      state: this.rideData
    })
    .then(() => {
      console.log('Navigation to ride complete successful');
    })
    .catch((err: any) => {
      console.error('Navigation to ride complete failed:', err);
      setTimeout(() => {
        this.navCtrl.navigateBack('/ride-complete', {
          state: this.rideData
        });
      }, 100);
    });
  }

  toggleDetails() {
    this.showDetails = !this.showDetails;
  }

  selectPaymentMethod(methodId: string) {
    this.selectedMethod = methodId;
  }

  addNewPaymentMethod() {
    // Navigate to add payment method page or show modal
    console.log('Adding new payment method...');
    // For now, just show an alert
    alert('Fonctionnalité d\'ajout de nouvelle méthode de paiement à venir');
  }

  getRideTypeLabel(): string {
    if (!this.rideData?.bookingData?.rideType) return 'Standard';
    
    const rideTypeLabels: { [key: string]: string } = {
      'standard': 'Standard',
      'comfort': 'Confort',
      'premium': 'Premium',
      'xl': 'XL'
    };
    
    return rideTypeLabels[this.rideData.bookingData.rideType] || 'Standard';
  }

  async processPayment() {
    if (!this.selectedMethod || this.processing) return;

    this.processing = true;

    try {
      // Simulate payment processing
      await this.simulatePaymentProcess();

      // Store payment data
      const paymentData = {
        method: this.selectedMethod,
        amount: this.totalAmount,
        breakdown: {
          basePrice: this.basePrice,
          surcharges: this.surcharges,
          taxes: this.taxes,
          discount: this.discount
        },
        timestamp: new Date().toISOString(),
        transactionId: this.generateTransactionId()
      };

      // Add payment data to ride data
      const completeRideData = {
        ...this.rideData,
        payment: paymentData,
        status: 'paid'
      };

      // Navigate to rating page
      this.navCtrl.navigateForward('/rating', {
        state: completeRideData
      })
      .then(() => {
        console.log('Navigation to rating successful');
      })
      .catch((err) => {
        console.error('Navigation to rating failed:', err);
        setTimeout(() => {
          this.navCtrl.navigateForward('/rating', {
            state: completeRideData
          });
        }, 100);
      });

    } catch (error) {
      console.error('Payment processing error:', error);
      alert('Erreur lors du traitement du paiement. Veuillez réessayer.');
    } finally {
      this.processing = false;
    }
  }

  private async simulatePaymentProcess(): Promise<void> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // 90% success rate
        if (Math.random() > 0.1) {
          resolve();
        } else {
          reject(new Error('Payment failed'));
        }
      }, 2000);
    });
  }

  private generateTransactionId(): string {
    return 'TXN' + Date.now() + Math.random().toString(36).substr(2, 9);
  }

  showTerms(event: Event) {
    event.preventDefault();
    console.log('Showing terms and conditions...');
    // Navigate to terms page or show modal
    alert('Conditions d\'utilisation - À implémenter');
  }

  showPrivacy(event: Event) {
    event.preventDefault();
    console.log('Showing privacy policy...');
    // Navigate to privacy page or show modal
    alert('Politique de confidentialité - À implémenter');
  }

  // Utility methods for template
  Math = Math;
}