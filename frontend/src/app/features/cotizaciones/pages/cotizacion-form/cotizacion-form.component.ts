import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormControl } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { CotizacionesService, CreateCotizacionDto } from '../../services/cotizaciones.service';
import { ClientsService } from '../../../clientes/services/clients.service';
import { Subject, of, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, catchError, tap } from 'rxjs/operators';
import { AuthService } from '../../../../auth/services/auth.service';
import { MatIconModule } from '@angular/material/icon';

@Component({
    selector: 'app-cotizacion-form',
    standalone: true,
    imports: [CommonModule, RouterModule, ReactiveFormsModule, MatIconModule],
    templateUrl: './cotizacion-form.component.html',
    styleUrls: ['./cotizacion-form.component.css']
})
export class CotizacionFormComponent implements OnInit, OnDestroy {
    form: FormGroup;
    loading = false;
    error: string | null = null;
    isEditMode = false;
    cotizacionId: number | null = null;

    // Listas para selects
    clientes: any[] = [];
    obras: any[] = [];

    // Buscador de Direcciones
    addressSuggestions: any[] = [];
    isSearchingAddress = false;
    private searchSubject = new Subject<string>();
    private searchSubscription?: Subscription;

    // Sidebar
    sidebarOpen = false;
    userName = '';
    userRole = '';

    obraSearch = new FormControl(''); // Control auxiliar para el input de obra

    constructor(
        private fb: FormBuilder,
        private cotizacionesService: CotizacionesService,
        private router: Router,
        private route: ActivatedRoute,
        private http: HttpClient,
        private authService: AuthService,
        private clientsService: ClientsService
    ) {
        this.form = this.fb.group({
            cliente_id: [null, Validators.required],
            obra_id: [null],
            etiqueta_interna: [''], // Campo oculto para guardar nombre obra si es texto libre
            direccion_obra: [''],
            contacto_nombre: [''],
            contacto_fono: [''],
            contacto_email: ['', [Validators.email]],
            tiempo_estimado_arriendo: [''],
            fecha_emision: [this.getFechaHoy(), Validators.required],
            fecha_vigencia: [this.getFechaVigencia(), Validators.required],
            iva: [19, [Validators.required, Validators.min(0), Validators.max(100)]],
            requiere_factura: [true],
            validez_dias: [30, [Validators.required, Validators.min(1)]],
            forma_pago: [''],
            plazo_entrega: [''],
            garantia: [''],
            notas: [''],

            // Legal
            moneda: ['UF'],
            revision_precios: [true],
            clausula_responsabilidad: [''],
            clausula_penalizaciones: [''],
            clausula_sustitucion: ['']
        });
    }

    ngOnInit(): void {
        this.setupAddressSearch();
        const user = this.authService.currentUserValue;
        this.userName = user?.nombre_usuario || 'Usuario';
        this.userRole = user?.rol || '';

        // Load clients first to ensure selects are populated before patching
        this.cargarClientes(() => {
            // Check for ID only after clients are loaded
            const id = this.route.snapshot.paramMap.get('id');
            if (id) {
                this.isEditMode = true;
                this.cotizacionId = +id;
                this.loadCotizacion(this.cotizacionId);
            }
        });
    }

