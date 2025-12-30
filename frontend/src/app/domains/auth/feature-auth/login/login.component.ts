import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '@app/domains/auth/data-access/auth.service';
import { Subject, takeUntil } from 'rxjs';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatIconModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit, OnDestroy {

  loginForm: FormGroup;
  errorMsg: string = '';
  isLoading: boolean = false;
  hidePassword: boolean = true;
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  ngOnInit(): void {
    // Add login-page class to body to disable scroll
    document.body.classList.add('login-page');

    // Deshabilitamos la redirección automática para cumplir con el requerimiento:
    // "necesito que lo primero sea el login para dependiendo del rol del usuario asi se le muestre distinto contenido"
    // Forzamos logout al entrar aquí para permitir probar diferentes usuarios
    if (this.authService.isAuthenticated) {
      this.authService.logout();
    }

    // if (this.authService.isAuthenticated) {
    //   if (this.authService.hasRole('administrador')) {
    //     this.router.navigate(['/admin/home']);
    //   } else if (this.authService.hasRole('comercial')) {
    //     this.router.navigate(['/comercial/dashboard']);
    //   } else {
    //     this.router.navigate(['/home']);
    //   }
    // }
  }

  ngOnDestroy(): void {
    // Remove login-page class when leaving
    document.body.classList.remove('login-page');

    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Getter para acceder fácilmente a los controles del formulario
   */
  get f() {
    return this.loginForm.controls;
  }

  /**
   * Maneja el envío del formulario de login
   */
  onSubmit(): void {
    // Limpiar mensaje de error
    this.errorMsg = '';

    // Validar formulario
    if (this.loginForm.invalid) {
      this.markFormGroupTouched(this.loginForm);
      this.errorMsg = 'Por favor completa todos los campos correctamente.';
      return;
    }

    // Iniciar loading
    this.isLoading = true;

    const { email, password } = this.loginForm.value;

    // Normalizar inputs antes de enviar
    const normEmail = (email ?? '').toString().trim().toLowerCase();
    let normPwd = (password ?? '').toString();
    try { normPwd = (normPwd as any).normalize(); } catch { }
    normPwd = normPwd.trim();

    this.authService.login(normEmail, normPwd)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {
          this.isLoading = false;
          console.log('Login exitoso:', response);

          // Redirigir según el rol
          if (this.authService.hasRole('administrador')) {
            this.router.navigate(['/admin/home']);
          } else if (this.authService.hasRole('comercial')) {
            this.router.navigate(['/comercial/dashboard']);
          } else {
            this.router.navigate(['/home']);
          }
        },
        error: (error: any) => {
          this.isLoading = false;
          console.error('Error en login:', error);

          // Manejar diferentes tipos de errores
          if (error.status === 401) {
            this.errorMsg = error.error?.message || 'Credenciales inválidas. Por favor verifica tu email y contraseña.';
          } else if (error.status === 0) {
            this.errorMsg = 'No se pudo conectar con el servidor. Verifica tu conexión.';
          } else if (error.status === 500) {
            this.errorMsg = 'Error en el servidor. Por favor intenta más tarde.';
          } else if (error.status === 429) {
            this.errorMsg = 'Demasiados intentos. Por favor espera un momento.';
          } else {
            this.errorMsg = error.error?.message || 'Error al iniciar sesión. Intenta nuevamente.';
          }
        }
      });
  }

  /**
   * Marca todos los campos del formulario como touched para mostrar errores
   */
  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();

      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }

  /**
   * Alterna la visibilidad de la contraseña
   */
  togglePasswordVisibility(): void {
    this.hidePassword = !this.hidePassword;
  }
}
