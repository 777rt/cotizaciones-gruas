import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject, tap } from 'rxjs';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';

export interface LoginRequest {
    email: string;
    password: string;
}

export interface LoginResponse {
    access_token: string;
    token_type: string;
    usuario: {
        id: number;
        nombre: string;
        apellido: string;
        email: string;
        nombre_usuario: string;
        rol: string;
        foto_perfil: string | null;
    };
}

export interface User {
    id: number;
    nombre: string;
    apellido: string;
    email: string;
    nombre_usuario: string;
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
        this.currentUserSubject = new BehaviorSubject<User | null>(
            storedUser ? JSON.parse(storedUser) : null
        );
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
                    localStorage.setItem('access_token', response.access_token);
                    localStorage.setItem('token_type', response.token_type);

                    // Guardar usuario
                    localStorage.setItem('currentUser', JSON.stringify(response.usuario));

                    // Actualizar BehaviorSubject
                    this.currentUserSubject.next(response.usuario);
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
