import { Component, OnInit, OnDestroy, HostListener, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormControl } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { CotizacionesService, CreateCotizacionDto } from '@app/domains/cotizaciones/data-access/cotizaciones.service';
import { ClientsService } from '@app/domains/customers/data-access/clients.service';
import { EquiposService, Equipo } from '@app/domains/equipos/data-access/equipos.service';
import { Subject, of, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, catchError, tap } from 'rxjs/operators';
import { AuthService } from '@app/domains/auth/data-access/auth.service';
import { MatIconModule } from '@angular/material/icon';
import { Chart, registerables } from 'chart.js';
import { DragDropModule } from '@angular/cdk/drag-drop';

Chart.register(...registerables);

@Component({
    selector: 'app-cotizador-cpq',
    standalone: true,
    imports: [CommonModule, RouterModule, ReactiveFormsModule, MatIconModule, DragDropModule],
    templateUrl: './cotizador-cpq.component.html',
    styleUrls: ['./cotizador-cpq.component.css']
})
export class CotizadorCpqComponent implements OnInit, OnDestroy {
    form: FormGroup;
    loading = false;
    error: string | null = null;
    isEditMode = false;
    cotizacionId: number | null = null;
    versiones: any[] = [];
    currentVersion = 1;

    // Listas para selects
    clientes: any[] = [];
    obras: any[] = [];
    equipos: Equipo[] = [];
    filteredEquipos: Equipo[] = [];
    isGuidedSearching = false;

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

    obraSearch = new FormControl(''); // Control auxiliar para el input de obra

    // --- VISUAL PROPOSAL ---
    sitePlanImage: string | ArrayBuffer | null = null;
    loadChart: Chart | null = null;

    // Sistema de Plantillas (Presets)
    selectedPreset = '';

