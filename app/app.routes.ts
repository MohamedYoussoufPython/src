import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'home',
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
  },
  {
    path: 'login',
    loadComponent: () => import('./login/login.page').then((m) => m.LoginPagePage),
  },
  {
    path: 'registration',
    loadComponent: () => import('./registration/registration.page').then(m => m.RegistrationPagePage)
  },
  {
    path: 'forgot-password',
    loadComponent: () => import('./forgot-password/forgot-password.page').then(m => m.ForgotPasswordPage)
  },
  {
    path: 'profile',
    loadComponent: () => import('./profile/profile.page').then(m => m.ProfilePage)
  },
  {
    path: 'ride-booking',
    loadComponent: () => import('./ride-booking/ride-booking.page').then(m => m.RideBookingPage)
  },
  {
    path: 'driver-waiting',
    loadComponent: () => import('./driver-waiting/driver-waiting.page').then(m => m.DriverWaitingPage)
  },
  {
    path: 'ride-start',
    loadComponent: () => import('./ride-start/ride-start.page').then(m => m.RideStartPage)
  },
  {
    path: 'ride-progress',
    loadComponent: () => import('./ride-progress/ride-progress.page').then(m => m.RideProgressPage)
  },
  {
    path: 'ride-complete',
    loadComponent: () => import('./ride-complete/ride-complete.page').then(m => m.RideCompletePage)
  },
  {
    path: 'payment',
    loadComponent: () => import('./payment/payment.page').then(m => m.PaymentPage)
  },
  {
    path: 'rating',
    loadComponent: () => import('./rating/rating.page').then(m => m.RatingPage)
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
];