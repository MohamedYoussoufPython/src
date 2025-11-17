import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { NavController } from '@ionic/angular';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { NotificationService } from '../services/notification.service';
import { CommonModule, DatePipe } from '@angular/common';
import { IonicModule } from '@ionic/angular';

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

interface RideData {
  driver: Driver;
  bookingData: BookingData;
  startTime: string;
}

@Component({
  selector: 'app-ride-start',
  templateUrl: './ride-start.page.html',
  styleUrls: ['./ride-start.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, DatePipe]
})
export class RideStartPage implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  // State management
  canStartRide = true;
  starting = false;

  // Data from previous page
  rideData: RideData = {
    driver: {
      id: 'driver_001',
      name: 'Ahmed Benali',
      rating: 4.9,
      photo: 'https://via.placeholder.com/80x80/FFC700/000000?text=AB',
      vehicle: {
        brand: 'Yamaha',
        model: 'NMAX',
        plate: 'AB-123-CD'
      },
      estimatedArrival: 0
    },
    bookingData: {
      pickup: { address: 'Adresse de départ' },
      destination: { address: 'Adresse de destination' },
      rideType: 'standard',
      estimatedPrice: 12.50,
      estimatedTime: 8,
      distance: '5.2',
      isScheduled: false
    },
    startTime: new Date().toISOString()
  };

  // Computed properties
  startTime: Date;
  estimatedArrival: Date;

  constructor(
    private router: Router,
    private navCtrl: NavController,
    private notificationService: NotificationService
  ) {
    // Get ride data from navigation state
    const navigation = this.router.getCurrentNavigation();
    if (navigation?.extras.state?.['rideData']) {
      this.rideData = navigation.extras.state['rideData'];
    }

    // Calculate times
    this.startTime = new Date(this.rideData.startTime);
    this.estimatedArrival = new Date(this.startTime.getTime() + (this.rideData.bookingData.estimatedTime * 60000));
  }

  ngOnInit() {
    // Simulate arrival confirmation
    setTimeout(() => {
      this.notificationService.success('Votre chauffeur est arrivé !');
    }, 1000);
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // Helper methods
  getRideTypeLabel(): string {
    return this.rideData.bookingData.rideType === 'premium' ? 'Premium' : 'Standard';
  }

  getRandomRatingCount(): number {
    return Math.floor(Math.random() * 500) + 50;
  }

  // Driver interaction
  callDriver(): void {
    this.notificationService.show(`Appel de ${this.rideData.driver.name}...`);
  }

  messageDriver(): void {
    this.notificationService.show('Ouverture de la messagerie...');
  }

  // Emergency functionality
  emergencyCall(): void {
    const confirmed = confirm('Appeler les services d\'urgence ?');
    if (confirmed) {
      this.notificationService.show('Appel d\'urgence en cours...');
    }
  }

  // Start ride
  async startRide(): Promise<void> {
    if (!this.canStartRide) {
      return;
    }

    this.starting = true;

    try {
      // Simulate ride start API call
      await new Promise(resolve => setTimeout(resolve, 2000));

      const activeRideData = {
        ...this.rideData,
        actualStartTime: new Date().toISOString(),
        status: 'in_progress'
      };

      // Navigate to active ride page
      this.navCtrl.navigateForward('/ride-progress', {
        state: { activeRideData }
      })
      .then(() => {
        console.log('Navigation to ride progress successful');
      })
      .catch((err: any) => {
        console.error('Navigation to ride progress failed:', err);
        setTimeout(() => {
          this.navCtrl.navigateForward('/ride-progress', {
            state: { activeRideData }
          });
        }, 100);
      });

      this.notificationService.success('Course démarrée !');

    } catch (error) {
      this.notificationService.error('Erreur lors du démarrage de la course');
    } finally {
      this.starting = false;
    }
  }

  // Cancel ride
  showCancelDialog(): void {
    const confirmed = confirm('Êtes-vous sûr de vouloir annuler cette course ? Des frais d\'annulation peuvent s\'appliquer.');
    
    if (confirmed) {
      this.cancelRide();
    }
  }

  private async cancelRide(): Promise<void> {
    try {
      // Simulate cancellation API call
      await new Promise(resolve => setTimeout(resolve, 1500));

      this.notificationService.success('Course annulée');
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
      this.notificationService.error('Erreur lors de l\'annulation');
    }
  }
}