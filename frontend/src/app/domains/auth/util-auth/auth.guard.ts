import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { AuthService } from '@app/domains/auth/data-access/auth.service';

@Injectable({
    providedIn: 'root'
})
export class AuthGuard implements CanActivate {

    constructor(
        private authService: AuthService,
        private router: Router
    ) { }

    canActivate(
        route: ActivatedRouteSnapshot,
        state: RouterStateSnapshot
    ): boolean {
        const isAuthenticated = this.authService.isAuthenticated;

        if (isAuthenticated) {
            // Verificar roles si están definidos en la ruta
            const requiredRoles = route.data['roles'] as string[];

            if (requiredRoles && requiredRoles.length > 0) {
                const hasRole = this.authService.hasAnyRole(requiredRoles);

                if (!hasRole) {
                    // No tiene el rol necesario, redirigir al home
                    this.router.navigate(['/home']);
                    return false;
                }
            }

            return true;
        }

        // No está autenticado, redirigir al login
        this.router.navigate(['/auth/login'], {
            queryParams: { returnUrl: state.url }
        });
        return false;
    }
}
