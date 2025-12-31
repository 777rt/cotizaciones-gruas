import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormControl } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { CotizacionesService, CreateCotizacionDto } from '../../data-access/cotizaciones.service';
import { ClientsService } from '@app/domains/customers/data-access/clients.service';
import { CuentasService, Cuenta } from '@app/domains/customers/data-access/cuentas.service';
import { EquiposService, Equipo } from '@app/domains/equipos/data-access/equipos.service';
import { Subject, of, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, catchError, tap } from 'rxjs/operators';
import { AuthService } from '@app/domains/auth/data-access/auth.service';
import { MatIconModule } from '@angular/material/icon';
import { SidebarComponent } from '@app/domains/shared/ui-common/sidebar/sidebar.component';

@Component({
    selector: 'app-cotizacion-form',
    standalone: true,
    imports: [CommonModule, RouterModule, ReactiveFormsModule, MatIconModule, SidebarComponent],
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
    equipos: Equipo[] = [];

    // Archivos
    selectedFiles: File[] = [];
    isUploadingFiles = false;

    // Buscador de Direcciones
    addressSuggestions: any[] = [];
    isSearchingAddress = false;
    private searchSubject = new Subject<string>();
    private searchSubscription?: Subscription;

    // Sidebar
    sidebarOpen = false;
    userName = '';
    userRole = '';
    isCommercialArea = false; // Detecta si estamos en el área comercial

    obraSearch = new FormControl(''); // Control auxiliar para el input de obra

    // Sistema de Plantillas (Presets)
    selectedPreset = '';

    readonly PRESETS: Record<string, any> = {
        'ESTANDAR_OPERADOR': {
            nombre: 'Estándar con Operador (Más Común)',
            data: {
                tiempo_estimado_arriendo: '1 semana',
                validez_dias: 15,
                forma_pago: '30 días fecha factura',
                garantia: 'Cheque en garantía por valor comercial',

                // Técnica Check
                certificacion_maquina_vigente: true,

                // Logística
                transporte_plazo: '24 horas desde OC',
                transporte_regreso_incluido: true,
                montaje_tiempo_estimado: '4 horas',

                // Operador
                incluye_operador: true,
                operador_observaciones: 'Operador certificado con experiencia en izaje.',

                // Suministros
                combustible_incluido: false,
                combustible_observaciones: 'Equipo se entrega full y debe devolverse full.',
                energia_incluida: false,

                // Costos / Tarifas
                tarifa_diaria: null, // Dejar manual
                seguro_equipo_incluido: true,
                seguro_operador_incluido: true,
                seguro_responsabilidad_civil: 0.5, // UF

                // Responsabilidades
                resp_mantencion_preventiva: true,
                resp_repuestos_desgaste: true,
                resp_operador_haberes: true,
                resp_combustible_abastecimiento: true, // Cliente
                resp_permisos_obra: true, // Cliente
                resp_entrega_epp: false, // Cliente debe dar EPP específico obra? O proveedor basico? Usualmente proveedor da básico.

                // Formalización
                lugar_emision: 'Santiago',
                vigencia_texto: 'Válido por 15 días corridos',
                clausula_arbitraje: 'Cualquier controversia será sometida a árbitro arbitrador designado por las partes.',
                exigencias_prevencion_riesgos: 'Charla de inducción obligatoria para el operador (cargo cliente tiempo perdido).'
            }
        },
        'ARRIENDO_SECO': {
            nombre: 'Arriendo Seco (Solo Máquina)',
            data: {
                tiempo_estimado_arriendo: '1 mes',
                forma_pago: 'Anticipado mes a mes',

                incluye_operador: false,
                operador_observaciones: 'Cliente aporta operador calificado con credencial vigente.',

                combustible_incluido: false,
                seguro_equipo_incluido: false, // Cliente debe asegurar o pagar prima
                seguro_operador_incluido: false,

                resp_mantencion_preventiva: true, // Proveedor usualmente mantiene
                resp_operador_haberes: false, // Cliente paga su operador
                resp_combustible_abastecimiento: true,
                resp_entrega_epp: true, // Cliente a su operador

                otros_cargos: 'Garantía por daños o siniestros deducible cargo cliente.'
            }
        },
        'FULL_SERVICE': {
            nombre: 'Servicio Full (Llavamanos)',
            data: {
                tiempo_estimado_arriendo: '1 mes',
                validez_dias: 30,

                incluye_operador: true,
                combustible_incluido: true,
                energia_incluida: true,
                seguro_equipo_incluido: true,
                seguro_operador_incluido: true,

                transporte_regreso_incluido: true,
                viaticos_cuadrilla: 0, // Incluidos

                resp_mantencion_preventiva: true,
                resp_repuestos_desgaste: true,
                resp_operador_haberes: true,
                resp_combustible_abastecimiento: false, // Proveedor abastece

                notas: 'Incluye servicio técnico en terreno 24/7 y camión de abastecimiento.'
            }
        }
    };

    get presetKeys(): string[] {
        return Object.keys(this.PRESETS);
    }

    constructor(
        private fb: FormBuilder,
        private cotizacionesService: CotizacionesService,
        private router: Router,
        private route: ActivatedRoute,
        private http: HttpClient,
        private authService: AuthService,
        private clientsService: ClientsService,
        private cuentasService: CuentasService,
        private equiposService: EquiposService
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
            requerimientos: [''], // Nuevo campo para etapa borrador

            // Legal
            moneda: ['UF'],
            revision_precios: [true],
            clausula_responsabilidad: [''],
            clausula_penalizaciones: [''],
            clausula_sustitucion: [''],

            // Campos técnicos del equipo
            tipo_grua: [''],
            modelo_grua: [''],
            capacidad_grua: [null],
            altura_maxima: [null],
            alcance_maximo: [null],
            alimentacion: [''],
            tipo_combustible: [''],
            potencia_nominal: [null],
            espacio_montaje: [''],
            anio_fabricacion: [null],
            antiguedad_equipo: [null],
            implementos_adicionales: [''],
            certificados_tecnicos: [''],

            // Información logística y operativa
            // Transporte
            transporte_costo: [null],
            transporte_plazo: [''],
            transporte_detalle: [''],
            transporte_regreso_incluido: [false],
            transporte_recargo_finde: [null],

            // Montaje y desmontaje
            montaje_costo: [null],
            desmontaje_costo: [null],
            montaje_tiempo_estimado: [''],
            montaje_altura_base: [null],
            montaje_recargo_altura: [null],
            montaje_recargo_finde: [null],
            viaticos_cuadrilla: [null],
            viaticos_dias: [null],

            // Operador
            incluye_operador: [false],
            operador_tarifa_diaria: [null],
            operador_tarifa_mensual: [null],
            operador_hora_extra_lv: [null],
            operador_hora_extra_finde: [null],
            operador_observaciones: [''],

            // Combustible y energía
            combustible_incluido: [false],
            combustible_observaciones: [''],
            energia_incluida: [false],

            // Desglose de Costos
            // Tarifas
            tarifa_diaria: [null],
            tarifa_semanal: [null],
            tarifa_mensual: [null],
            descuento_semanal: [null],
            descuento_mensual: [null],

            // Horas extra
            hora_extra_lv: [null],
            hora_extra_sabado: [null],
            hora_extra_domingo_festivo: [null],
            tarifa_sabado_manana: [null],
            recargo_nocturno: [null],
            recargo_festivo: [null],

            // Seguros
            seguro_equipo_incluido: [true],
            seguro_operador_incluido: [true],
            seguro_responsabilidad_civil: [null],
            seguro_observaciones: [''],

            // Extras
            combustible_costo_estimado: [null],
            combustible_consumo_diario: [null],
            generador_electrico_costo: [null],

            // Imprevistos
            permite_reajuste_tarifa: [false],
            recargo_altura_extra: [null],
            metros_altura_extra: [null],
            clausula_reajuste: [''],
            otros_cargos: [''],

            // Datos Facturación y Legales
            // Proveedor
            proveedor_razon_social: ['Grúas Torres SPA'], // Valor por defecto
            proveedor_rut: ['76.123.456-7'],
            proveedor_giro: ['Arriendo de Maquinaria'],
            proveedor_direccion: ['Av. Industrial 1234, Santiago'],
            proveedor_telefono: ['+56 2 2345 6789'],
            proveedor_email: ['contacto@gruastorres.cl'],

            // Cliente Snapshot
            cliente_rut: [''],
            cliente_razon_social: [''],
            cliente_giro: [''],
            cliente_direccion: [''],
            cliente_contacto_nombre: [''],
            cliente_contacto_email: [''],
            cliente_contacto_fono: [''],

            // Comercial
            valores_incluyen_iva: [false],
            cuenta_bancaria_datos: ['Banco Estado, Cta Cte 123456789, RUT 76.123.456-7'],
            condiciones_pago_detalle: [''],
            orden_compra_cliente: [''],

            // Legales Extra
            clausula_arbitraje: [''],
            clausula_fuerza_mayor: [''],
            vigencia_texto: ['Válido por 30 días'],

            // Seguridad y Responsabilidades
            certificacion_maquina_vigente: [true],
            plan_montaje_incluido: [false],
            revision_estructural_terreno: [false],
            certificaciones_adicionales: [''],

            // Matriz Responsabilidades
            resp_mantencion_preventiva: [true],
            resp_repuestos_desgaste: [true],
            resp_operador_haberes: [true],

            resp_combustible_abastecimiento: [true],
            resp_permisos_obra: [true],
            resp_entrega_epp: [false],
            resp_examenes_induccion: [true],


            exigencias_prevencion_riesgos: [''],
            condiciones_entrega_segura: [''],

            // Formalización
            lugar_emision: ['Santiago'],
            firma_proveedor_nombre: ['Juan Pérez'], // Se podría tomar del usuario logueado
            firma_proveedor_cargo: ['Ejecutivo Comercial'],
            firma_proveedor_imagen_url: [''],

            // Aceptación Cliente (opcional al crear)
            firma_cliente_nombre: [''],
            firma_cliente_cargo: [''],
            firma_cliente_rut: [''],
            firma_cliente_fecha: [null],
            firma_cliente_comentario: ['']
        });
    }

    applyPreset(presetKey: string): void {
        this.selectedPreset = presetKey;
        const preset = this.PRESETS[presetKey];
        if (preset && preset.data) {
            console.log('Aplicando preset:', preset.nombre);
            // Hacer patchValue solo de los campos definidos en el preset
            // Preservando los datos del cliente/obra que ya se hayan seleccionado
            this.form.patchValue(preset.data);
        }
    }

    ngOnInit(): void {
        // Detectar si estamos en el área comercial
        this.isCommercialArea = this.router.url.includes('/comercial/');

        this.setupAddressSearch();
        const user = this.authService.currentUserValue;
        this.userName = user?.nombreUsuario || 'Usuario';
        this.userRole = user?.rol || '';

        this.loadEquiposList();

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

    loadEquiposList(): void {
        this.equiposService.findAll(1, 1000).subscribe({ // Load all for now
            next: (resp) => {
                this.equipos = resp.data;
            },
            error: (err: any) => console.error('Error loading equipos', err)
        });
    }

    onEquipoChange(event: any): void {
        const equipoId = event.target.value;
        const equipo = this.equipos.find(e => e.id == equipoId);
        if (equipo) {
            console.log('Equipo seleccionado:', equipo);

            // Calcular antigüedad
            let antiguedad = null;
            if (equipo.anioFabricacion) {
                const currentYear = new Date().getFullYear();
                antiguedad = currentYear - equipo.anioFabricacion;
            }

            this.form.patchValue({
                tipo_grua: equipo.tipo,
                modelo_grua: equipo.modelo || equipo.nombre,
                capacidad_grua: equipo.capacidadMax,
                altura_maxima: equipo.alturaMax,
                alcance_maximo: equipo.amplitudMax,

                // Nuevos campos mapeados
                alimentacion: equipo.alimentacion,
                tipo_combustible: equipo.tipoCombustible,
                potencia_nominal: equipo.potenciaNominal,
                espacio_montaje: equipo.espacioMontaje,
                anio_fabricacion: equipo.anioFabricacion,
                antiguedad_equipo: antiguedad
            });
        }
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
                    garantia: data.garantia,
                    notas: data.notas,
                    requerimientos: data.requerimientos,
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

                    // Campos técnicos del equipo
                    tipo_grua: data.tipo_grua,
                    modelo_grua: data.modelo_grua,
                    capacidad_grua: data.capacidad_grua,
                    altura_maxima: data.altura_maxima,
                    alcance_maximo: data.alcance_maximo,
                    alimentacion: data.alimentacion,
                    tipo_combustible: data.tipo_combustible,
                    potencia_nominal: data.potencia_nominal,
                    espacio_montaje: data.espacio_montaje,
                    anio_fabricacion: data.anio_fabricacion,
                    antiguedad_equipo: data.antiguedad_equipo,
                    implementos_adicionales: data.implementos_adicionales,
                    certificados_tecnicos: data.certificados_tecnicos,

                    // Información logística y operativa
                    transporte_costo: data.transporte_costo,
                    transporte_plazo: data.transporte_plazo,
                    transporte_detalle: data.transporte_detalle,
                    transporte_regreso_incluido: data.transporte_regreso_incluido,
                    transporte_recargo_finde: data.transporte_recargo_finde,
                    montaje_costo: data.montaje_costo,
                    desmontaje_costo: data.desmontaje_costo,
                    montaje_tiempo_estimado: data.montaje_tiempo_estimado,
                    montaje_altura_base: data.montaje_altura_base,
                    montaje_recargo_altura: data.montaje_recargo_altura,
                    montaje_recargo_finde: data.montaje_recargo_finde,
                    viaticos_cuadrilla: data.viaticos_cuadrilla,
                    viaticos_dias: data.viaticos_dias,
                    incluye_operador: data.incluye_operador,
                    operador_tarifa_diaria: data.operador_tarifa_diaria,
                    operador_tarifa_mensual: data.operador_tarifa_mensual,
                    operador_hora_extra_lv: data.operador_hora_extra_lv,
                    operador_hora_extra_finde: data.operador_hora_extra_finde,
                    operador_observaciones: data.operador_observaciones,
                    combustible_incluido: data.combustible_incluido,
                    combustible_observaciones: data.combustible_observaciones,
                    energia_incluida: data.energia_incluida,

                    // Desglose de costos
                    tarifa_diaria: data.tarifa_diaria,
                    tarifa_semanal: data.tarifa_semanal,
                    tarifa_mensual: data.tarifa_mensual,
                    descuento_semanal: data.descuento_semanal,
                    descuento_mensual: data.descuento_mensual,
                    hora_extra_lv: data.hora_extra_lv,
                    hora_extra_sabado: data.hora_extra_sabado,
                    hora_extra_domingo_festivo: data.hora_extra_domingo_festivo,
                    tarifa_sabado_manana: data.tarifa_sabado_manana,
                    recargo_nocturno: data.recargo_nocturno,
                    recargo_festivo: data.recargo_festivo,
                    seguro_equipo_incluido: data.seguro_equipo_incluido,
                    seguro_operador_incluido: data.seguro_operador_incluido,
                    seguro_responsabilidad_civil: data.seguro_responsabilidad_civil,
                    seguro_observaciones: data.seguro_observaciones,
                    combustible_costo_estimado: data.combustible_costo_estimado,
                    combustible_consumo_diario: data.combustible_consumo_diario,
                    generador_electrico_costo: data.generador_electrico_costo,
                    permite_reajuste_tarifa: data.permite_reajuste_tarifa,
                    recargo_altura_extra: data.recargo_altura_extra,
                    metros_altura_extra: data.metros_altura_extra,
                    clausula_reajuste: data.clausula_reajuste,
                    otros_cargos: data.otros_cargos,

                    // Datos Facturación y Legales
                    proveedor_razon_social: data.proveedor_razon_social,
                    proveedor_rut: data.proveedor_rut,
                    proveedor_giro: data.proveedor_giro,
                    proveedor_direccion: data.proveedor_direccion,
                    proveedor_telefono: data.proveedor_telefono,
                    proveedor_email: data.proveedor_email,
                    cliente_rut: data.cliente_rut,
                    cliente_razon_social: data.cliente_razon_social,
                    cliente_giro: data.cliente_giro,
                    cliente_direccion: data.cliente_direccion,
                    cliente_contacto_nombre: data.cliente_contacto_nombre,
                    cliente_contacto_email: data.cliente_contacto_email,
                    cliente_contacto_fono: data.cliente_contacto_fono,
                    valores_incluyen_iva: data.valores_incluyen_iva,
                    cuenta_bancaria_datos: data.cuenta_bancaria_datos,
                    condiciones_pago_detalle: data.condiciones_pago_detalle,
                    orden_compra_cliente: data.orden_compra_cliente,
                    clausula_arbitraje: data.clausula_arbitraje,
                    clausula_fuerza_mayor: data.clausula_fuerza_mayor,
                    vigencia_texto: data.vigencia_texto,

                    // Seguridad y Responsabilidades
                    certificacion_maquina_vigente: data.certificacion_maquina_vigente,
                    plan_montaje_incluido: data.plan_montaje_incluido,
                    revision_estructural_terreno: data.revision_estructural_terreno,
                    certificaciones_adicionales: data.certificaciones_adicionales,
                    resp_mantencion_preventiva: data.resp_mantencion_preventiva,
                    resp_repuestos_desgaste: data.resp_repuestos_desgaste,
                    resp_operador_haberes: data.resp_operador_haberes,
                    resp_combustible_abastecimiento: data.resp_combustible_abastecimiento,
                    resp_permisos_obra: data.resp_permisos_obra,
                    resp_entrega_epp: data.resp_entrega_epp,
                    resp_examenes_induccion: data.resp_examenes_induccion,
                    exigencias_prevencion_riesgos: data.exigencias_prevencion_riesgos,
                    condiciones_entrega_segura: data.condiciones_entrega_segura,

                    // Formalización
                    lugar_emision: data.lugar_emision,
                    firma_proveedor_nombre: data.firma_proveedor_nombre,
                    firma_proveedor_cargo: data.firma_proveedor_cargo,
                    firma_proveedor_imagen_url: data.firma_proveedor_imagen_url,
                    firma_cliente_nombre: data.firma_cliente_nombre,
                    firma_cliente_cargo: data.firma_cliente_cargo,
                    firma_cliente_rut: data.firma_cliente_rut,
                    firma_cliente_fecha: data.firma_cliente_fecha ? String(data.firma_cliente_fecha).split('T')[0] : '',
                    firma_cliente_comentario: data.firma_cliente_comentario
                });
            },
            error: (err: any) => {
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

                // Usar el endpoint del backend como proxy para evitar problemas de CORS
                const url = `http://localhost:3000/api/v1/geocoding/search?q=${encodeURIComponent(query)}`;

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
            error: (err: any) => {
                console.error('Error cargando clientes', err);
                this.error = 'No se pudieron cargar los clientes.';
                if (callback) callback(); // Proceed anyway?
            }
        });
    }

    onClienteChange(): void {
        const clienteId = this.form.get('cliente_id')?.value;
        if (clienteId) {
            // Buscar el cliente seleccionado en la lista
            // Nota: clienteId puede ser string o number dependiendo del select
            const cliente = this.clientes.find(c => c.id == clienteId);

            if (cliente) {
                console.log('Cliente seleccionado para snapshot:', cliente);
                // Pre-llenar datos de facturación (snapshot)
                this.form.patchValue({
                    // Snapshot fields
                    cliente_rut: cliente.rut,
                    cliente_razon_social: cliente.razonSocial || cliente.razon_social,
                    cliente_giro: cliente.giro,
                    cliente_direccion: cliente.direccion,
                    cliente_contacto_nombre: cliente.contactoNombre || cliente.contacto_nombre,
                    cliente_contacto_email: cliente.contactoEmail || cliente.contacto_email,
                    cliente_contacto_fono: cliente.contactoTelefono || cliente.contacto_telefono,

                    // Main Quote Contact fields
                    contacto_nombre: cliente.contactoNombre || cliente.contacto_nombre,
                    contacto_email: cliente.contactoEmail || cliente.contacto_email,
                    contacto_fono: cliente.contactoTelefono || cliente.contacto_telefono
                });
            }

            // Cargar Obras/Cuentas del Cliente
            this.cuentasService.findAll(clienteId).subscribe({
                next: (cuentas) => {
                    this.obras = cuentas.map(c => ({
                        id: c.id,
                        nombre: c.nombreProyecto,
                        // Guardamos todo el objeto para usarlo después
                        data: c
                    }));
                    console.log('Cuentas cargadas:', this.obras);
                },
                error: (err: any) => console.error('Error cargando cuentas', err)
            });
        } else {
            this.obras = [];
        }
    }

    // Nuevo método para manejar selección de Obra
    onObraSelected(event: any): void {
        const obraNombre = event.target.value;
        const obraEncontrada = this.obras.find(o => o.nombre === obraNombre);

        if (obraEncontrada && obraEncontrada.data) {
            const cuenta = obraEncontrada.data as Cuenta;
            console.log('Obra seleccionada, rellenando datos:', cuenta);

            this.form.patchValue({
                obra_id: cuenta.id,
                direccion_obra: cuenta.direccionObra,
                // Si la obra tiene contactos específicos, usarlos. Si no, mantener los del cliente.
                contacto_nombre: cuenta.contactoAdminNombre || this.form.get('contacto_nombre')?.value,
                contacto_fono: cuenta.contactoAdminTelefono || this.form.get('contacto_fono')?.value,
                // contacto_email: no siempre está en Cuenta, mantenemos cliente

                // Rellenar datos técnicos en notas o requerimientos si es necesario?
                // Por ahora solo ubicación y contacto.
            });

            // Podríamos agregar notas sobre el terreno automáticamente
            if (cuenta.resistenciaTerreno || cuenta.potenciaElectrica) {
                const notasTecnicas = `[Datos de Obra]: Resistencia Suelo: ${cuenta.resistenciaTerreno || 'N/A'} ton/m2. Potencia: ${cuenta.potenciaElectrica || 'N/A'} kVA. Obstáculos: ${cuenta.obstaculos || 'Ninguno'}.`;

                const currentReq = this.form.get('requerimientos')?.value || '';
                if (!currentReq.includes('[Datos de Obra]')) {
                    this.form.patchValue({
                        requerimientos: currentReq ? currentReq + '\n' + notasTecnicas : notasTecnicas
                    });
                }
            }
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

    onFileSelected(event: any): void {
        const files: FileList = event.target.files;
        if (files) {
            for (let i = 0; i < files.length; i++) {
                this.selectedFiles.push(files[i]);
            }
        }
    }

    removeFile(index: number): void {
        this.selectedFiles.splice(index, 1);
    }

    async uploadFiles(cotizacionId: number): Promise<void> {
        if (this.selectedFiles.length === 0) return;

        this.isUploadingFiles = true;
        try {
            for (const file of this.selectedFiles) {
                // Manual Wrap for compatibility
                await new Promise((resolve, reject) => {
                    this.cotizacionesService.uploadArchivo(cotizacionId, file).subscribe({
                        next: (res) => resolve(res),
                        error: (err: any) => reject(err)
                    });
                });
            }
            console.log('Todos los archivos subidos correctamente');
            this.selectedFiles = []; // Clear queue
        } catch (error) {
            console.error('Error subiendo archivos:', error);
            // No bloqueamos el flujo principal
        } finally {
            this.isUploadingFiles = false;
        }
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

        // Helper function to clean empty values
        const cleanValue = (value: any) => {
            if (value === '' || value === null || value === 'null') {
                return undefined;
            }
            return value;
        };

        // Clean and prepare DTO
        const dto: any = {};
        Object.keys(formValue).forEach(key => {
            const value = cleanValue(formValue[key]);
            if (value !== undefined) {
                dto[key] = value;
            }
        });

        // Ensure required numeric fields are numbers
        if (dto.cliente_id) dto.cliente_id = Number(dto.cliente_id);
        if (dto.obra_id) dto.obra_id = Number(dto.obra_id);
        if (dto.iva) dto.iva = Number(dto.iva);
        if (dto.validez_dias) dto.validez_dias = Number(dto.validez_dias);

        console.log('Enviando DTO:', dto);

        if (this.isEditMode && this.cotizacionId) {
            // UDPATE
            this.cotizacionesService.update(this.cotizacionId, dto).subscribe({
                next: async (cotizacion) => {
                    // Subir archivos si hay nuevos
                    if (this.selectedFiles.length > 0) {
                        await this.uploadFiles(this.cotizacionId!);
                    }

                    this.loading = false;
                    console.log('Actualizado correctamente');

                    // Redirigir según el contexto
                    if (this.isCommercialArea) {
                        this.router.navigate(['/comercial/cotizador']);
                    } else {
                        this.router.navigate(['/cotizaciones']);
                    }
                },
                error: (err: any) => {
                    this.loading = false;
                    console.error('Error updating cotizacion:', err);
                    this.error = 'Error al actualizar la cotización';
                }
            });
        } else {
            // CREATE
            this.cotizacionesService.create(dto).subscribe({
                next: async (cotizacion) => {
                    console.log('Cotización creada:', cotizacion);

                    if (cotizacion && cotizacion.id) {
                        // Subir archivos
                        if (this.selectedFiles.length > 0) {
                            await this.uploadFiles(cotizacion.id);
                        }

                        this.loading = false;

                        // Redirigir según el contexto
                        if (this.isCommercialArea) {
                            this.router.navigate(['/comercial/cotizador']);
                        } else {
                            this.router.navigate(['/cotizaciones', cotizacion.id]).then(success => {
                                if (!success) {
                                    console.error('Fallo en navegación post-creación, redirigiendo a lista');
                                    this.router.navigate(['/cotizaciones']);
                                }
                            });
                        }
                    } else {
                        this.loading = false;
                        console.error('La cotización creada no tiene ID, volviendo a lista');

                        // Redirigir según el contexto
                        if (this.isCommercialArea) {
                            this.router.navigate(['/comercial/cotizador']);
                        } else {
                            this.router.navigate(['/cotizaciones']);
                        }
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
                        } else if (typeof err.error.message === 'object') {
                            this.error = 'Error detallado: ' + JSON.stringify(err.error.message);
                        } else {
                            this.error = err.error.message;
                        }
                    } else {
                        this.error = 'Error al crear la cotización. Ver consola para más detalles.';
                    }
                }
            });
        }
    }

    cancelar(): void {
        // Redirigir según el contexto
        if (this.isCommercialArea) {
            this.router.navigate(['/comercial/cotizador']);
        } else {
            this.router.navigate(['/cotizaciones']);
        }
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