    loadCotizacion(id: number): void {
        this.loading = true;
        this.cotizacionesService.getById(id).subscribe({
            next: (data) => {
                this.loading = false;
                // Debug Client Loading
                const clientID = data.cliente_id || (data.cliente && data.cliente.id);
                console.log('LoadCotizacion Data:', data);
                console.log('Resolved Client ID:', clientID);
                console.log('Available Clients:', this.clientes);

                // Ensure type match (force to number if options are numbers)
                const finalClientID = clientID ? Number(clientID) : null;
                console.log('Final Client ID for Patch:', finalClientID);

                this.form.patchValue({
                    cliente_id: finalClientID,
                    obra_id: data.obra_id,
                    etiqueta_interna: data.etiqueta_interna,
                    direccion_obra: data.direccion_obra,
                    contacto_nombre: data.contacto_nombre,
                    contacto_fono: data.contacto_fono,
                    contacto_email: data.contacto_email,
                    tiempo_estimado_arriendo: data.tiempo_estimado_arriendo,
                    fecha_emision: data.fecha_emision ? String(data.fecha_emision).split('T')[0] : '',
                    fecha_vigencia: data.fecha_vigencia ? String(data.fecha_vigencia).split('T')[0] : '',
                    iva: data.iva,
                    requiere_factura: data.requiere_factura,
                    validez_dias: data.validez_dias,
                    forma_pago: data.forma_pago,
                    plazo_entrega: data.plazo_entrega,
                    garantia: data.garantia,
                    notas: data.notas,
                });

                // Patch Obra Search input to show the saved text
                if (data.etiqueta_interna) {
                    this.obraSearch.setValue(data.etiqueta_interna);
                }

                this.form.patchValue({
                    // ...campos existentes...
                    // Legal fields might come null from backend if they are new, so we rely on backend defaults
                    // ONLY if editing an existing one that has them.
                    // If backend sends them empty, should we fill defaults?
                    // Better to let backend handles creation defaults.
                    moneda: data.moneda,
                    revision_precios: data.revision_precios,
                    clausula_responsabilidad: data.clausula_responsabilidad,
                    clausula_penalizaciones: data.clausula_penalizaciones,
                    clausula_sustitucion: data.clausula_sustitucion,
                });
            },
            error: (err) => {
                this.loading = false;
                this.error = 'Error al cargar la cotización';
                console.error(err);
            }
        });
    }

    toggleSidebar() {
        this.sidebarOpen = !this.sidebarOpen;
    }

    navigateTo(route: string) {
        this.router.navigate([route]);
        this.sidebarOpen = false;
    }

    logout() {
        this.authService.logout();
        this.router.navigate(['/login']);
    }

    ngOnDestroy(): void {
        this.searchSubscription?.unsubscribe();
    }

