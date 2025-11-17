import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NavController } from '@ionic/angular';
import { NotificationService } from '../services/notification.service';
import { AuthService } from '../services/auth.service';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { UserProfile, UserStats } from '../models/ride.models';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, IonicModule]
})
export class ProfilePage implements OnInit {
  profileForm: FormGroup;
  editMode = false;
  saving = false;
  
  userProfile: UserProfile = {
    fullName: 'Jean Dupont',
    email: 'jean.dupont@email.com',
    phone: '+33 6 12 34 56 78',
    address: '123 Rue de la République, 75001 Paris',
    profileImage: '' // Placeholder for profile image
  };

  userStats: UserStats = {
    totalRides: 24,
    averageRating: '4.8',
    totalTime: '12h 30m'
  };

  private originalProfile: UserProfile = { ...this.userProfile };

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private navCtrl: NavController,
    private notificationService: NotificationService,
    private authService: AuthService
  ) {
    this.profileForm = this.formBuilder.group({
      fullName: [this.userProfile.fullName, [Validators.required, Validators.minLength(2)]],
      email: [this.userProfile.email, [Validators.required, Validators.email]],
      phone: [this.userProfile.phone, [Validators.required]],
      address: [this.userProfile.address, [Validators.required]]
    });
  }

  ngOnInit() {
    this.loadUserProfile();
    this.loadUserStats();
  }

  async loadUserProfile(): Promise<void> {
    try {
      // Simulate API call to load user profile
      // In a real app, this would be an HTTP request
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Update form with loaded data
      this.profileForm.patchValue(this.userProfile);
      this.originalProfile = { ...this.userProfile };
    } catch (error) {
      this.notificationService.error('Erreur lors du chargement du profil');
    }
  }

  async loadUserStats(): Promise<void> {
    try {
      // Simulate API call to load user statistics
      await new Promise(resolve => setTimeout(resolve, 300));
      
      // Stats are already initialized, but in real app would come from API
    } catch (error) {
      console.error('Erreur lors du chargement des statistiques:', error);
    }
  }

  toggleEditMode(): void {
    this.editMode = !this.editMode;
    
    if (this.editMode) {
      // Reset form to current values when entering edit mode
      this.profileForm.patchValue(this.userProfile);
    } else {
      // Reset to original values when canceling
      this.cancelEdit();
    }
  }

  cancelEdit(): void {
    this.editMode = false;
    this.userProfile = { ...this.originalProfile };
    this.profileForm.patchValue(this.userProfile);
  }

  async saveProfile(): Promise<void> {
    if (this.profileForm.valid) {
      this.saving = true;
      
      try {
        // Get form values
        const formValues = this.profileForm.value;
        
        // Simulate API call to save profile
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Update user profile with new values
        this.userProfile = { ...this.userProfile, ...formValues };
        this.originalProfile = { ...this.userProfile };
        
        this.editMode = false;
        this.notificationService.success('Profil mis à jour avec succès');
        
      } catch (error) {
        this.notificationService.error('Erreur lors de la sauvegarde');
      } finally {
        this.saving = false;
      }
    }
  }

  async changeProfilePicture(): Promise<void> {
    try {
      // Simulate file picker and upload
      // In a real app, this would open a file picker and upload the image
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // For demo purposes, set a placeholder image URL
      this.userProfile.profileImage = 'https://via.placeholder.com/120x120/FFC700/000000?text=JD';
      this.notificationService.success('Photo de profil mise à jour');
      
    } catch (error) {
      this.notificationService.error('Erreur lors du changement de photo');
    }
  }

  viewRideHistory(): void {
    // Navigate to ride booking page
    this.navCtrl.navigateForward('/ride-booking')
      .then(() => {
        console.log('Navigation to ride booking successful');
      })
      .catch((error: any) => {
        console.error('Navigation to ride booking failed:', error);
        setTimeout(() => {
          this.navCtrl.navigateForward('/ride-booking');
        }, 100);
      });
    this.notificationService.success('Redirection vers la réservation de course');
  }

  openSettings(): void {
    // Navigate to ride booking page (as placeholder for settings)
    this.navCtrl.navigateForward('/ride-booking')
      .then(() => {
        console.log('Navigation to ride booking successful');
      })
      .catch((error: any) => {
        console.error('Navigation to ride booking failed:', error);
        setTimeout(() => {
          this.navCtrl.navigateForward('/ride-booking');
        }, 100);
      });
    this.notificationService.success('Redirection vers les paramètres');
  }

  async logout(): Promise<void> {
    try {
      // Show confirmation dialog (in a real app)
      const confirmed = confirm('Êtes-vous sûr de vouloir vous déconnecter ?');
      
      if (confirmed) {
        await this.authService.logout();
        this.navCtrl.navigateRoot('/login')
          .then(() => {
            console.log('Navigation to login successful');
          })
          .catch((error: any) => {
            console.error('Navigation to login failed:', error);
            setTimeout(() => {
              this.navCtrl.navigateRoot('/login');
            }, 100);
          });
        this.notificationService.success('Déconnexion réussie');
      }
    } catch (error) {
      this.notificationService.error('Erreur lors de la déconnexion');
    }
  }

  goBack(): void {
    this.navCtrl.navigateBack('/ride-booking')
      .then(() => {
        console.log('Navigation to ride booking successful');
      })
      .catch((error: any) => {
        console.error('Navigation to ride booking failed:', error);
        setTimeout(() => {
          this.navCtrl.navigateBack('/ride-booking');
        }, 100);
      });
  }
}