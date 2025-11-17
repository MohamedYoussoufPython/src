import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy, ChangeDetectorRef, inject } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators, FormsModule } from '@angular/forms';
import { IonicModule, NavController } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { trigger, transition, style, animate } from '@angular/animations';
import { NotificationService } from '../services/notification.service';
import { AuthService } from '../services/auth.service';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';

// Custom email validator according to project specifications
function customEmailValidator(control: AbstractControl): ValidationErrors | null {
  const email = control.value;
  if (!email) return null;
  
  // Basic format validation with comprehensive checks
  const emailRegex = /^[a-zA-Z0-9][a-zA-Z0-9._-]*[a-zA-Z0-9]@[a-zA-Z0-9][a-zA-Z0-9.-]*\.[a-zA-Z]{2,}$/;
  
  // Check for proper structure
  const parts = email.split('@');
  if (parts.length !== 2) {
    return { customEmail: { message: 'Format d\'email invalide' } };
  }
  
  const [localPart, domainPart] = parts;
  
  // Local part validation (1-64 characters)
  if (localPart.length === 0 || localPart.length > 64) {
    return { customEmail: { message: 'Partie locale de l\'email invalide' } };
  }
  
  // Domain validation (minimum 4 characters, at least one dot)
  if (domainPart.length < 4 || !domainPart.includes('.')) {
    return { customEmail: { message: 'Domaine email invalide' } };
  }
  
  // Check for consecutive dots
  if (email.includes('..')) {
    return { customEmail: { message: 'Points consécutifs non autorisés' } };
  }
  
  // TLD validation (minimum 2 characters after last dot)
  const tld = domainPart.split('.').pop();
  if (!tld || tld.length < 2) {
    return { customEmail: { message: 'Extension de domaine invalide' } };
  }
  
  // Final regex validation
  if (!emailRegex.test(email)) {
    return { customEmail: { message: 'Format d\'email invalide' } };
  }
  
  return null;
}

// Custom validator for password confirmation
function passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password')?.value;
  const confirmPassword = control.get('confirmPassword')?.value;
  
  if (password && confirmPassword && password !== confirmPassword) {
    return { passwordMismatch: true };
  }
  
  return null;
}

// File validation interface
interface FileValidationResult {
  isValid: boolean;
  error?: string;
}

// Registration data interface
interface RegistrationData {
  fullName: string;
  gender: string;
  country: string;
  phone: string;
  email: string;
  password: string;
  profileImage?: string;
  acceptTerms: boolean;
}

