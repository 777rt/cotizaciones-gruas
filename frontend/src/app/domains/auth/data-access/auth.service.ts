import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject, tap } from 'rxjs';
import { Router } from '@angular/router';
import { environment } from '@env/environment';

export interface LoginRequest {
    email: string;
    password: string;
}

export interface LoginResponse {
    accessToken: string;
    refreshToken?: string;
    user: {
        id: number;
        nombre: string;
        apellido: string | null;
        email: string;
        nombreUsuario: string; // Backend sends nombreUsuario
        rol: string;
        foto_perfil: string | null;
        [key: string]: any;
    };
}

export interface User {
    id: number;
    nombre: string;
    apellido: string | null;
    email: string;
    nombreUsuario: string;
    rol: string;
    foto_perfil: string | null;
}

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private apiUrl = environment.apiUrl;
    private currentUserSubject: BehaviorSubject<User | null>;
    public currentUser: Observable<User | null>;

    constructor(
        private http: HttpClient,
        private router: Router
    ) {
        const isBrowser = typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
        const storedUser = isBrowser ? localStorage.getItem('currentUser') : null;

        let parsedUser: User | null = null;
        if (storedUser && storedUser !== 'undefined') {
            try {
                parsedUser = JSON.parse(storedUser);
            } catch (e) {
                console.error('Error parsing stored user', e);
                if (isBrowser) localStorage.removeItem('currentUser');
            }
        }

        this.currentUserSubject = new BehaviorSubject<User | null>(parsedUser);
        this.currentUser = this.currentUserSubject.asObservable();
    }

    /**
     * Obtiene el valor actual del usuario autenticado
     */
    public get currentUserValue(): User | null {
        return this.currentUserSubject.value;
    }

    /**
     * Verifica si el usuario está autenticado
     */
    public get isAuthenticated(): boolean {
        return !!this.getToken();
    }

    /**
     * Obtiene el token del localStorage
     */
    public getToken(): string | null {
        if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
            return localStorage.getItem('access_token');
        }
        return null;
    }

    /**
     * Login del usuario
     */
    login(email: string, password: string): Observable<LoginResponse> {
        const loginData: LoginRequest = { email, password };

        return this.http.post<LoginResponse>(`${this.apiUrl}/auth/login`, loginData, { withCredentials: true })
            .pipe(
                tap((response: LoginResponse) => {
                    // Guardar token
                    if (response.accessToken) {
                        localStorage.setItem('access_token', response.accessToken);
                    }

                    // Guardar usuario
                    if (response.user) {
                        localStorage.setItem('currentUser', JSON.stringify(response.user));
                        // Actualizar BehaviorSubject
                        this.currentUserSubject.next(response.user as User);
                    }
                })
            );
    }

    /**
     * Logout del usuario
     */
    logout(): void {
        // Limpiar localStorage
        localStorage.removeItem('access_token');
        localStorage.removeItem('token_type');
        localStorage.removeItem('currentUser');

        // Actualizar BehaviorSubject
        this.currentUserSubject.next(null);

        // Redirigir al login
        this.router.navigate(['/auth/login']);
    }

    /**
     * Obtiene los headers con el token de autenticación
     */
    getAuthHeaders(): HttpHeaders {
        const token = this.getToken();
        return new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        });
    }

    /**
     * Verifica si el usuario tiene un rol específico
     */
    hasRole(role: string): boolean {
        const user = this.currentUserValue;
        return user ? user.rol === role : false;
    }

    /**
     * Verifica si el usuario tiene alguno de los roles especificados
     */
    hasAnyRole(roles: string[]): boolean {
        const user = this.currentUserValue;
        return user ? roles.includes(user.rol) : false;
    }
}
