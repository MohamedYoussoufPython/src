import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { NavController } from '@ionic/angular';
import { Subject, interval } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { NotificationService } from '../services/notification.service';
import { CommonModule, DatePipe } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { ActiveRideData, LiveUpdate } from '../models/ride.models';

@Component({
  selector: 'app-ride-progress',
  templateUrl: './ride-progress.page.html',
  styleUrls: ['./ride-progress.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, DatePipe]
})
export class RideProgressPage implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  // Ride data
  activeRideData: ActiveRideData = {
    driver: {
      name: 'Ahmed Benali',
      photo: 'https://via.placeholder.com/60x60/FFC700/000000?text=AB',
      vehicle: { plate: 'AB-123-CD' }
    },
    bookingData: {
      destination: { address: 'Destination' },
      rideType: 'standard',
      estimatedPrice: 12.50,
      estimatedTime: 8
    },
    actualStartTime: new Date().toISOString(),
    status: 'in_progress'
  };

  // Progress tracking
  routeProgress = 25;
  currentSpeed = 35;
  remainingTime = 6;
  remainingDistance = 3.8;
  elapsedTime = 0;

  // Position tracking
  currentPosition = { x: 60, y: 160 };

  // Live updates
  liveUpdates: LiveUpdate[] = [
    {
      message: 'Course démarrée avec succès',
      timestamp: new Date(),
      type: 'success'
    }
  ];

  // Expose Math for template
  Math = Math;

  constructor(
    private router: Router,
    private navCtrl: NavController,
    private notificationService: NotificationService
  ) {
    // Get ride data from navigation state
    const navigation = this.router.getCurrentNavigation();
    if (navigation?.extras.state?.['activeRideData']) {
      this.activeRideData = navigation.extras.state['activeRideData'];
    }
  }

  ngOnInit() {
    this.startRideTracking();
    this.startTimer();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private startTimer(): void {
    interval(1000)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.elapsedTime++;
      });
  }

  private startRideTracking(): void {
    // Simulate ride progress
    interval(2000)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.updateRideProgress();
      });

    // Add periodic updates
    setTimeout(() => this.addLiveUpdate('Trafic fluide détecté', 'info'), 10000);
    setTimeout(() => this.addLiveUpdate('Arrivée dans 5 minutes', 'info'), 20000);
  }

  private updateRideProgress(): void {
    if (this.routeProgress < 95) {
      this.routeProgress += Math.random() * 5 + 2;
      this.remainingTime = Math.max(1, this.remainingTime - 0.5);
      this.remainingDistance = Math.max(0.1, this.remainingDistance - 0.2);
      this.currentSpeed = 25 + Math.random() * 20;

      // Update position
      const progress = this.routeProgress / 100;
      this.currentPosition = {
        x: 50 + (progress * 200),
        y: 80 + (progress * 240)
      };
    } else if (this.routeProgress >= 95) {
      // Ride completed
      this.completeRide();
    }
  }

  private addLiveUpdate(message: string, type: 'info' | 'warning' | 'success'): void {
    this.liveUpdates.unshift({
      message,
      timestamp: new Date(),
      type
    });

    // Keep only last 5 updates
    if (this.liveUpdates.length > 5) {
      this.liveUpdates = this.liveUpdates.slice(0, 5);
    }
  }

  getDestinationName(): string {
    const address = this.activeRideData.bookingData.destination?.address || 'Destination';
    return address.split(',')[0];
  }

  getRideTypeLabel(): string {
    return this.activeRideData.bookingData.rideType === 'premium' ? 'Premium' : 'Standard';
  }

  formatDuration(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  // Map controls
  zoomIn(): void {
    this.notificationService.show('Zoom avant');
  }

  zoomOut(): void {
    this.notificationService.show('Zoom arrière');
  }

  callDriver(): void {
    this.notificationService.show(`Appel de ${this.activeRideData.driver.name}...`);
  }

  messageDriver(): void {
    this.notificationService.show('Ouverture de la messagerie...');
  }

  emergencyCall(): void {
    const confirmed = confirm('Appeler les services d\'urgence ?');
    if (confirmed) {
      this.notificationService.show('Appel d\'urgence en cours...');
    }
  }

  // Complete ride
  private completeRide(): void {
    const rideCompleteData = {
      ...this.activeRideData,
      completedTime: new Date().toISOString(),
      finalPrice: this.activeRideData.bookingData.estimatedPrice,
      actualDuration: this.elapsedTime,
      status: 'completed'
    };

    this.navCtrl.navigateForward('/ride-complete', {
      state: { rideCompleteData }
    })
    .then(() => {
      console.log('Navigation to ride complete successful');
    })
    .catch((err: any) => {
      console.error('Navigation to ride complete failed:', err);
      setTimeout(() => {
        this.navCtrl.navigateForward('/ride-complete', {
          state: { rideCompleteData }
        });
      }, 100);
    });
  }
}