@Component({
  selector: 'app-registration',
  templateUrl: './registration.page.html',
  styleUrls: ['./registration.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, ReactiveFormsModule, FormsModule, RouterModule],
  animations: [
    trigger('stepAnimation', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateX(20px)' }),
        animate('300ms ease-out', style({ opacity: 1, transform: 'translateX(0)' }))
      ])
    ])
  ]
})
export class RegistrationPagePage implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly navCtrl = inject(NavController);
  private readonly notificationService = inject(NotificationService);
  private readonly authService = inject(AuthService);
  private readonly cdr = inject(ChangeDetectorRef);
  
  // Subscription cleanup
  private readonly destroy$ = new Subject<void>();
  
  currentStep = 1;
  readonly totalSteps = 4;
  showPassword = false;
  profileImage: string | null = null;
  acceptTerms = false;
  isLoading = false;

  basicInfoForm!: FormGroup;
  contactForm!: FormGroup;
  securityForm!: FormGroup;

  ngOnInit(): void {
    this.initializeForms();
    this.setupProgressiveValidation();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeForms(): void {
    this.basicInfoForm = this.fb.nonNullable.group({
      fullName: ['', [Validators.required, Validators.minLength(2)]],
      gender: ['', [Validators.required]],
      country: ['', [Validators.required]]
    });

    this.contactForm = this.fb.nonNullable.group({
      phone: ['', [Validators.required, Validators.pattern(/^\+?\d{7,15}$/)]],
      email: ['', [Validators.required, customEmailValidator]]
    });

    this.securityForm = this.fb.nonNullable.group({
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: passwordMatchValidator });
    
    // Ensure all forms start as pristine and untouched
    this.basicInfoForm.markAsPristine();
    this.basicInfoForm.markAsUntouched();
    this.contactForm.markAsPristine();
    this.contactForm.markAsUntouched();
    this.securityForm.markAsPristine();
    this.securityForm.markAsUntouched();
  }

  private setupProgressiveValidation(): void {
    // Progressive email validation with context-aware triggering
    this.contactForm.get('email')?.valueChanges.pipe(
      debounceTime(200),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(value => {
      if (this.shouldTriggerEmailValidation(value)) {
        this.validateEmailField();
      }
    });

    // Progressive password validation
    this.securityForm.get('password')?.valueChanges.pipe(
      debounceTime(150),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(value => {
      if (value && value.length >= 6) {
        this.validatePasswordField();
      }
    });
  }

  private shouldTriggerEmailValidation(email: string): boolean {
    if (!email) return false;
    return (email.includes('@') && email.length >= 5) || email.length >= 8;
  }

  private validateEmailField(): void {
    const emailControl = this.contactForm.get('email');
    if (emailControl && !emailControl.pristine) {
      emailControl.markAsTouched();
      emailControl.updateValueAndValidity();
    }
  }

  private validatePasswordField(): void {
    const passwordControl = this.securityForm.get('password');
    if (passwordControl && !passwordControl.pristine) {
      passwordControl.markAsTouched();
      passwordControl.updateValueAndValidity();
    }
  }

  goBackToPreviousPage(): void {
    // Use more reliable navigation method
    this.navCtrl.navigateBack('/login', {
      animated: true,
      animationDirection: 'back'
    }).catch((error) => {
      console.error('Navigation back failed, using fallback:', error);
      // Fallback navigation
      setTimeout(() => {
        window.location.href = '/login';
      }, 50);
    });
  }

  addProfilePicture(): void {
    // Create file input element
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.style.display = 'none';
    
    input.addEventListener('change', async (event: any) => {
      const file = event.target?.files?.[0];
      if (file) {
        const validationResult = this.validateFile(file);
        if (!validationResult.isValid) {
          await this.notificationService.error(validationResult.error || 'Fichier invalide');
          return;
        }
        
        try {
          this.profileImage = await this.convertFileToBase64(file);
        } catch (error) {
          await this.notificationService.error('Erreur lors du traitement de l\'image');
        }
      }
    });
    
    document.body.appendChild(input);
    input.click();
    document.body.removeChild(input);
  }

  private validateFile(file: File): FileValidationResult {
    // File size validation (max 5MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      return { isValid: false, error: 'La taille de l\'image ne doit pas dépasser 5MB' };
    }

    // File type validation
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      return { isValid: false, error: 'Format d\'image non supporté. Utilisez JPG, PNG ou WebP' };
    }

    return { isValid: true };
  }

  private convertFileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result);
        } else {
          reject(new Error('Erreur de conversion'));
        }
      };
      reader.onerror = () => reject(new Error('Erreur de lecture du fichier'));
      reader.readAsDataURL(file);
    });
  }

  nextStep(): void {
    if (this.canProceedToNext() && this.currentStep < this.totalSteps) {
      this.currentStep++;
      
      // Force change detection and data refresh for security step (step 3)
      if (this.currentStep === 3) {
        setTimeout(() => this.refreshSecurityStep(), 50);
      }
      
      // Force change detection and data refresh for review step
      if (this.currentStep === 4) {
        setTimeout(() => this.refreshReviewData(), 50);
      }
    }
  }

  previousStep(): void {
    if (this.currentStep > 1) {
      this.currentStep--;
    }
  }

  private refreshReviewData(): void {
    // Force Angular change detection to update the review display
    this.basicInfoForm.updateValueAndValidity();
    this.contactForm.updateValueAndValidity();
    this.securityForm.updateValueAndValidity();
  }

  private refreshSecurityStep(): void {
    // Force Angular change detection to ensure eye icon renders immediately
    this.securityForm.updateValueAndValidity();
    // Force change detection
    this.cdr.detectChanges();
  }

  validateField(formName: string, fieldName: string): void {
    const form = this.getFormByName(formName);
    const control = form?.get(fieldName);
    if (control && control.value && control.value.trim() !== '') {
      // Only mark as touched if field has content
      control.markAsTouched();
      control.markAsDirty();
    }
  }

  clearFieldError(formName: string, fieldName: string): void {
    const form = this.getFormByName(formName);
    const control = form?.get(fieldName);
    if (control) {
      // Mark as dirty when user starts typing
      control.markAsDirty();
      // Don't mark as touched while typing
      if (control.valid && control.value && control.value.trim() !== '') {
        control.markAsUntouched();
      }
    }
  }

  private getFormByName(formName: string): FormGroup | null {
    switch (formName) {
      case 'basicInfoForm': return this.basicInfoForm;
      case 'contactForm': return this.contactForm;
      case 'securityForm': return this.securityForm;
      default: return null;
    }
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  validatePasswordMatch(): void {
    const password = this.securityForm.get('password')?.value;
    const confirmPassword = this.securityForm.get('confirmPassword')?.value;

    if (password && confirmPassword && password !== confirmPassword) {
      this.securityForm.get('confirmPassword')?.setErrors({ passwordMismatch: true });
    } else {
      this.securityForm.get('confirmPassword')?.setErrors(null);
    }
  }

  passwordsMatch(): boolean {
    const password = this.securityForm.get('password')?.value;
    const confirmPassword = this.securityForm.get('confirmPassword')?.value;
    return password && confirmPassword && password === confirmPassword;
  }

  canProceedToNext(): boolean {
    switch (this.currentStep) {
      case 1: return this.basicInfoForm.valid;
      case 2: return this.contactForm.valid;
      case 3: return this.securityForm.valid && this.passwordsMatch();
      default: return false;
    }
  }

  canSubmit(): boolean {
    return this.acceptTerms &&
      this.basicInfoForm.valid &&
      this.contactForm.valid &&
      this.securityForm.valid &&
      this.passwordsMatch();
  }



  async submitRegistration(): Promise<void> {
    if (!this.canSubmit()) return;

    this.isLoading = true;
    
    try {
      const registrationData: RegistrationData = {
        fullName: this.basicInfoForm.get('fullName')?.value,
        gender: this.basicInfoForm.get('gender')?.value,
        country: this.basicInfoForm.get('country')?.value,
        phone: this.contactForm.get('phone')?.value,
        email: this.contactForm.get('email')?.value,
        password: this.securityForm.get('password')?.value,
        profileImage: this.profileImage || undefined,
        acceptTerms: this.acceptTerms
      };

      // TODO: Implement actual registration via AuthService
      // await this.authService.register(registrationData);
      
      // Simulate API call for now
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      await this.notificationService.success('Inscription réussie ! Bienvenue sur InnMoto.');
      
      // Navigate with robust pattern
      this.navigateToHome();
      
    } catch (error: any) {
      console.error('Registration error:', error);
      await this.notificationService.error(
        error?.message || 'Erreur lors de l\'inscription. Veuillez réessayer.'
      );
    } finally {
      this.isLoading = false;
    }
  }

  private navigateToHome(): void {
    // Navigate to profile page after successful registration
    this.navCtrl.navigateForward('/profile')
      .then(() => {
        console.log('Navigation to profile successful');
      })
      .catch((error) => {
        console.error('Navigation failed:', error);
        // Fallback navigation with timeout
        setTimeout(() => {
          this.navCtrl.navigateForward('/profile');
        }, 100);
      });
  }

  getGenderLabel(value: string): string {
    switch (value) {
      case 'male': return 'Homme';
      case 'female': return 'Femme';
      default: return '';
    }
  }

  getDisplayValue(formName: string, fieldName: string): string {
    const form = this.getFormByName(formName);
    const value = form?.get(fieldName)?.value;
    return value || 'Non renseigné';
  }

  goToLogin(): void {
    this.navCtrl.navigateForward('/login')
      .then(() => {
        console.log('Navigation to login successful');
      })
      .catch((error) => {
        console.error('Navigation to login failed:', error);
        setTimeout(() => {
          window.location.href = '/login';
        }, 100);
      });
  }
}
