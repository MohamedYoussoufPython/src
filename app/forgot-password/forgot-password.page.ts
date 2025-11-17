import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NavController } from '@ionic/angular';
import { NotificationService } from '../services/notification.service';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.page.html',
  styleUrls: ['./forgot-password.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, IonicModule]
})
export class ForgotPasswordPage implements OnInit {
  forgotPasswordForm: FormGroup;
  loading = false;
  emailSent = false;
  emailAddress = '';

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private navCtrl: NavController,
    private notificationService: NotificationService
  ) {
    this.forgotPasswordForm = this.formBuilder.group({
      email: ['', [Validators.required, this.customEmailValidator]]
    });
  }

  ngOnInit() {}

  // Custom email validator following the same pattern as login/registration
  customEmailValidator(control: any) {
    if (!control.value) {
      return null; // Let required validator handle empty fields
    }

    const email = control.value.trim().toLowerCase();
    
    // Must contain @ symbol
    if (!email.includes('@')) {
      return { customEmail: { message: 'Format d\'email invalide' } };
    }

    // Split by @ to validate parts
    const parts = email.split('@');
    if (parts.length !== 2) {
      return { customEmail: { message: 'Format d\'email invalide' } };
    }

    const [localPart, domain] = parts;
    
    // Local part validation (before @)
    if (localPart.length === 0 || localPart.length > 64) {
      return { customEmail: { message: 'Partie locale invalide' } };
    }

    // Domain validation (after @)
    if (domain.length < 4) {
      return { customEmail: { message: 'Domaine trop court' } };
    }

    // Must have at least one dot in domain
    if (!domain.includes('.')) {
      return { customEmail: { message: 'Domaine invalide' } };
    }

    // Split domain by dots
    const domainParts = domain.split('.');
    
    // Check for consecutive dots
    if (domain.includes('..')) {
      return { customEmail: { message: 'Domaine invalide' } };
    }

    // Validate TLD (last part after final dot)
    const tld = domainParts[domainParts.length - 1];
    if (tld.length < 2) {
      return { customEmail: { message: 'Extension de domaine invalide' } };
    }

    // Basic character validation
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(email)) {
      return { customEmail: { message: 'Format d\'email invalide' } };
    }

    return null; // Valid email
  }

  isFieldInvalid(field: string): boolean {
    const control = this.forgotPasswordForm.get(field);
    return !!(control && control.invalid && control.touched);
  }

  isFieldValid(field: string): boolean {
    const control = this.forgotPasswordForm.get(field);
    return !!(control && control.valid && control.touched);
  }

  getFieldError(field: string): string {
    const control = this.forgotPasswordForm.get(field);
    if (control?.errors) {
      if (control.errors['required']) {
        return 'L\'email est requis';
      }
      if (control.errors['customEmail']) {
        return control.errors['customEmail'].message;
      }
    }
    return '';
  }

  onFieldBlur(field: string): void {
    const control = this.forgotPasswordForm.get(field);
    if (control) {
      control.markAsTouched();
    }
  }

  async onSubmit(): Promise<void> {
    if (this.forgotPasswordForm.valid) {
      this.loading = true;
      this.emailAddress = this.forgotPasswordForm.get('email')?.value;

      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        this.emailSent = true;
        this.notificationService.success('Email de réinitialisation envoyé avec succès');
      } catch (error) {
        this.notificationService.error('Erreur lors de l\'envoi de l\'email');
      } finally {
        this.loading = false;
      }
    }
  }

  goBack(): void {
    this.navCtrl.navigateBack('/login')
      .then(() => {
        console.log('Navigation to login successful');
      })
      .catch((error: any) => {
        console.error('Navigation to login failed:', error);
        setTimeout(() => {
          this.navCtrl.navigateBack('/login');
        }, 100);
      });
  }

  goToLogin(): void {
    this.navCtrl.navigateForward('/login')
      .then(() => {
        console.log('Navigation to login successful');
      })
      .catch((error: any) => {
        console.error('Navigation to login failed:', error);
        setTimeout(() => {
          this.navCtrl.navigateForward('/login');
        }, 100);
      });
  }
}