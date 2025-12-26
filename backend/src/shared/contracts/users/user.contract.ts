/**
 * Contratos de Usuario - Compartidos entre Backend y Frontend
 * 
 * Estos interfaces definen la estructura de datos que viaja entre
 * el backend y el frontend, garantizando type-safety en ambos lados
 */

export interface UserContract {
    id: number;
    email: string;
    nombre: string;
    rol: 'admin' | 'comercial' | 'operador' | 'cliente';
    telefono?: string;
    activo: boolean;
    createdAt: string;
    updatedAt: string;
    lastLogin?: string;
}

export interface CreateUserContract {
    email: string;
    nombre: string;
    password: string;
    rol: 'admin' | 'comercial' | 'operador' | 'cliente';
    telefono?: string;
}

export interface UpdateUserContract {
    email?: string;
    nombre?: string;
    password?: string;
    rol?: 'admin' | 'comercial' | 'operador' | 'cliente';
    telefono?: string;
}

export interface ChangePasswordContract {
    currentPassword: string;
    newPassword: string;
}

export interface UserListResponse {
    users: UserContract[];
    total: number;
    page: number;
    limit: number;
}
