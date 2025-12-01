import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import { UsersService, CreateUserRequest } from '../services/users.service';

@Component({
    selector: 'app-create-user',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './create-user.component.html',
    styleUrls: ['./create-user.component.css']
})
export class CreateUserComponent implements OnInit {
    userForm!: FormGroup;
    loading = false;
    errorMsg = '';
    successMsg = '';
    showPassword = false;
    showConfirmPassword = false;

    roles = [
        { value: 'administrador', label: 'Administrador', description: 'Acceso completo al sistema' },
        { value: 'comercial', label: 'Comercial', description: 'Gestión de cotizaciones y clientes' },
        { value: 'tecnico', label: 'Técnico', description: 'Oficina técnica y documentación' },
        { value: 'finanzas', label: 'Finanzas', description: 'Gestión financiera y costos' },
        { value: 'gerencia', label: 'Gerencia', description: 'Aprobaciones y supervisión' },
        { value: 'logistica', label: 'Logística', description: 'Coordinación de equipos' },
        { value: 'prevencion', label: 'Prevención', description: 'Seguridad y prevención' },
        { value: 'operador', label: 'Operador', description: 'Operación de equipos' }
    ];

    constructor(
        private fb: FormBuilder,
        private usersService: UsersService,
        private router: Router
    ) { }

    ngOnInit(): void {
        this.initForm();
    }

    initForm(): void {
        this.userForm = this.fb.group({
            nombre: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
            apellido: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
            email: ['', [Validators.required, Validators.email]],
            nombre_usuario: ['', [Validators.minLength(3), Validators.maxLength(30)]],
            password: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(100)]],
            confirmPassword: ['', [Validators.required]],
            rol: ['comercial', [Validators.required]]
        }, {
            validators: this.passwordMatchValidator
        });

        // Auto-generate username from email
        this.userForm.get('email')?.valueChanges.subscribe(email => {
            if (email && !this.userForm.get('nombre_usuario')?.value) {
                const username = email.split('@')[0];
                this.userForm.patchValue({ nombre_usuario: username }, { emitEvent: false });
            }
        });
    }

    passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
        const password = control.get('password');
        const confirmPassword = control.get('confirmPassword');

        if (!password || !confirmPassword) {
            return null;
        }

        if (confirmPassword.value === '') {
            return null;
        }

        if (password.value !== confirmPassword.value) {
            confirmPassword.setErrors({ passwordMismatch: true });
            return { passwordMismatch: true };
        } else {
            // Clear the error if passwords match
            const errors = confirmPassword.errors;
            if (errors) {
                delete errors['passwordMismatch'];
                confirmPassword.setErrors(Object.keys(errors).length > 0 ? errors : null);
            }
        }

        return null;
    }

    get f() {
        return this.userForm.controls;
    }

    togglePasswordVisibility(field: 'password' | 'confirmPassword'): void {
        if (field === 'password') {
            this.showPassword = !this.showPassword;
        } else {
            this.showConfirmPassword = !this.showConfirmPassword;
        }
    }

    onSubmit(): void {
        this.errorMsg = '';
        this.successMsg = '';

        // Mark all fields as touched to show validation errors
        if (this.userForm.invalid) {
            Object.keys(this.userForm.controls).forEach(key => {
                const control = this.userForm.get(key);
                control?.markAsTouched();
                control?.markAsDirty();
            });
            this.errorMsg = 'Por favor, completa todos los campos correctamente.';
            return;
        }

        this.loading = true;
        const formValue = this.userForm.value;

        const createRequest: CreateUserRequest = {
            nombre: formValue.nombre.trim(),
            apellido: formValue.apellido.trim(),
            email: formValue.email.trim().toLowerCase(),
            password: formValue.password,
            rol: formValue.rol,
            nombre_usuario: formValue.nombre_usuario?.trim() || formValue.email.split('@')[0]
        };

        console.log('Creating user with data:', { ...createRequest, password: '***' });

        this.usersService.create(createRequest).subscribe({
            next: (response) => {
                console.log('User created successfully:', response);
                this.loading = false;
                this.successMsg = 'Usuario creado exitosamente';

                // Redirect after a short delay to show success message
                setTimeout(() => {
                    this.router.navigate(['/usuarios']);
                }, 1500);
            },
            error: (error) => {
                console.error('Error creating user:', error);
                this.loading = false;

                if (error.status === 409) {
                    this.errorMsg = 'El email o nombre de usuario ya existe en el sistema.';
                } else if (error.status === 400) {
                    this.errorMsg = error.error?.message || 'Datos inválidos. Verifica el formulario.';
                } else if (error.status === 0) {
                    this.errorMsg = 'No se pudo conectar con el servidor. Verifica tu conexión.';
                } else {
                    this.errorMsg = error.error?.message || 'Error al crear el usuario. Intenta nuevamente.';
                }
            }
        });
    }

    cancel(): void {
        if (this.userForm.dirty) {
            if (confirm('¿Estás seguro de cancelar? Se perderán los cambios no guardados.')) {
                this.router.navigate(['/usuarios']);
            }
        } else {
            this.router.navigate(['/usuarios']);
        }
    }

    // Helper methods for validation messages
    getErrorMessage(fieldName: string): string {
        const control = this.userForm.get(fieldName);

        if (!control || !control.errors || !control.touched) {
            return '';
        }

        if (control.errors['required']) {
            return 'Este campo es requerido';
        }
        if (control.errors['email']) {
            return 'Ingresa un email válido';
        }
        if (control.errors['minlength']) {
            const minLength = control.errors['minlength'].requiredLength;
            return `Mínimo ${minLength} caracteres`;
        }
        if (control.errors['maxlength']) {
            const maxLength = control.errors['maxlength'].requiredLength;
            return `Máximo ${maxLength} caracteres`;
        }
        if (control.errors['passwordMismatch']) {
            return 'Las contraseñas no coinciden';
        }

        return 'Campo inválido';
    }
}
