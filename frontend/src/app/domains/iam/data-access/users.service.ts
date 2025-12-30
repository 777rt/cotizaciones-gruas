import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface User {
    id: number;
    nombre: string;
    apellido: string;
    rut: string;
    telefono?: string | null;
    email: string;
    nombre_usuario: string;
    rol: string;
    estado: 'activo' | 'inactivo' | string;
    creadoEn: string;
    foto_perfil?: string | null;
}

export interface CreateUserRequest {
    nombre: string;
    apellido: string;
    rut: string;
    telefono?: string;
    email: string;
    password: string;
    rol: string;
    nombre_usuario?: string;
    estado?: 'activo' | 'inactivo' | string;
}

export interface UpdateUserRequest {
    nombre?: string;
    apellido?: string;
    rut?: string;
    telefono?: string;
    email?: string;
    password?: string;
    rol?: string;
    nombre_usuario?: string;
    estado?: 'activo' | 'inactivo' | string;
}

export interface DashboardStats {
    totalUsers: number;
    activeUsers: {
        daily: number;
        weekly: number;
        monthly: number;
    };
    growthRate: number;
    newVsRecurring: {
        new: number;
        recurring: number;
    };
    trendData: { month: string; count: number }[];
}

@Injectable({
    providedIn: 'root'
})
export class UsersService {
    private apiUrl = `${environment.apiUrl}/users`;

    constructor(private http: HttpClient) { }

    getAll(): Observable<User[]> {
        return this.http.get<User[]>(this.apiUrl);
    }

    getById(id: number): Observable<User> {
        return this.http.get<User>(`${this.apiUrl}/${id}`);
    }

    create(user: CreateUserRequest): Observable<User> {
        return this.http.post<User>(this.apiUrl, user);
    }

    update(id: number, user: UpdateUserRequest): Observable<User> {
        return this.http.put<User>(`${this.apiUrl}/${id}`, user);
    }

    /**
     * Desactiva lógicamente un usuario (usa DELETE del backend que marca estado inactivo)
     */
    /**
     * Desactiva lógicamente un usuario (usa DELETE del backend que marca estado inactivo)
     */
    deactivate(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }

    // Alias for deactivate to match component usage
    delete(id: number): Observable<void> {
        return this.deactivate(id);
    }

    changeStatus(id: number, estado: 'activo' | 'inactivo'): Observable<User> {
        return this.http.patch<User>(`${this.apiUrl}/${id}/status`, { estado });
    }

    resetPassword(id: number, password?: string): Observable<User> {
        return this.http.patch<User>(`${this.apiUrl}/${id}/reset-password`, { password });
    }

    getDashboardStats(): Observable<DashboardStats> {
        return this.http.get<DashboardStats>(`${this.apiUrl}/stats/dashboard`);
    }
}