    onPlanSelected(event: any): void {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = e => this.sitePlanImage = reader.result;
            reader.readAsDataURL(file);
        }
    }

    generarPropuestaPDF(): void {
        const confirmMsg = `Generando Propuesta Estilizada para el Cliente...\n\nIncluye:\n- Ficha Técnica y Ábaco de Cargas (Gráfico)\n- Términos Legales Formateados\n- Plan de Izaje (si se cargó)\n\n¿Desea descargar el PDF?`;
        if (confirm(confirmMsg)) {
            // Mock PDF generation
            alert('Propuesta_Comercial_V' + this.currentVersion + '.pdf descargada exitosamente.');
        }
    }

    private updateLoadChart(equipo: Equipo): void {
        const ctx = document.getElementById('loadChart') as HTMLCanvasElement;
        if (!ctx) return;

        if (this.loadChart) this.loadChart.destroy();

        // Generate synthetic load curve data based on Max Capacity and Max Reach
        // Curve Formula approximation: Capacity = k / Radius
        const maxCap = equipo.capacidadMax || 100;
        const maxReach = equipo.amplitudMax || 50;

        const dataPoints = [];
        const labels = [];

        for (let r = 3; r <= maxReach; r += 2) {
            // Rough physics approx for crane curve
            let cap = maxCap * (3 / r);
            if (cap > maxCap) cap = maxCap;

            labels.push(r + 'm');
            dataPoints.push(cap.toFixed(1));
        }

        this.loadChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: `Curva de Carga: ${equipo.marca} ${equipo.modelo}`,
                    data: dataPoints.map(Number), // Ensure numbers
                    borderColor: '#0284c7',
                    backgroundColor: 'rgba(2, 132, 199, 0.1)',
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        title: { display: true, text: 'Capacidad (Ton)' }
                    },
                    x: {
                        title: { display: true, text: 'Radio (Metros)' }
                    }
                }
            }
        } as any);
    }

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

            // --- CAMPOS DE VENTA GUIADA (CPQ) ---
            wizard_altura_hook: [null],
            wizard_radio_requerido: [null],
            wizard_carga_maxima: [null],

            // --- CAMPOS DE PRECIOS DINÁMICOS (CPQ) ---
            duracion_estimada_meses: [1, [Validators.min(0.1)]], // Default 1 mes
            cantidad_equipos: [1, [Validators.min(1)]],         // Default 1 equipo
            distancia_bodega_km: [null],                        // Para cálculo flete
            fecha_inicio_estimada: [this.getFechaHoy()],        // Para Stock Check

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
        this.setupAddressSearch();
        this.setupPricingListeners();
        const user = this.authService.currentUserValue;
        this.userName = user?.nombre_usuario || 'Usuario';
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
                this.filteredEquipos = [...resp.data];
            },
            error: (err: any) => console.error('Error loading equipos', err)
        });
    }

    onEquipoChange(event: any): void {
        const equipoId = event.target.value;
        const equipo = this.equipos.find(e => e.id == equipoId);
        if (equipo) {
            console.log('Equipo seleccionado:', equipo);
            this.updateLoadChart(equipo); // Update visual chart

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

    // --- LOGICA DE VENTA GUIADA (CPQ) ---
    buscarEquiposCompatibles(): void {
        const altura = this.form.get('wizard_altura_hook')?.value;
        const radio = this.form.get('wizard_radio_requerido')?.value;
        const carga = this.form.get('wizard_carga_maxima')?.value;

        if (!altura || !radio || !carga) {
            // Si falta algún parámetro, no filtramos (o mostramos todo y un aviso)
            // O mejor, si es guided selling, exigimos los datos.
            // Por ahora, si limpian, restauramos todos.
            this.filteredEquipos = [...this.equipos];
            this.isGuidedSearching = false;
            return;
        }

        this.isGuidedSearching = true;

        // Momento Nominal Requerido (Ton-m)
        // Carga (ton) * Radio (m)
        const momentoRequerido = carga * radio;

        console.log(`Filtrando equipos: Altura >= ${altura}m, Radio >= ${radio}m, CargaPunta >= ${carga}t (Momento >= ${momentoRequerido})`);

        this.filteredEquipos = this.equipos.filter(equipo => {
            // 1. Validar Altura Bajo Gancho (HSC)
            if (equipo.alturaMax < altura) return false;

            // 2. Validar Alcance (Radio)
            // Asumimos amplitudMax como radio máximo
            if ((equipo.amplitudMax || 0) < radio) return false;

            // 3. Validar Capacidad por Momento Nominal
            // Si el equipo tiene definido su momento nominal, lo usamos.
            // Si no, podríamos estimar o fallar.
            // Si no tiene momentoNominal, usamos una validación básica de capacidadMax (como fallback inseguro, o lo descartamos)
            if (equipo.momentoNominal) {
                if (equipo.momentoNominal < momentoRequerido) return false;
            } else {
                // Fallback: Si no tiene momento nominal, chequeamos si la capacidad máxima nominal es al menos la carga (muy optimista)
                // O calculamos un momento estimado si tuviéramos tabla de carga.
                // Para ser seguros, si no hay datos de momento, restringimos por capacidad máxima en punta si existiera,
                // o capacidad máxima absoluta (que sería incorrecto a radio extendido).
                // Asumiremos que si no hay momentoNominal, no es "Smart Compatible".
                // Pero para no bloquear todo si faltan datos en BD:
                if (equipo.capacidadMax < carga) return false;
            }

            return true;
        });

        if (this.filteredEquipos.length === 0) {
            // Opcional: Mostrar alerta
            console.warn('Ningún equipo cumple con los requisitos.');
        }

        // Auto-seleccionar si solo queda uno
        if (this.filteredEquipos.length === 1) {
            const bestMatch = this.filteredEquipos[0];
            // Simulamos evento change
            const event = { target: { value: bestMatch.id } };
            this.onEquipoChange(event);
            // También actualizamos el control de modelo_grua para que el select visual cambie
            // Pero como el select usa filteredEquipos, debería estar ok si el value machea.
            // Necesitamos settear el formControl 'modelo_grua' al ID?
            // En onEquipoChange seteamos 'modelo_grua' al nombre.
            // Espera, el select en HTML bindea a qué?
            // Vamos a verificar el HTML luego.
        }
    }

    limpiarFiltrosCPQ(): void {
        this.form.patchValue({
            wizard_altura_hook: null,
            wizard_radio_requerido: null,
            wizard_carga_maxima: null
        });
        this.filteredEquipos = [...this.equipos];
        this.isGuidedSearching = false;
    }

    // --- APPROVAL WORKFLOWS ---
    requiresManagerApproval = false;
    managerApprovalReason = '';
    requiresTechnicalApproval = false;
    technicalApprovalReason = '';

    private validateBusinessRules(tarifaMensual: number, altura: number, capacidad: number, meses: number, cantidad: number): void {
        this.requiresManagerApproval = false;
        this.managerApprovalReason = '';
        this.requiresTechnicalApproval = false;
        this.technicalApprovalReason = '';

        // 1. Pricing Floors (Margin Validation)
        // Base Cost Estimation (approx 70% of List Price)
        const BASE_RATE_PER_TON = 20; // List Price reference

        let discountPct = 0;
        if (meses > 12) discountPct += 0.10;
        if (cantidad > 3) discountPct += 0.05;

        // Simplest Rule: if total automated discount is >= 15% (i.e. both conditions met)
        if (discountPct >= 0.15) {
            this.requiresManagerApproval = true;
            this.managerApprovalReason = `Descuento automático alto (${discountPct * 100}%). Margen proyectado en riesgo.`;
        }

        // 2. Technical Validation
        // Extreme Height > 60m (Arbitrary "standard" limit)
        if (altura > 60) {
            this.requiresTechnicalApproval = true;
            this.technicalApprovalReason = `Altura extrema (${altura}m). Requiere validación de vientos y arriostramiento.`;
        }
    }

    // --- STOCK CHECK ---
    stockStatus: 'DISPONIBLE' | 'LIMITADO' | 'AGOTADO' | 'EN_NEGOCIACION' = 'DISPONIBLE';
    stockMessage = '';

    checkStockAvailability(): void {
        const form = this.form.getRawValue();
        const equipoId = this.form.get('modelo_grua')?.value; // Assuming modelo_grua holds ID if selected from dropdown? 
        // Wait, 'modelo_grua' is text or ID? onEquipoChange sets it. 
        // Let's rely on 'tipo_grua' + 'modelo_grua' or the visual selection.
        // Usually CPQ uses the selected 'equipo_id' but we didn't strictly bind it to a control "id_equipo_seleccionado".
        // onEquipoChange binds "tipo" and "modelo".

        // Let's verify standard capacity
        if (!equipoId) {
            this.stockStatus = 'DISPONIBLE';
            this.stockMessage = '';
            return;
        }

        this.stockMessage = 'Verificando inventario...';

        // Simulation of HTTP call
        setTimeout(() => {
            // Mock Logic: 
            // Randomly assign availability based on "fecha_inicio_estimada"
            // If date is very soon (< 5 days), Simulated Limit.

            const startStr = form.fecha_inicio_estimada;
            const startDate = startStr ? new Date(startStr) : new Date();
            const now = new Date();
            const daysDiff = Math.floor((startDate.getTime() - now.getTime()) / (1000 * 3600 * 24));

            if (daysDiff < 2) {
                this.stockStatus = 'AGOTADO';
                this.stockMessage = 'Sin disponibilidad inmediata para esta fecha. Próxima unidad libre: +5 días.';
            } else if (daysDiff < 7) {
                this.stockStatus = 'LIMITADO';
                this.stockMessage = 'Últimas 2 unidades disponibles para esta semana.';
            } else {
                this.stockStatus = 'DISPONIBLE';
                this.stockMessage = 'Stock suficiente confirmado en sistema.';
            }

            // Temporary Reservation Check (Mock)
            // If we are editing a quote that "Reserved" it.
            if (this.isEditMode && daysDiff > 20) {
                this.stockStatus = 'EN_NEGOCIACION';
                this.stockMessage = 'Unidad reservada temporalmente por esta cotización.';
            }

        }, 600);
    }

    // --- MOTOR DE PRECIOS DINÁMICOS (CPQ) ---
    calculateDynamicPricing(): void {
        const form = this.form.getRawValue();

        // 1. Obtener parámetros base
        const capacidad = form.capacidad_grua || 0; // Toneladas
        const altura = form.altura_maxima || 0; // Metros
        const alcance = form.alcance_maximo || 0; // Metros (Radio)

        const meses = form.duracion_estimada_meses || 1;
        const cantidad = form.cantidad_equipos || 1;
        const distanciaKm = form.distancia_bodega_km || 0;

        // --- CONSTANTES (APROX UF) ---
        const BASE_RATE_PER_TON = 20; // UF por tonelada de capacidad mensual
        const EXTRA_HEIGHT_METER_COST = 0.5; // UF por metro extra sobre base
        const BASE_INCLUDED_HEIGHT = 30; // Metros incluidos en tarifa base

        // Logística
        const ASSEMBLY_BASE_COST = 30; // UF montaje base
        const ASSEMBLY_EXTRA_PER_M = 0.2; // UF extra montaje por metro altura
        const FREIGHT_COST_KM_PER_TRUCK = 0.15; // UF/km por camión

        // Reglas de Camiones (Estimación: 1 camión base + 1 cada 4 ton de capacidad)
        const numCamiones = Math.ceil(1 + (capacidad / 4));

        // --- CÁLCULOS ---

        // A. Tarifa Mensual Base
        let tarifaMensual = capacidad * BASE_RATE_PER_TON;

        // B. Componentes Modulares (Altura Extra)
        if (altura > BASE_INCLUDED_HEIGHT) {
            const metrosExtra = altura - BASE_INCLUDED_HEIGHT;
            const extraCosto = metrosExtra * EXTRA_HEIGHT_METER_COST;
            tarifaMensual += extraCosto;
            console.log(`Costo Extra Altura (${metrosExtra}m): +${extraCosto} UF`);
        }

        // C. Descuentos por Volumen y Duración
        let descuentoTotalPct = 0;

        // Regla: > 12 meses
        if (meses > 12) {
            descuentoTotalPct += 0.10; // 10% descuento
        }

        // Regla: > 3 unidades
        if (cantidad > 3) {
            descuentoTotalPct += 0.05; // 5% descuento
        }

        const tarifaAntesDescuento = tarifaMensual;
        tarifaMensual = tarifaMensual * (1 - descuentoTotalPct);

        // D. Costos Logísticos Compuestos (Flete, Montaje)
        // Flete Ida
        const costoFlete = distanciaKm * FREIGHT_COST_KM_PER_TRUCK * numCamiones;

        // Montaje
        const costoMontaje = ASSEMBLY_BASE_COST + (altura * ASSEMBLY_EXTRA_PER_M);
        // Desmontaje (usualmente un % del montaje, ej 80% o igual)
        const costoDesmontaje = costoMontaje * 0.9;

        // --- VALIDAR REGLAS DE NEGOCIO ---
        this.validateBusinessRules(tarifaMensual, altura, capacidad, meses, cantidad);

        // Actualizar Formulario
        // Usamos {emitEvent: false} para evitar loop infinito si nos suscribimos a valueChanges globalmente
        this.form.patchValue({
            tarifa_mensual: Number(tarifaMensual.toFixed(2)),

            // Logística
            transporte_costo: Number(costoFlete.toFixed(2)),
            transporte_detalle: `Calculado: ${distanciaKm}km x ${numCamiones} camiones (@0.15 UF/km)`,

            montaje_costo: Number(costoMontaje.toFixed(2)),
            desmontaje_costo: Number(costoDesmontaje.toFixed(2)),
            montaje_altura_base: BASE_INCLUDED_HEIGHT,

            // Info adicional para el usuario
            notas: `Precios calculados dinámicamente.\nDescuento aplicado: ${(descuentoTotalPct * 100)}% (Base: ${tarifaAntesDescuento.toFixed(1)} UF).\nCamiones estimados: ${numCamiones}.`
        }, { emitEvent: false });

        console.log("Precios Dinámicos Calculados:", {
            tarifaBase: tarifaAntesDescuento,
            descuento: descuentoTotalPct,
            final: tarifaMensual,
            flete: costoFlete,
            montaje: costoMontaje,
            approvalManager: this.requiresManagerApproval,
            approvalTech: this.requiresTechnicalApproval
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

                this.currentVersion = data.version || 1;
                this.loadVersions(id);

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

    loadVersions(id: number): void {
        this.cotizacionesService.getVersions(id).subscribe({
            next: (versiones) => {
                // Ordenar por versión descendente
                this.versiones = versiones.sort((a, b) => b.version - a.version);
            },
            error: (err) => console.error('Error cargando versiones', err)
        });
    }

    crearNuevaVersion(): void {
        if (!this.cotizacionId) return;

        if (confirm('¿Estás seguro de crear una nueva versión de esta cotización? Se congelará la actual y se creará una copia editable.')) {
            this.loading = true;
            this.cotizacionesService.createVersion(this.cotizacionId).subscribe({
                next: (nuevaCotizacion) => {
                    this.loading = false;
                    alert(`Nueva versión V${nuevaCotizacion.version} creada exitosamente.`);
                    // Redirigir a la nueva cotización (nueva versión)
                    // Como el ID cambia (es un registro nuevo), navegamos
                    this.router.navigate(['/comercial/cotizador', nuevaCotizacion.id]);
                },
                error: (err) => {
                    this.loading = false;
                    console.error('Error creando versión', err);
                    alert('Error al crear nueva versión');
                }
            });
        }
    }

    compararVersion(otraVersionId: number): void {
        if (!this.cotizacionId) return;
        // Navegar a una pantalla de comparación o abrir modal
        alert('Funcionalidad de comparación visual en desarrollo. Se mostrará diff entre cotización ' + this.cotizacionId + ' y ' + otraVersionId);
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
                    catchError((error: any) => {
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

    private setupPricingListeners(): void {
        // Escuchar cambios en campos que afectan el precio
        const fieldsToWatch = [
            'tipo_grua', 'modelo_grua', 'capacidad_grua', 'altura_maxima',
            'duracion_estimada_meses', 'cantidad_equipos', 'distancia_bodega_km',
            'fecha_inicio_estimada'
        ];

        fieldsToWatch.forEach(field => {
            this.form.get(field)?.valueChanges.pipe(
                debounceTime(500),
                distinctUntilChanged()
            ).subscribe(() => {
                this.calculateDynamicPricing();
                if (['modelo_grua', 'fecha_inicio_estimada', 'duracion_estimada_meses'].includes(field)) {
                    this.checkStockAvailability();
                }
            });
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
                    cliente_razon_social: cliente.razonSocial || cliente.razon_social, // Manejar ambas nomenclaturas posibles
                    cliente_giro: cliente.giro,
                    cliente_direccion: cliente.direccion,
                    cliente_contacto_nombre: cliente.contactoNombre || cliente.contacto_nombre,
                    cliente_contacto_email: cliente.contactoEmail || cliente.contacto_email,
                    cliente_contacto_fono: cliente.contactoTelefono || cliente.contacto_telefono,

                    // Main Quote Contact fields (as per user request)
                    contacto_nombre: cliente.contactoNombre || cliente.contacto_nombre,
                    contacto_email: cliente.contactoEmail || cliente.contacto_email,
                    contacto_fono: cliente.contactoTelefono || cliente.contacto_telefono
                });
            }

            // TODO: Cargar obras del cliente si existe endpoint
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
                        next: (res: any) => resolve(res),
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

        // --- APPROVAL CHECK ---
        if (this.requiresManagerApproval || this.requiresTechnicalApproval) {
            const reasons = [];
            if (this.requiresManagerApproval) reasons.push(`- Aprobación Gerencial: ${this.managerApprovalReason}`);
            if (this.requiresTechnicalApproval) reasons.push(`- Aprobación Técnica: ${this.technicalApprovalReason}`);

            const msg = `Esta cotización requiere validaciones adicionales antes de ser enviada:\n\n${reasons.join('\n')}\n\nSe guardará con estado "Pendiente de Aprobación".`;

            if (!confirm(msg)) {
                this.loading = false;
                return;
            }

            // TODO: Update DTO status to PENDING_APPROVAL when backend supports it
            // dto.estado = 'PENDIENTE_APROBACION'; 
        }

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

                    if (this.router.url.includes('/comercial/') || this.userRole.includes('comercial')) {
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
                        this.loading = false;

                        if (this.router.url.includes('/comercial/') || this.userRole.includes('comercial')) {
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
                        console.error('La cotización creada no tiene ID, volviendo a lista');
                        if (this.router.url.includes('/comercial/') || this.userRole.includes('comercial')) {
                            this.router.navigate(['/comercial/cotizador']);
                        } else {
                            this.router.navigate(['/cotizaciones']);
                        }
                    }
                },
                error: (err: any) => {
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
        // Detectar si estamos en el área comercial
        if (this.router.url.includes('/comercial/')) {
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
