import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { NavController } from '@ionic/angular';
import { Subject, interval } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { NotificationService } from '../services/notification.service';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { trigger, transition, style, animate } from '@angular/animations';

interface Driver {
  id: string;
  name: string;
  rating: number;
  photo: string;
  vehicle: {
    brand: string;
    model: string;
    plate: string;
  };
  estimatedArrival: number;
}

interface BookingData {
  pickup: {
    address: string;
    coordinates?: { lat: number; lng: number; };
  };
  destination: {
    address: string;
    coordinates?: { lat: number; lng: number; };
  };
  rideType: 'standard' | 'premium';
  estimatedPrice: number;
  estimatedTime: number;
  distance?: string;
  isScheduled: boolean;
  scheduledTime?: string;
}

type WaitingStatus = 'searching' | 'found' | 'confirmed' | 'arriving';

@Component({
  selector: 'app-driver-waiting',
  templateUrl: './driver-waiting.page.html',
  styleUrls: ['./driver-waiting.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule],
  animations: [
    trigger('slideInUp', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(20px)' }),
        animate('300ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ])
    ])
  ]
})
export class DriverWaitingPage implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  // State management
  currentStatus: WaitingStatus = 'searching';
  driverFound = false;
  cancelling = false;
  elapsedTime = 0;

  // Booking data from previous page
  bookingData: BookingData = {
    pickup: { address: 'Adresse de départ' },
    destination: { address: 'Adresse de destination' },
    rideType: 'standard',
    estimatedPrice: 12.50,
    estimatedTime: 8,
    distance: '5.2',
    isScheduled: false
  };

  // Driver information
  driver: Driver = {
    id: 'driver_001',
    name: 'Ahmed Benali',
    rating: 4.9,
    photo: 'https://via.placeholder.com/60x60/FFC700/000000?text=AB',
    vehicle: {
      brand: 'Yamaha',
      model: 'NMAX',
      plate: 'AB-123-CD'
    },
    estimatedArrival: 3
  };

  // Status messages
  private statusMessages = {
    searching: {
      title: 'Recherche d\'un chauffeur',
      subtitle: 'Nous cherchons le meilleur chauffeur disponible près de vous'
    },
    found: {
      title: 'Chauffeur trouvé !',
      subtitle: 'Votre chauffeur a accepté la course et se dirige vers vous'
    },
    confirmed: {
      title: 'Course confirmée',
      subtitle: 'Le chauffeur a confirmé sa prise en charge'
    },
    arriving: {
      title: 'Chauffeur en route',
      subtitle: 'Votre chauffeur arrive bientôt au point de rendez-vous'
    }
  };

  constructor(
    private router: Router,
    private navCtrl: NavController,
    private notificationService: NotificationService
  ) {
    // Get booking data from navigation state
    const navigation = this.router.getCurrentNavigation();
    if (navigation?.extras.state?.['bookingData']) {
      this.bookingData = navigation.extras.state['bookingData'];
    }
  }

  ngOnInit() {
    this.startTimer();
    this.simulateDriverSearch();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // Timer management
  private startTimer(): void {
    interval(1000)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.elapsedTime++;
      });
  }

  formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  // Status management
  getStatusMessage(): string {
    return this.statusMessages[this.currentStatus].title;
  }

  getStatusSubtitle(): string {
    return this.statusMessages[this.currentStatus].subtitle;
  }

  getRideTypeLabel(type: string): string {
    return type === 'premium' ? 'Premium' : 'Standard';
  }

  // Driver search simulation
  private async simulateDriverSearch(): Promise<void> {
    try {
      // Phase 1: Searching (3-5 seconds)
      await new Promise(resolve => setTimeout(resolve, 4000));
      
      // Phase 2: Driver found
      this.currentStatus = 'found';
      this.driverFound = true;
      this.notificationService.success('Chauffeur trouvé !');
      
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Phase 3: Confirmed
      this.currentStatus = 'confirmed';
      
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Phase 4: Arriving
      this.currentStatus = 'arriving';
      
      // Start countdown for driver arrival
      this.startArrivalCountdown();
      
    } catch (error) {
      this.notificationService.error('Erreur lors de la recherche de chauffeur');
      this.navCtrl.navigateBack('/ride-booking')
        .then(() => {
          console.log('Navigation to ride booking successful');
        })
        .catch((err: any) => {
          console.error('Navigation to ride booking failed:', err);
          setTimeout(() => {
            this.navCtrl.navigateBack('/ride-booking');
          }, 100);
        });

    }
  }

  private startArrivalCountdown(): void {
    interval(60000) // Update every minute
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        if (this.driver.estimatedArrival > 0) {
          this.driver.estimatedArrival--;
        } else {
          // Driver has arrived, navigate to ride start
          this.navigateToRideStart();
        }
      });
  }

  // Add the missing navigateToRideStart method
  private navigateToRideStart(): void {
    const rideData = {
      driver: this.driver,
      bookingData: this.bookingData,
      startTime: new Date().toISOString()
    };

    this.navCtrl.navigateForward('/ride-start', {
      state: { rideData }
    })
    .then(() => {
      console.log('Navigation to ride start successful');
    })
    .catch((err: any) => {
      console.error('Navigation to ride start failed:', err);
      setTimeout(() => {
        this.navCtrl.navigateForward('/ride-start', {
          state: { rideData }
        });
      }, 100);
    });
  }

  // Driver interaction
  callDriver(): void {
    this.notificationService.success(`Appel de ${this.driver.name}...`);
    // In a real app, this would initiate a phone call
  }

  messageDriver(): void {
    this.notificationService.success('Ouverture de la messagerie...');
    // In a real app, this would open a chat interface
  }

  // Cancel ride functionality
  showCancelDialog(): void {
    const confirmed = confirm('Êtes-vous sûr de vouloir annuler cette course ?');
    if (confirmed) {
      this.cancelRide();
    }
  }

  async cancelRide(): Promise<void> {
    this.cancelling = true;

    try {
      // Simulate cancellation API call
      await new Promise(resolve => setTimeout(resolve, 2000));

      this.notificationService.success('Course annulée avec succès');
      this.navCtrl.navigateBack('/ride-booking')
        .then(() => {
          console.log('Navigation to ride booking successful');
        })
        .catch((err: any) => {
          console.error('Navigation to ride booking failed:', err);
          setTimeout(() => {
            this.navCtrl.navigateBack('/ride-booking');
          }, 100);
        });

    } catch (error) {
      this.notificationService.error('Erreur lors de l\'annulation de la course');
      this.navCtrl.navigateBack('/ride-booking')
        .then(() => {
          console.log('Navigation to ride booking successful');
        })
        .catch((err: any) => {
          console.error('Navigation to ride booking failed:', err);
          setTimeout(() => {
            this.navCtrl.navigateBack('/ride-booking');
          }, 100);
        });

    }
  }
}
