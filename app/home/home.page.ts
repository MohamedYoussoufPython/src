import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { IonContent } from '@ionic/angular/standalone';
import { Router } from '@angular/router';
import { Subscription, timer } from 'rxjs';
import { take } from 'rxjs/operators';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [IonContent],
})
export class HomePage implements OnInit, OnDestroy {
  private readonly router = inject(Router);
  private readonly SPLASH_DURATION = 3000; // Réduit à 3s pour meilleure UX
  private subscription?: Subscription;

  ngOnInit(): void {
    this.startSplashTimer();
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  private startSplashTimer(): void {
    this.subscription = timer(this.SPLASH_DURATION)
      .pipe(take(1))
      .subscribe(() => this.navigateToLogin());
  }

  private navigateToLogin(): void {
    this.router.navigateByUrl('/login', { replaceUrl: true });
  }

  // Allow manual navigation on tap/click
  onSplashClick(): void {
    this.subscription?.unsubscribe();
    this.navigateToLogin();
  }
}
