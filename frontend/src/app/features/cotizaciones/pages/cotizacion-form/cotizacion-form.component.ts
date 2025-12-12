import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormControl } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { CotizacionesService, CreateCotizacionDto } from '../../services/cotizaciones.service';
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
        private authService: AuthService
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
            notas: ['']
        });
    }

    ngOnInit(): void {
        this.cargarClientes();
        this.setupAddressSearch();

        const user = this.authService.currentUserValue;
        this.userName = user?.nombre_usuario || 'Usuario';
        this.userRole = user?.rol || '';

        // Check for ID
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.isEditMode = true;
            this.cotizacionId = +id;
            this.loadCotizacion(this.cotizacionId);
        }
    }

    loadCotizacion(id: number): void {
        this.loading = true;
        this.cotizacionesService.getById(id).subscribe({
            next: (data) => {
                this.loading = false;
                // Patch form
                this.form.patchValue({
                    cliente_id: data.cliente_id,
                    obra_id: data.obra_id,
                    direccion_obra: data.obra_id ? '' : (data as any).direccion_obra, // Handle address mapping
                    contacto_nombre: (data.cliente as any)?.contacto_nombre || '', // Fallback or from relation
                    fecha_emision: data.fecha_emision ? data.fecha_emision.split('T')[0] : '',
                    fecha_vigencia: data.fecha_vigencia ? data.fecha_vigencia.split('T')[0] : '',
                    iva: data.iva,
                    requiere_factura: data.requiere_factura,
                    validez_dias: 30, // Default or from DB?
                    // ... other fields if they exist in Cotizacion entity
                });

                // If special handling for Obra/Address is needed, do it here
                if (data.obra_id) {
                    // Pre-fill works selector?
                    // this.onClienteChange(); // Load works first?
                }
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



    cargarClientes(): void {
        // En una implementación real, esto vendría del servicio de clientes
        this.http.get<any>('http://localhost:3000/api/v1/clients').subscribe({
            next: (response) => {
                this.clientes = response.data || [];
            },
            error: (err) => {
                console.error('Error cargando clientes reales', err);
                this.error = 'No se pudieron cargar los clientes. Por favor intente recargar la página.';
                this.clientes = [];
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
                    this.router.navigate(['/cotizaciones', cotizacion.id]);
                },
                error: (err) => {
                    this.loading = false;
                    console.error('Error creating cotizacion:', err);
                    this.error = err.error?.message || 'Error al crear la cotización';
                    if (Array.isArray(err.error?.message)) {
                        this.error = err.error.message.join(', ');
                    }
                }
            });
        }
    }

    cancelar(): void {
        this.router.navigate(['/cotizaciones']);
    }

    private getFechaHoy(): string {
        const hoy = new Date();
        return hoy.toISOString().split('T')[0];
    }

    private getFechaVigencia(): string {
        const hoy = new Date();
        hoy.setDate(hoy.getDate() + 30);
        return hoy.toISOString().split('T')[0];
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
}
