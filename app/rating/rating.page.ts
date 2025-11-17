import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { NavController } from '@ionic/angular';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { trigger, state, style, transition, animate } from '@angular/animations';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

export interface RatingData {
  rating: number;
  comment: string;
  tags: string[];
  tip: number;
  timestamp: string;
}

@Component({
  selector: 'app-rating',
  templateUrl: './rating.page.html',
  styleUrls: ['./rating.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule],
  animations: [
    trigger('slideIn', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(20px)' }),
        animate('300ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ])
    ])
  ]
})
export class RatingPage implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  // Rating state
  selectedRating = 0;
  hoverRating = 0;
  comment = '';
  selectedTags: string[] = [];
  selectedTip = 0;
  customTipAmount = 0;
  showCustomTip = false;
  
  // Component state
  hasRated = false;
  submitting = false;
  
  // Ride data
  rideData: any = {};
  
  // Tip amounts
  tipAmounts = [1, 2, 3, 5];
  
  // Positive tags
  positiveTags = [
    'Conduite sécurisée',
    'Ponctuel',
    'Sympathique',
    'Véhicule propre',
    'Trajet rapide',
    'Professionnel'
  ];
  
  // Negative tags
  negativeTags = [
    'Retard',
    'Conduite dangereuse',
    'Véhicule sale',
    'Pas aimable',
    'Trajet long',
    'Non professionnel'
  ];
  
  // Rating labels
  ratingLabels = {
    1: 'Très mauvais',
    2: 'Mauvais',
    3: 'Moyen',
    4: 'Bon',
    5: 'Excellent'
  };

  constructor(
    private router: Router,
    private navCtrl: NavController
  ) {}

  ngOnInit() {
    this.loadRideData();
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
            estimatedPrice: 17.40,
            duration: '18 min',
            distance: '5.2 km'
          },
          driver: {
            name: 'Mohamed Ali',
            rating: 4.8,
            totalRides: 234,
            photo: '/assets/default-avatar.jpg',
            vehicle: {
              brand: 'Yamaha',
              model: 'MT-07',
              plate: 'AB-123-CD'
            }
          },
          payment: {
            amount: 17.40,
            method: 'card_1'
          }
        };
      }
    }
  }

  setRating(rating: number) {
    this.selectedRating = rating;
    this.selectedTags = []; // Reset tags when changing rating
    this.hoverRating = 0;
  }

  getRatingLabel(rating: number): string {
    return this.ratingLabels[rating as keyof typeof this.ratingLabels] || '';
  }

  getCommentPlaceholder(): string {
    if (this.selectedRating >= 4) {
      return 'Partagez ce que vous avez apprécié lors de votre trajet...';
    } else {
      return 'Dites-nous ce qui peut être amélioré...';
    }
  }

  toggleTag(tag: string) {
    const index = this.selectedTags.indexOf(tag);
    if (index > -1) {
      this.selectedTags.splice(index, 1);
    } else {
      this.selectedTags.push(tag);
    }
  }

  selectTip(amount: number) {
    this.selectedTip = amount;
    this.showCustomTip = false;
    this.customTipAmount = 0;
  }

  toggleCustomTip() {
    this.showCustomTip = !this.showCustomTip;
    if (this.showCustomTip) {
      this.selectedTip = 0;
    } else {
      this.customTipAmount = 0;
    }
  }

  async submitRating() {
    if (this.selectedRating === 0 || this.submitting) return;

    this.submitting = true;

    try {
      // Prepare rating data
      const finalTip = this.showCustomTip ? this.customTipAmount : this.selectedTip;
      
      const ratingData: RatingData = {
        rating: this.selectedRating,
        comment: this.comment.trim(),
        tags: this.selectedTags,
        tip: finalTip,
        timestamp: new Date().toISOString()
      };

      // Simulate API call
      await this.simulateRatingSubmission(ratingData);

      // Store rating in ride history
      this.saveRatingToHistory(ratingData);

      // Mark as rated
      this.hasRated = true;

      console.log('Rating submitted:', ratingData);

    } catch (error) {
      console.error('Error submitting rating:', error);
      alert('Erreur lors de l\'envoi de l\'évaluation. Veuillez réessayer.');
    } finally {
      this.submitting = false;
    }
  }

  private async simulateRatingSubmission(ratingData: RatingData): Promise<void> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // 95% success rate
        if (Math.random() > 0.05) {
          resolve();
        } else {
          reject(new Error('Rating submission failed'));
        }
      }, 1500);
    });
  }

  private saveRatingToHistory(ratingData: RatingData) {
    try {
      // Get existing ride history
      const historyData = localStorage.getItem('rideHistory');
      let history = historyData ? JSON.parse(historyData) : [];

      // Add current ride with rating
      const completeRideRecord = {
        ...this.rideData,
        rating: ratingData,
        completedAt: new Date().toISOString(),
        id: this.generateRideId()
      };

      history.unshift(completeRideRecord);

      // Keep only last 50 rides
      if (history.length > 50) {
        history = history.slice(0, 50);
      }

      // Save to localStorage
      localStorage.setItem('rideHistory', JSON.stringify(history));

      // Clear current ride data
      localStorage.removeItem('currentRideData');

    } catch (error) {
      console.error('Error saving ride to history:', error);
    }
  }

  private generateRideId(): string {
    return 'ride_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  skipRating() {
    // Save ride without rating
    this.saveRideWithoutRating();
    this.goToHome();
  }

  private saveRideWithoutRating() {
    try {
      const historyData = localStorage.getItem('rideHistory');
      let history = historyData ? JSON.parse(historyData) : [];

      const rideRecord = {
        ...this.rideData,
        rating: null,
        completedAt: new Date().toISOString(),
        id: this.generateRideId()
      };

      history.unshift(rideRecord);

      if (history.length > 50) {
        history = history.slice(0, 50);
      }

      localStorage.setItem('rideHistory', JSON.stringify(history));
      localStorage.removeItem('currentRideData');

    } catch (error) {
      console.error('Error saving ride without rating:', error);
    }
  }

  startNewRide() {
    this.navCtrl.navigateForward('/ride-booking')
      .then(() => {
        console.log('Navigation to ride booking successful');
      })
      .catch((err: any) => {
        console.error('Navigation to ride booking failed:', err);
        setTimeout(() => {
          this.navCtrl.navigateForward('/ride-booking');
        }, 100);
      });
  }

  goToHome() {
    this.navCtrl.navigateForward('/profile')
      .then(() => {
        console.log('Navigation to profile successful');
      })
      .catch((err: any) => {
        console.error('Navigation to profile failed:', err);
        setTimeout(() => {
          this.navCtrl.navigateForward('/profile');
        }, 100);
      });
  }

  // Template helper methods
  getPickupLocation(): string {
    return this.rideData?.bookingData?.pickup || 'Lieu de départ';
  }

  getDestinationLocation(): string {
    return this.rideData?.bookingData?.destination || 'Destination';
  }

  getTripDuration(): string {
    return this.rideData?.bookingData?.duration || '15 min';
  }

  getTripDistance(): string {
    return this.rideData?.bookingData?.distance || '4.2 km';
  }

  getTotalCost(): string {
    return this.rideData?.payment?.amount?.toFixed(2) || '15.50';
  }

  getVehicleInfo(): string {
    const vehicle = this.rideData?.driver?.vehicle;
    if (vehicle) {
      return `${vehicle.brand} ${vehicle.model} - ${vehicle.plate}`;
    }
    return 'Véhicule non spécifié';
  }

  getDriverCurrentRating(): number {
    return Math.floor(this.rideData?.driver?.rating || 4.8);
  }

  // Utility property for template
  Math = Math;
}