import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { IonicModule, NavController } from '@ionic/angular';
import { Subject, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';

// Type-safe field names
type FormFieldName = 'email' | 'password';

// Custom email validator for comprehensive validation
function comprehensiveEmailValidator(control: AbstractControl): ValidationErrors | null {
  if (!control.value) {
    return null; // Let required validator handle empty values
  }

  const email = control.value.trim().toLowerCase();
  
  // Basic format check
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!emailRegex.test(email)) {
    return { email: true };
  }

  // Check for valid domain structure
  const parts = email.split('@');
  if (parts.length !== 2) {
    return { email: true };
  }

  const [localPart, domain] = parts;
  
  // Local part validation
  if (localPart.length < 1 || localPart.length > 64) {
    return { email: true };
  }

  // Domain validation
  if (domain.length < 4 || domain.length > 255) {
    return { email: true };
  }

  // Ensure domain has at least one dot and valid TLD
  const domainParts = domain.split('.');
  if (domainParts.length < 2) {
    return { email: true };
  }

  // Check TLD length (minimum 2 characters)
  const tld = domainParts[domainParts.length - 1];
  if (tld.length < 2) {
    return { email: true };
  }

  // Check for consecutive dots
  if (email.includes('..')) {
    return { email: true };
  }

  return null;
}

