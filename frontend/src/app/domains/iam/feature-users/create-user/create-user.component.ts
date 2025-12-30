import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { UsersService, CreateUserRequest, UpdateUserRequest, User } from '../../data-access/users.service';
import { AuthService } from '../../../auth/data-access/auth.service';
import { MatIconModule } from '@angular/material/icon';

import { SidebarComponent } from '@app/shared/ui-common/sidebar/sidebar.component';

@Component({
    selector: 'app-create-user',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterModule, MatIconModule, SidebarComponent],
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
    isEditMode = false;
    userId: number | null = null;

    roles = [
        { value: 'administrador', label: 'Administrador', description: 'Acceso completo al sistema' },
        { value: 'moderador', label: 'Moderador', description: 'Supervisión y gestión limitada' },
        { value: 'usuario_estandar', label: 'Usuario Estándar', description: 'Acceso básico de consulta' },
        { value: 'comercial', label: 'Comercial', description: 'Gestión de cotizaciones y clientes' },
        { value: 'oficina_tecnica', label: 'Oficina Técnica', description: 'Documentación y soporte técnico' },
        { value: 'logistica', label: 'Logística', description: 'Coordinación de equipos y flotas' },
        { value: 'prevencion_riesgos', label: 'Prevención de Riesgos', description: 'Seguridad y normativas' },
        { value: 'operadores_terreno', label: 'Operadores en Terreno', description: 'Ejecución de trabajos' },
        { value: 'finanzas_contabilidad', label: 'Finanzas y Contabilidad', description: 'Gestión financiera' },
        { value: 'facturacion', label: 'Facturación', description: 'Emisión de documentos tributarios' }
    ];

    // Sidebar properties
    userName = '';
    userRole = '';
    sidebarOpen = false;

    constructor(
        private fb: FormBuilder,
        private usersService: UsersService,
        private router: Router,
        private route: ActivatedRoute,
        private authService: AuthService // Injected manually, assuming imports are correct (see next step)
    ) { }

    ngOnInit(): void {
        const user = this.authService.currentUserValue;
        if (user) {
            this.userName = user.nombre || user.email || 'Usuario';
            this.userRole = user.rol || 'Sin rol';
        }

        this.initForm();
        this.route.paramMap.subscribe((params: any) => {
            const id = params.get('id');
            if (id) {
                this.isEditMode = true;
                this.userId = +id;
                this.loadUser(this.userId);
            }
        });
    }

    toggleSidebar() {
        this.sidebarOpen = !this.sidebarOpen;
    }

    logout() {
        this.authService.logout();
        this.router.navigate(['/login']);
    }

    navigateTo(route: string) {
        this.router.navigate([route]);
    }

    initForm(): void {
        this.userForm = this.fb.group({
            nombre: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
            apellido: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
            rut: ['', [Validators.required, this.rutValidator]],
            telefono: ['', [Validators.pattern('^[0-9+ ]{8,15}$')]],
            email: ['', [Validators.required, Validators.email]],
            rol: ['comercial', [Validators.required]],
            estado: ['activo', [Validators.required]],
            nombre_usuario: ['', [Validators.minLength(3), Validators.maxLength(30)]],
            password: [''],
            confirmPassword: [''],
            autoGeneratePassword: [false],
            sendCredentials: [true]
        }, {
            validators: this.passwordMatchValidator
        });

        if (!this.isEditMode) {
            this.userForm.get('password')?.addValidators([Validators.required, Validators.minLength(6), Validators.maxLength(100)]);
            this.userForm.get('confirmPassword')?.addValidators([Validators.required]);
        }

        this.userForm.get('email')?.valueChanges.subscribe((email: string) => {
            if (!this.isEditMode && email && !this.userForm.get('nombre_usuario')?.value) {
                const username = email.split('@')[0];
                this.userForm.patchValue({ nombre_usuario: username }, { emitEvent: false });
            }
        });

        this.userForm.get('autoGeneratePassword')?.valueChanges.subscribe((auto: boolean) => {
            const passControl = this.userForm.get('password');
            const confirmControl = this.userForm.get('confirmPassword');

            if (auto) {
                const generatedPass = this.generatePassword();
                passControl?.setValue(generatedPass);
                confirmControl?.setValue(generatedPass);
            } else {
                if (!this.isEditMode) {
                    passControl?.setValue('');
                    confirmControl?.setValue('');
                }
            }
        });
    }

    loadUser(id: number): void {
        this.loading = true;
        this.usersService.getById(id).subscribe({
            next: (user: User) => {
                this.loading = false;
                this.userForm.patchValue({
                    nombre: user.nombre,
                    apellido: user.apellido,
                    rut: user.rut,
                    telefono: user.telefono,
                    email: user.email,
                    rol: user.rol,
                    estado: user.estado,
                    nombre_usuario: user.nombre_usuario,
                    sendCredentials: false
                });

                this.userForm.get('email')?.disable();
                this.userForm.get('nombre_usuario')?.disable();

                this.userForm.get('password')?.clearValidators();
                this.userForm.get('password')?.updateValueAndValidity();
                this.userForm.get('confirmPassword')?.clearValidators();
                this.userForm.get('confirmPassword')?.updateValueAndValidity();
            },
            error: (error: any) => {
                this.loading = false;
                console.error('Error loading user:', error);
                this.errorMsg = 'Error al cargar los datos del usuario.';
                setTimeout(() => this.router.navigate(['/admin/usuarios']), 2000);
            }
        });
    }

    rutValidator(control: AbstractControl): ValidationErrors | null {
        const value = control.value;
        if (!value) return null;
        const rutRegex = /^(\d{1,3}(\.?\d{3}){2})\-([\dkK])$|^(\d{7,8})\-([\dkK])$/;
        if (!rutRegex.test(value)) {
            return { invalidRut: true };
        }
        return null;
    }

    generatePassword(): string {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
        let password = '';
        for (let i = 0; i < 12; i++) {
            password += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return password;
    }

    passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
        const password = control.get('password');
        const confirmPassword = control.get('confirmPassword');

        if (!password || !confirmPassword) return null;
        if (!password.value && !confirmPassword.value) return null;

        if (password.value !== confirmPassword.value) {
            confirmPassword.setErrors({ passwordMismatch: true });
            return { passwordMismatch: true };
        } else {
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
        const formValue = this.userForm.getRawValue();
        const rawRut = formValue.rut.replace(/[.-]/g, ''); // Limpiar puntos y guion

        if (this.isEditMode && this.userId) {
            const updateRequest: UpdateUserRequest = {
                nombre: formValue.nombre.trim(),
                apellido: formValue.apellido.trim(),
                rut: rawRut, // Permitir actualizar RUT
                telefono: formValue.telefono?.trim(),
                rol: formValue.rol,
                estado: formValue.estado
            };

            if (formValue.password) {
                updateRequest.password = formValue.password;
            }

            this.usersService.update(this.userId, updateRequest).subscribe({
                next: () => {
                    this.loading = false;
                    this.successMsg = 'Usuario actualizado exitosamente';
                    setTimeout(() => this.router.navigate(['/admin/usuarios']), 1500);
                },
                error: (error) => {
                    console.error('Error updating user:', error);
                    this.loading = false;
                    this.errorMsg = error.error?.message || 'Error al actualizar el usuario.';
                }
            });
        } else {
            const createRequest: CreateUserRequest = {
                nombre: formValue.nombre.trim(),
                apellido: formValue.apellido.trim(),
                rut: rawRut,
                telefono: formValue.telefono?.trim(),
                email: formValue.email.trim().toLowerCase(),
                password: formValue.password,
                rol: formValue.rol,
                estado: formValue.estado,
                nombre_usuario: formValue.nombre_usuario?.trim() || formValue.email.split('@')[0]
            };

            console.log('Creating user with request:', createRequest);

            this.usersService.create(createRequest).subscribe({
                next: () => {
                    this.loading = false;
                    this.successMsg = 'Usuario creado exitosamente';
                    if (formValue.sendCredentials) {
                        console.log('Sending credentials to email:', createRequest.email);
                    }
                    setTimeout(() => this.router.navigate(['/admin/usuarios']), 1500);
                },
                error: (error) => {
                    console.error('Error creating user:', error);
                    console.error('Error details:', error.error);
                    this.loading = false;

                    if (error.status === 409) {
                        this.errorMsg = 'El email, RUT o nombre de usuario ya existe en el sistema.';
                    } else if (error.status === 400) {
                        // Show validation errors
                        if (Array.isArray(error.error?.message)) {
                            this.errorMsg = error.error.message.join(', ');
                        } else {
                            this.errorMsg = error.error?.message || 'Datos inválidos. Verifica el formulario.';
                        }
                    } else {
                        this.errorMsg = error.error?.message || 'Error al crear el usuario.';
                    }
                }
            });
        }
    }

    cancel(): void {
        if (this.userForm.dirty) {
            if (confirm('¿Estás seguro de cancelar? Se perderán los cambios no guardados.')) {
                this.router.navigate(['/admin/usuarios']);
            }
        } else {
            this.router.navigate(['/admin/usuarios']);
        }
    }

    getErrorMessage(fieldName: string): string {
        const control = this.userForm.get(fieldName);
        if (!control || !control.errors || !control.touched) return '';

        if (control.errors['required']) return 'Este campo es requerido';
        if (control.errors['email']) return 'Ingresa un email válido';
        if (control.errors['minlength']) return `Mínimo ${control.errors['minlength'].requiredLength} caracteres`;
        if (control.errors['maxlength']) return `Máximo ${control.errors['maxlength'].requiredLength} caracteres`;
        if (control.errors['passwordMismatch']) return 'Las contraseñas no coinciden';
        if (control.errors['invalidRut']) return 'RUT inválido (ej: 12345678-9)';
        if (control.errors['pattern']) return 'Formato inválido';

        return 'Campo inválido';
    }
}
