import { Routes } from '@angular/router';
import { LoginPagePage } from './login.page';

export const routes: Routes = [
  {
    path: '',
    component: LoginPagePage,
    title: 'Connexion', // Bon pour l'accessibilité et le titre de l'onglet du navigateur
  },
];