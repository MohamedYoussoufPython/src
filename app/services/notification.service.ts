import { Injectable, inject } from '@angular/core';
import { ToastController } from '@ionic/angular';

export type NotificationType = 'success' | 'error' | 'warning' | 'info';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private readonly toastCtrl = inject(ToastController);

  async show(message: string, type: NotificationType = 'info', duration = 3000): Promise<void> {
    const toast = await this.toastCtrl.create({
      message,
      duration,
      position: 'top',
      color: this.getToastColor(type),
      buttons: [{
        text: 'OK',
        role: 'cancel'
      }]
    });
    
    await toast.present();
  }

  async success(message: string, duration = 3000): Promise<void> {
    return this.show(message, 'success', duration);
  }

  async error(message: string, duration = 4000): Promise<void> {
    return this.show(message, 'error', duration);
  }

  async warning(message: string, duration = 3500): Promise<void> {
    return this.show(message, 'warning', duration);
  }

  private getToastColor(type: NotificationType): string {
    const colorMap: Record<NotificationType, string> = {
      success: 'success',
      error: 'danger',
      warning: 'warning',
      info: 'primary'
    };
    
    return colorMap[type];
  }
}