@Component({
  selector: 'app-login-page',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, ReactiveFormsModule]
})
export class LoginPagePage implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly notificationService = inject(NotificationService);
  private readonly navCtrl = inject(NavController);
  private readonly destroy$ = new Subject<void>();

  loading = false;
  showPassword = false;

  readonly loginForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, comprehensiveEmailValidator]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    rememberMe: [false]
  });

  // Field names for type safety
  private readonly fieldNames = ['email', 'password'] as const;

  ngOnInit(): void {
    this.setupFormValidation();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  async onLogin(): Promise<void> {
    if (this.loginForm.invalid) {
      this.markFormGroupTouched();
      await this.notificationService.warning('Veuillez corriger les erreurs dans le formulaire');
      return;
    }

    // Prevent double-clicks during loading
    if (this.loading) return;

    this.loading = true;
    
    // Simulate login process
    setTimeout(async () => {
      try {
        await this.notificationService.success('Connexion réussie !');
        // Navigate to ride booking page after successful login
        this.navCtrl.navigateForward('/ride-booking').then(() => {
          console.log('Navigation to ride booking completed successfully');
        }).catch((error) => {
          console.error('Navigation to ride booking failed:', error);
          // Fallback navigation
          setTimeout(() => {
            this.navCtrl.navigateForward('/ride-booking');
          }, 100);
        });
      } catch (error) {
        await this.notificationService.error('Erreur de connexion');
      } finally {
        this.loading = false;
      }
    }, 1500);
  }

  onForgotPassword(): void {
    // Navigate to forgot password page
    this.navCtrl.navigateForward('/forgot-password').then(() => {
      console.log('Navigation to forgot password completed successfully');
    }).catch((error) => {
      console.error('Navigation to forgot password failed:', error);
      // Fallback navigation
      setTimeout(() => {
        this.navCtrl.navigateForward('/forgot-password');
      }, 100);
    });
  }

  navigateToRegistration(event?: Event): void {
    console.log('Navigation to registration triggered');
    
    // Prevent any potential event bubbling or default behavior
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    
    // Immediate navigation with error handling
    this.navCtrl.navigateForward('/registration').then(() => {
      console.log('Navigation to registration completed successfully');
    }).catch((error) => {
      console.error('Navigation to registration failed:', error);
      // Fallback: try again after a short delay
      setTimeout(() => {
        this.navCtrl.navigateForward('/registration');
      }, 100);
    });
  }

  // Utility methods with strict typing
  getFieldError(fieldName: FormFieldName): string {
    const control = this.loginForm.get(fieldName);
    if (!control?.errors || !control.touched) return '';

    const errors = control.errors;
    
    // Detailed and descriptive error messages for better user guidance
    if (fieldName === 'email') {
      if (errors['required']) return 'L\'adresse email est obligatoire pour vous connecter';
      if (errors['email']) {
        const value = control.value?.trim();
        if (!value) return 'Veuillez entrer votre adresse email';
        if (!value.includes('@')) return 'L\'adresse email doit contenir le symbole @';
        
        const parts = value.split('@');
        if (parts.length === 2) {
          const domain = parts[1];
          if (!domain.includes('.')) {
            return 'Le domaine doit contenir un point (ex: gmail.com, yahoo.fr)';
          }
          if (domain.length < 4) {
            return 'Le domaine est trop court (minimum: site.com)';
          }
          const tld = domain.split('.').pop();
          if (tld && tld.length < 2) {
            return 'L\'extension du domaine doit avoir au moins 2 caractères (.com, .fr, .org)';
          }
        }
        
        return 'Format d\'email invalide. Utilisez le format: nom@domaine.com';
      }
    }
    
    if (fieldName === 'password') {
      if (errors['required']) return 'Le mot de passe est obligatoire pour vous connecter';
      if (errors['minlength']) {
        const currentLength = control.value?.length || 0;
        const requiredLength = errors['minlength'].requiredLength;
        return `Le mot de passe doit contenir au moins ${requiredLength} caractères. Vous en avez saisi ${currentLength}`;
      }
    }
    
    return 'Veuillez corriger ce champ pour continuer';
  }

  isFieldInvalid(fieldName: FormFieldName): boolean {
    const control = this.loginForm.get(fieldName);
    return !!(control?.invalid && control.touched);
  }

  isFieldValid(fieldName: FormFieldName): boolean {
    const control = this.loginForm.get(fieldName);
    return !!(control?.valid && control.touched && control.value?.trim());
  }

  // Visual feedback methods for enhanced UX
  getFieldClass(fieldName: FormFieldName): string {
    const control = this.loginForm.get(fieldName);
    if (!control) return '';
    
    const classes: string[] = [];
    
    if (control.touched) {
      if (control.invalid) {
        classes.push('error');
      } else if (control.valid && control.value?.trim()) {
        classes.push('valid');
      }
    }
    
    return classes.join(' ');
  }

  hasFieldFeedback(fieldName: FormFieldName): boolean {
    const control = this.loginForm.get(fieldName);
    return !!(control?.touched && (control.valid || control.invalid));
  }

  // P3 Enhancement: Keyboard navigation and focus management
  onFieldKeyDown(event: KeyboardEvent, fieldName: FormFieldName): void {
    // Enhanced Enter key handling
    if (event.key === 'Enter') {
      event.preventDefault();
      
      if (fieldName === 'email') {
        // Focus password field when pressing Enter on email
        const passwordField = document.getElementById('password') as HTMLInputElement;
        passwordField?.focus();
      } else if (fieldName === 'password') {
        // Submit form when pressing Enter on password (if valid)
        if (this.loginForm.valid) {
          this.onLogin();
        } else {
          // Focus first invalid field
          this.focusFirstInvalidField();
        }
      }
    }
    
    // Clear errors on input start (immediate feedback)
    if (event.key.length === 1 || event.key === 'Backspace') {
      const control = this.loginForm.get(fieldName);
      if (control?.invalid && control.touched) {
        // Brief delay to allow input to register
        setTimeout(() => {
          if (control.valid) {
            control.markAsUntouched();
            control.markAsTouched(); // Retrigger for valid state
          }
        }, 50);
      }
    }
  }

  private focusFirstInvalidField(): void {
    const firstInvalidField = this.fieldNames.find(fieldName => {
      const control = this.loginForm.get(fieldName);
      return control?.invalid;
    });
    
    if (firstInvalidField) {
      const element = document.getElementById(firstInvalidField) as HTMLInputElement;
      element?.focus();
      
      // Announce focus change to screen readers
      this.announceToScreenReader(`${this.getFieldLabel(firstInvalidField)} sélectionné`);
    }
  }

  // P4 Enhancement: Screen reader announcements
  private announceToScreenReader(message: string): void {
    const announcement = document.createElement('div');
    announcement.setAttribute('aria-live', 'polite');
    announcement.setAttribute('aria-atomic', 'true');
    announcement.style.position = 'absolute';
    announcement.style.left = '-10000px';
    announcement.style.width = '1px';
    announcement.style.height = '1px';
    announcement.style.overflow = 'hidden';
    announcement.textContent = message;
    
    document.body.appendChild(announcement);
    
    setTimeout(() => {
      document.body.removeChild(announcement);
    }, 1000);
  }

  // P4 Enhancement: Field validation with announcements
  onFieldBlur(fieldName: FormFieldName): void {
    const control = this.loginForm.get(fieldName);
    if (control) {
      control.markAsTouched();
      
      // Announce validation result to screen readers
      setTimeout(() => {
        if (control.invalid && control.touched) {
          const errorMessage = this.getFieldError(fieldName);
          this.announceToScreenReader(`Erreur de validation: ${errorMessage}`);
        } else if (control.valid && control.value?.trim()) {
          const fieldLabel = this.getFieldLabel(fieldName);
          this.announceToScreenReader(`${fieldLabel} saisi correctement et validé`);
        }
      }, 100);
    }
  }

  private getFieldLabel(fieldName: FormFieldName): string {
    const labels: Record<FormFieldName, string> = {
      email: 'L\'email',
      password: 'Le mot de passe'
    };
    return labels[fieldName];
  }

  private markFormGroupTouched(): void {
    Object.keys(this.loginForm.controls).forEach(key => {
      this.loginForm.get(key)?.markAsTouched();
    });
  }

  // Setup debounced validation to optimize performance
  private setupFormValidation(): void {
    // Enhanced validation timing (P3 Fix)
    // Progressive validation: quick for first characters, longer for complex validation
    
    // Email validation with progressive timing
    this.loginForm.get('email')?.valueChanges
      .pipe(
        debounceTime(200), // Shorter delay for email
        distinctUntilChanged(),
        takeUntil(this.destroy$)
      )
      .subscribe((value: string) => {
        const control = this.loginForm.get('email');
        if (control && value && value.length > 0) {
          // Progressive validation: only mark touched when user has typed a reasonable amount
          // or when they've included @ symbol (indicating they're trying to complete the email)
          if (value.includes('@') && value.length >= 5) {
            // More comprehensive validation for emails with @
            control.markAsTouched();
          } else if (value.length >= 8) {
            // Mark touched for longer inputs without @ to give feedback
            control.markAsTouched();
          }
        }
      });

    // Password validation with length-based timing
    this.loginForm.get('password')?.valueChanges
      .pipe(
        debounceTime(150), // Faster feedback for password
        distinctUntilChanged(),
        takeUntil(this.destroy$)
      )
      .subscribe((value: string) => {
        const control = this.loginForm.get('password');
        if (control && value && value.length > 0) {
          // Only mark as touched when user reaches minimum length or stops typing
          // This prevents showing error while actively typing
          if (value.length >= 6) {
            control.markAsTouched();
          }
        }
      });
  }
}