    private setupAddressSearch(): void {
        this.searchSubscription = this.searchSubject.pipe(
            debounceTime(300), // Reducido a 300ms para mayor rapidez
            distinctUntilChanged(),
            tap((query) => {
                if (query.length >= 3) {
                    this.isSearchingAddress = true;
                }
                this.addressSuggestions = [];
            }),
            switchMap(query => {
                if (!query || query.length < 3) {
                    this.isSearchingAddress = false;
                    return of([]);
                }

                // Usar directamente la API de Nominatim como en UbicacionMapaComponent
                // "mediante la api que esta en ubiccaiones de equipo"
                const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&countrycodes=cl&limit=5`;

                return this.http.get<any[]>(url).pipe(
                    catchError(error => {
                        console.error('Error buscando dirección:', error);
                        return of([]);
                    })
                );
            })
        ).subscribe(results => {
            this.addressSuggestions = results;
            this.isSearchingAddress = false;
        });
    }



    cargarClientes(callback?: () => void): void {
        this.clientsService.getClients(1, 100).subscribe({
            next: (response) => {
                this.clientes = response.data || [];
                if (callback) callback();
            },
            error: (err) => {
                console.error('Error cargando clientes', err);
                this.error = 'No se pudieron cargar los clientes.';
                if (callback) callback(); // Proceed anyway?
            }
        });
    }

    onClienteChange(): void {
        const clienteId = this.form.get('cliente_id')?.value;
        if (clienteId) {
            // TODO: Cargar obras del cliente
            this.obras = [];
        }
    }

    onAddressInput(event: Event): void {
        const input = event.target as HTMLInputElement;
        this.searchSubject.next(input.value);
    }

    selectAddress(suggestion: any): void {
        this.form.patchValue({
            direccion_obra: suggestion.display_name
        });
        this.addressSuggestions = [];
    }

    onSubmit(): void {
        if (this.form.invalid) {
            console.warn('Formulario inválido. Errores:', this.findInvalidControls());
            this.markFormGroupTouched(this.form);
            return;
        }

        this.loading = true;
        this.error = null;

        // Lógica para resolver Obra (ID o Texto)
        const obraTexto = this.obraSearch.value;
        let obraId = null;
        let etiquetaInterna = null;

        // If user didn't touch obra search but it was pre-loaded, we might need to handle it.
        // For now, assuming obraId comes from form control unless overridden by search.
        const currentObraId = this.form.get('obra_id')?.value;

        if (obraTexto) {
            const found = this.obras.find(o => o.nombre === obraTexto);
            if (found) {
                obraId = found.id;
            } else {
                etiquetaInterna = obraTexto;
            }
        } else {
            // If no text, keep current ID if any
            obraId = currentObraId;
        }

        this.form.patchValue({
            obra_id: obraId,
            etiqueta_interna: etiquetaInterna
        });

        const formValue = this.form.value;
        const dto: any = {
            ...formValue,
            cliente_id: Number(formValue.cliente_id),
            obra_id: formValue.obra_id ? Number(formValue.obra_id) : undefined,
            iva: Number(formValue.iva),
            validez_dias: Number(formValue.validez_dias),
        };

        // Limpiar campos opcionales vacíos
        if (!dto.obra_id) delete dto.obra_id;
        if (!dto.forma_pago) delete dto.forma_pago;
        if (!dto.plazo_entrega) delete dto.plazo_entrega;
        if (!dto.garantia) delete dto.garantia;
        if (!dto.notas) delete dto.notas;

        console.log('Enviando DTO:', dto);

        if (this.isEditMode && this.cotizacionId) {
            // UDPATE
            this.cotizacionesService.update(this.cotizacionId, dto).subscribe({
                next: (cotizacion) => {
                    this.loading = false;
                    console.log('Actualizado correctamente');
                    this.router.navigate(['/cotizaciones']); // Go back to list, or stay? User said "se pueda editar", usually implies back to list or showing success.
                },
                error: (err) => {
                    this.loading = false;
                    console.error('Error updating cotizacion:', err);
                    this.error = 'Error al actualizar la cotización';
                }
            });
        } else {
            // CREATE
            this.cotizacionesService.create(dto).subscribe({
                next: (cotizacion) => {
                    this.loading = false;
                    console.log('Cotización creada:', cotizacion);
                    if (cotizacion && cotizacion.id) {
                        this.router.navigate(['/cotizaciones', cotizacion.id]).then(success => {
                            if (!success) {
                                console.error('Fallo en navegación post-creación, redirigiendo a lista');
                                this.router.navigate(['/cotizaciones']);
                            }
                        });
                    } else {
                        console.error('La cotización creada no tiene ID, volviendo a lista');
                        this.router.navigate(['/cotizaciones']);
                    }
                },
                error: (err) => {
                    this.loading = false;
                    console.error('Error creating cotizacion:', err);
                    console.error('Error details:', err.error);
                    console.error('Status:', err.status);

                    // Mostrar errores de validación específicos
                    if (err.error?.message) {
                        if (Array.isArray(err.error.message)) {
                            this.error = 'Errores de validación:\n' + err.error.message.join('\n');
                        } else {
                            this.error = err.error.message;
                        }
                    } else {
                        this.error = 'Error al crear la cotización';
                    }
                }
            });
        }
    }

    cancelar(): void {
        this.router.navigate(['/cotizaciones']);
    }

    private getFechaHoy(): string {
        const now = new Date();
        const year = now.getFullYear();
        const month = (now.getMonth() + 1).toString().padStart(2, '0');
        const day = now.getDate().toString().padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    private getFechaVigencia(): string {
        const now = new Date();
        now.setDate(now.getDate() + 30);
        const year = now.getFullYear();
        const month = (now.getMonth() + 1).toString().padStart(2, '0');
        const day = now.getDate().toString().padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    private markFormGroupTouched(formGroup: FormGroup): void {
        Object.keys(formGroup.controls).forEach(key => {
            const control = formGroup.get(key);
            control?.markAsTouched();
        });
    }

    @HostListener('document:click', ['$event'])
    onClick(event: MouseEvent) {
        if (!(event.target as HTMLElement).closest('.search-input-wrapper') &&
            !(event.target as HTMLElement).closest('.suggestions-list')) {
            this.addressSuggestions = [];
        }
    }

    isFieldInvalid(fieldName: string): boolean {
        const field = this.form.get(fieldName);
        return !!(field && field.invalid && field.touched);
    }

    getFieldError(fieldName: string): string {
        const field = this.form.get(fieldName);
        if (field?.errors) {
            if (field.errors['required']) return 'Este campo es obligatorio';
            if (field.errors['min']) return `Valor mínimo: ${field.errors['min'].min}`;
            if (field.errors['max']) return `Valor máximo: ${field.errors['max'].max}`;
        }
        return '';
    }

    findInvalidControls() {
        const invalid = [];
        const controls = this.form.controls;
        for (const name in controls) {
            if (controls[name].invalid) {
                invalid.push({ name, errors: controls[name].errors });
            }
        }
        return invalid;
    }
}
