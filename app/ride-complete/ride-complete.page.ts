import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { NavController } from '@ionic/angular';
import { NotificationService } from '../services/notification.service';
import { CommonModule, DatePipe } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { RideCompleteData } from '../models/ride.models';

@Component({
  selector: 'app-ride-complete',
  templateUrl: './ride-complete.page.html',
  styleUrls: ['./ride-complete.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, DatePipe]
})
export class RideCompletePage implements OnInit {
  rideCompleteData: RideCompleteData = {
    driver: {
      name: 'Ahmed Benali',
      rating: 4.9,
      photo: 'https://via.placeholder.com/80x80/FFC700/000000?text=AB',
      vehicle: {
        brand: 'Yamaha',
        model: 'NMAX',
        plate: 'AB-123-CD'
      }
    },
    bookingData: {
      pickup: { address: 'Adresse de départ' },
      destination: { address: 'Adresse de destination' },
      rideType: 'standard',
      estimatedPrice: 12.50,
      distance: '5.2'
    },
    actualStartTime: new Date(Date.now() - 480000).toISOString(), // 8 minutes ago
    completedTime: new Date().toISOString(),
    finalPrice: 12.50,
    actualDuration: 480, // 8 minutes in seconds
    status: 'completed'
  };

  constructor(
    private router: Router,
    private navCtrl: NavController,
    private notificationService: NotificationService
  ) {
    // Get ride data from navigation state
    const navigation = this.router.getCurrentNavigation();
    if (navigation?.extras.state?.['rideCompleteData']) {
      this.rideCompleteData = navigation.extras.state['rideCompleteData'];
    }
  }

  ngOnInit() {
    // Auto-save to ride history
    this.saveToHistory();
  }

  private async saveToHistory(): Promise<void> {
    try {
      // Simulate saving to ride history API
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // In a real app, this would save the ride data to the user's history
      
    } catch (error) {
      console.error('Error saving ride to history:', error);
    }
  }

  formatDuration(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  getRideTypeLabel(): string {
    return this.rideCompleteData.bookingData.rideType === 'premium' ? 'Premium' : 'Standard';
  }

  getBasePrice(): number {
    // Calculate base price (could include time/distance factors)
    return Math.round((this.rideCompleteData.finalPrice * 0.9) * 100) / 100;
  }

  getSurcharges(): number {
    // Calculate any surcharges (peak hours, etc.)
    const surcharge = this.rideCompleteData.finalPrice - this.getBasePrice() - this.getDiscounts();
    return Math.max(0, Math.round(surcharge * 100) / 100);
  }

  getDiscounts(): number {
    // Calculate any discounts applied
    return 0; // No discounts in this example
  }

  // Action methods
  rateDriver(): void {
    const ratingData = {
      rideId: `ride_${Date.now()}`,
      driver: this.rideCompleteData.driver,
      rideData: this.rideCompleteData
    };

    // Navigate to payment page first, then rating
    this.router.navigate(['/payment'], {
      state: { ratingData }
    });
  }

  async downloadReceipt(): Promise<void> {
    try {
      this.notificationService.show('Génération du reçu...');
      
      // Simulate receipt generation
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      this.notificationService.success('Reçu téléchargé avec succès');
      
      // In a real app, this would generate and download a PDF receipt
      
    } catch (error) {
      this.notificationService.error('Erreur lors du téléchargement');
    }
  }

  bookNewRide(): void {
    this.navCtrl.navigateForward('/ride-booking');
    this.notificationService.show('Nouvelle réservation');
  }

  leaveFeedback(): void {
    const feedbackData = {
      rideId: `ride_${Date.now()}`,
      rideData: this.rideCompleteData
    };

    // In a real app, this would open a feedback form
    this.notificationService.show('Ouverture du formulaire de feedback');
    
    // Could navigate to feedback page:
    // this.router.navigate(['/feedback'], { state: { feedbackData } });
  }
}