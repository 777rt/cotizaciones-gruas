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
    mustChangePassword?: boolean;
    passwordChangeReason?: string;
}
