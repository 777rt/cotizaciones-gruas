import { Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';

export const AUTH_ROUTES: Routes = [
    {
        path: '',
        component: LoginComponent
    },
    {
        path: 'login',
        redirectTo: '',
        pathMatch: 'full'
    }
];
