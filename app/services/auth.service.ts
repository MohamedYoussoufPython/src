import { Injectable, inject } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { delay, switchMap } from 'rxjs/operators';

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface AuthResponse {
  token: string;
  user: {
    id: string;
    email: string;
    name: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly STORAGE_KEY = 'user_session';

  login(credentials: LoginCredentials): Observable<AuthResponse> {
    return of(credentials).pipe(
      delay(1500), // Simulate network delay
      switchMap((creds) => {
        // Temporary demo validation - Replace with real API
        if (this.validateCredentials(creds)) {
          const response: AuthResponse = {
            token: this.generateMockToken(),
            user: {
              id: '1',
              email: creds.email,
              name: 'Demo User'
            }
          };
          
          if (creds.rememberMe) {
            this.saveSession(response);
          }
          
          return of(response);
        }
        
        return throwError(() => new Error('Identifiants incorrects'));
      })
    );
  }

  private validateCredentials(creds: LoginCredentials): boolean {
    // Demo validation - Replace with real API call
    const validCredentials = [
      { email: 'test@test.com', password: 'password' },
      { email: 'demo@innmoto.com', password: 'demo123' }
    ];
    
    return validCredentials.some(valid => 
      valid.email === creds.email && valid.password === creds.password
    );
  }

  private generateMockToken(): string {
    return btoa(`token-${Date.now()}-${Math.random()}`);
  }

  private saveSession(response: AuthResponse): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(response));
  }

  logout(): void {
    localStorage.removeItem(this.STORAGE_KEY);
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem(this.STORAGE_KEY);
  }
}