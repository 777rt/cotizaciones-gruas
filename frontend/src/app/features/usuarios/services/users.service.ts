import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface User {
    id: number;
    nombre: string;
    apellido: string;
    email: string;
    nombre_usuario: string;
    rol: string;
    foto_perfil?: string | null;
}

export interface CreateUserRequest {
    nombre: string;
    apellido: string;
    email: string;
    password: string;
    rol: string;
    nombre_usuario?: string;
}

export interface UpdateUserRequest {
    nombre?: string;
    apellido?: string;
    email?: string;
    password?: string;
    rol?: string;
    nombre_usuario?: string;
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

    delete(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}
