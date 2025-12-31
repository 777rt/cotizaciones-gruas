import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormControl } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSelectModule } from '@angular/material/select';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { CdkDragDrop, DragDropModule } from '@angular/cdk/drag-drop';
import { EquiposService, Equipo, EstadoEquipo } from '@app/domains/equipos/data-access/equipos.service';
import { ActividadesCrmService, ActividadCRM, RecordatorioAutomatico } from '@app/domains/cotizaciones/data-access/actividades-crm.service';
import { ActividadCrmDialogComponent } from '@app/domains/cotizaciones/ui-cotizaciones/actividad-crm-dialog/actividad-crm-dialog.component';
import { ContratosService, Contrato } from '@app/domains/contratos/data-access/contratos.service';
import { Subject, takeUntil, map, startWith, Observable, forkJoin } from 'rxjs';
import { FullCalendarModule } from '@fullcalendar/angular';
import { CalendarOptions } from '@fullcalendar/core';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';

interface TimelineEvent {
    id: number;
    equipoId: number;
    equipoNombre: string;
    tipo: 'disponible' | 'alquilado' | 'mantenimiento' | 'transito' | 'reservado' | 'instalacion' | 'desmontaje';
    fechaInicio: Date;
    fechaFin: Date;
    cliente?: string;
    proyecto?: string;
    observaciones?: string;
    reservadoPor?: string;
    // Cronograma
    hitos?: HitoInstalacion[];
    logistica?: LogisticaDespacho;
    operador?: OperadorAsignado;
    // Ghost Events
    esGhost?: boolean; // Reserva tentativa
    probabilidadCierre?: number; // 0-100
    cotizacionId?: number;
    etapaPipeline?: 'negociacion' | 'propuesta_enviada' | 'revision_tecnica' | 'aprobacion_pendiente';
    // Side Panel Data
    jefeObra?: {
        nombre: string;
        telefono: string;
        email: string;
    };
    estadoLogistica?: 'pendiente' | 'en_ruta' | 'entregado' | 'instalado';
    fechaProximoPago?: Date;
    montoProximoPago?: number;
}

// Ghost Events (Reservas Tentativas)
interface GhostEvent extends TimelineEvent {
    esGhost: true;
    cotizacionOriginal: any; // Referencia a la cotización CPQ
    comercialAsignado: string;
    ultimaActualizacion: Date;
}

// Capas de Información
interface CapasVisuales {
    mostrarLogistica: boolean;
    mostrarMantenimiento: boolean;
    mostrarHitos: boolean;
    mostrarGhostEvents: boolean;
    mostrarConflictos: boolean;
}

// Navegación Macro/Micro
type VistaNavegacion = '15dias' | 'mensual' | 'trimestral';

// Paleta de Colores Industrial
interface PaletaIndustrial {
    arriendoConfirmado: string;   // #1A2B48 - Azul Navy
    disponible: string;            // #2DCE89 - Verde Esmeralda
    montajeLogistica: string;      // #8965E5 - Morado
    mantenimiento: string;         // #FB6340 - Naranja Intenso
    reservaTemporal: string;       // #94A3B8 - Gris Azulado
    conflicto: string;             // #EF4444 - Rojo Vibrante
}

// Conflictos
interface ConflictoDetectado {
    tipo: 'solapamiento' | 'mantenimiento' | 'logistica' | 'disponibilidad';
    equipoId: number;
    fechaInicio: Date;
    fechaFin: Date;
    mensaje: string;
    severidad: 'baja' | 'media' | 'alta' | 'critica';
    eventoConflictivo?: TimelineEvent;
}

interface HitoInstalacion {
    id: number;
    tipo: 'estudio_suelo' | 'fundacion_zapata' | 'montaje_inicial' | 'telescopaje' | 'desmontaje';
    nombre: string;
    fechaProgramada: Date;
    fechaRealizada?: Date;
    estado: 'pendiente' | 'en_curso' | 'completado' | 'retrasado';
    responsable?: string;
    observaciones?: string;
    documentos?: string[];
}

interface LogisticaDespacho {
    id: number;
    fechaDespacho: Date;
    camionesRequeridos: number;
    camionesAsignados?: CamionAsignado[];
    cargaDescripcion: string;
    origen: string;
    destino: string;
    estado: 'programado' | 'en_ruta' | 'entregado' | 'cancelado';
    observaciones?: string;
}

interface CamionAsignado {
    id: number;
    patente: string;
    conductor: string;
    telefonoConductor?: string;
    carga: string;
    horaEstimadaSalida?: string;
    horaEstimadaLlegada?: string;
}

interface OperadorAsignado {
    id: number;
    nombre: string;
    apellido: string;
    rut: string;
    licencia: string;
    certificaciones: string[];
    telefono?: string;
    email?: string;
    fechaAsignacion: Date;
    fechaFinAsignacion?: Date;
    turno?: 'diurno' | 'nocturno' | 'mixto';
    estado: 'activo' | 'inactivo' | 'vacaciones';
}

interface EquipoTimeline {
    equipo: Equipo;
    eventos: TimelineEvent[];
    operadorActual?: OperadorAsignado;
    proximosHitos?: HitoInstalacion[];
    actividadesCRM?: ActividadCRM[];
}

interface ResultadoVisita {
    asistio: boolean;
    observaciones: string;
    proximoPaso?: string;
    fechaProximoPaso?: Date;
    fotos?: string[];
    documentos?: string[];
    probabilidadCierre?: number; // 0-100
}

interface SincronizacionCalendario {
    id: number;
    proveedor: 'google' | 'outlook';
    activo: boolean;
    ultimaSincronizacion?: Date;
    tokenAcceso?: string;
    tokenRefresh?: string;
    calendarioId?: string;
    configuracion: {
        sincronizarBidireccional: boolean;
        sincronizarVisitas: boolean;
        sincronizarReuniones: boolean;
        recordatorioAntes: number; // minutos
    };
}

@Component({
    selector: 'app-calendario-flota',
    standalone: true,
    imports: [
        CommonModule,
        RouterModule,
        FormsModule,
        ReactiveFormsModule,
        MatIconModule,
        MatButtonModule,
        MatTooltipModule,
        MatSelectModule,
        MatAutocompleteModule,
        MatDatepickerModule,
        MatNativeDateModule,
        MatDialogModule,
        MatSnackBarModule,
        MatSnackBarModule,
        DragDropModule,
        FullCalendarModule // Importar FullCalendar
    ],
    templateUrl: './calendario-flota.component.html',
    styleUrls: ['./calendario-flota.component.css']
})
export class CalendarioFlotaComponent implements OnInit, OnDestroy {
    // --- NUEVO: Estado Vista Dual ---
    modoVisualizacion: 'gantt' | 'calendario' = 'gantt';
    equipoSeleccionadoCalendario: Equipo | null = null;
    diasCalendario: Date[] = [];
    eventosCalendarioMes: any[] = [];

    // --- NUEVO: Búsqueda Focalizada ---
    terminoBusqueda: string = '';
    busquedaRealizada: boolean = false;

    // FullCalendar Configuration
    calendarOptions: CalendarOptions = {
        plugins: [dayGridPlugin, interactionPlugin],
        initialView: 'dayGridMonth',
        locale: 'es',
        headerToolbar: false,
        weekends: true,
        editable: false,
        selectable: true,
        dayMaxEvents: 2,
        events: [],
        eventClick: (info) => this.handleEventClick(info)
    };

    private destroy$ = new Subject<void>();

    handleEventClick(info: any) {
        if (info.event.extendedProps['originalData']) {
            this.verDetalleEvento(info.event.extendedProps['originalData']);
        }
    }

    updateCalendarEvents() {
        const events: any[] = [];
        this.equiposTimeline.forEach(tim => {
            tim.eventos.forEach(ev => {
                if (ev.tipo === 'disponible') return;

                // Color mapping
                let color = this.getEstadoColor(ev.tipo);

                events.push({
                    title: `${tim.equipo.modelo} (${ev.cliente || ev.tipo})`,
                    start: ev.fechaInicio,
                    end: ev.fechaFin,
                    backgroundColor: color,
                    borderColor: 'transparent',
                    textColor: 'white',
                    extendedProps: {
                        originalData: { ...ev, equipoNombre: tim.equipo.nombre }
                    }
                });
            });
        });

        this.calendarOptions = {
            ...this.calendarOptions,
            events: events
        };
    }

    // Data
    equipos: Equipo[] = [];
    equiposTimeline: EquipoTimeline[] = [];
    contratosActivos: Contrato[] = [];
    loading = false;
    error: string | null = null;

    // View Configuration
    viewMode: 'month' | 'week' | 'day' = 'month';
    currentDate = new Date();
    visibleDays: Date[] = [];

    // Filters
    filtros = {
        search: '',
        tipo: '',
        estado: '',
        capacidadMin: null as number | null,
        capacidadMax: null as number | null
    };

    // Estados disponibles
    // Estados disponibles
    estadosDisponibles = [
        { value: '', label: 'Todos', color: '#64748b', icon: 'filter_alt' },
        { value: 'disponible', label: 'Disponible', color: '#10b981', icon: 'check_circle' },
        { value: 'alquilado', label: 'Alquilado', color: '#1e3a8a', icon: 'business_center' },
        { value: 'instalacion', label: 'Instalación', color: '#f97316', icon: 'construction' }, // Naranja
        { value: 'mantenimiento', label: 'Mantenimiento', color: '#eab308', icon: 'build' }, // Amarillo
        { value: 'transito', label: 'En Tránsito', color: '#8b5cf6', icon: 'local_shipping' }, // Violeta
        { value: 'desmontaje', label: 'Desmontaje', color: '#ef4444', icon: 'engineering' }, // Rojo
        { value: 'reservado', label: 'Reservado', color: '#64748b', icon: 'lock_clock' }
    ];

    tiposEquipo = [
        { value: '', label: 'Todos los tipos' },
        { value: 'GRUA_TORRE', label: 'Grúa Torre' },
        { value: 'GRUA_MOVIL', label: 'Grúa Móvil' },
        { value: 'PLUMA', label: 'Pluma' },
        { value: 'EQUIPO_APOYO', label: 'Equipo de Apoyo' }
    ];

    // Filtros Visuales & Leyenda
    mostrarFiltrosAvanzados = false;
    filtroLeyendaActivo: string | null = null;

    toggleFiltrosAvanzados() { this.mostrarFiltrosAvanzados = !this.mostrarFiltrosAvanzados; }

    toggleFiltroLeyenda(tipo: string) {
        this.filtroLeyendaActivo = this.filtroLeyendaActivo === tipo ? null : tipo;
    }

    // Helper para opacidad en template
    isEventoDimmed(tipo: string): boolean {
        return this.filtroLeyendaActivo !== null && this.filtroLeyendaActivo !== tipo;
    }

    // CRM Follow-up
    actividadesCRM: ActividadCRM[] = [];
    recordatoriosAutomaticos: RecordatorioAutomatico[] = [];
    sincronizacionCalendario: SincronizacionCalendario | null = null;
    mostrarPanelActividades = false;
    actividadesHoy: ActividadCRM[] = [];
    actividadesPendientes: ActividadCRM[] = [];

    // Drag and Drop
    eventoDragInicio: TimelineEvent | null = null;
    fechaDragDestino: Date | null = null;
    equipoDragDestino: Equipo | null = null;

    // Paleta de Colores Industrial
    paletaIndustrial: PaletaIndustrial = {
        arriendoConfirmado: '#1A2B48',
        disponible: '#2DCE89',
        montajeLogistica: '#8965E5',
        mantenimiento: '#FB6340',
        reservaTemporal: '#94A3B8',
        conflicto: '#EF4444'
    };

    // Capas Visuales
    capas: CapasVisuales = {
        mostrarLogistica: true,
        mostrarMantenimiento: true,
        mostrarHitos: false,
        mostrarGhostEvents: true,
        mostrarConflictos: true
    };

    // Navegación Macro/Micro
    vistaNavegacion: VistaNavegacion = 'mensual';

    // Side Panel
    sidePanelAbierto = false;
    eventoSeleccionado: TimelineEvent | null = null;

    // Conflictos Detectados
    conflictosActivos: ConflictoDetectado[] = [];

    // Filtros Inteligentes
    filtrosAvanzados = {
        capacidadMinima: null as number | null,
        ubicacionActual: '',
        proximaLiberacion: false,
        soloDisponibles: false
    };

    // --- Autocomplete (NUEVO) ---
    searchControl = new FormControl('');
    equiposFiltrados$: Observable<Equipo[]> | undefined;
    todosEquipos: Equipo[] = [];

    displayFn(equipo: Equipo): string {
        return equipo && equipo.nombre ? equipo.nombre : '';
    }

    private _filterEquipos(name: string): Equipo[] {
        const filterValue = name.toLowerCase();
        return this.todosEquipos.filter(option => option.nombre.toLowerCase().includes(filterValue));
    }

    onEquipoSelected(event: any): void {
        // Al seleccionar, se llena el input de texto (terminoBusqueda) y se busca
        const equipo = event.option.value;
        // Asignamos el nombre al término de búsqueda principal para que buscarEquipos() funcione
        this.terminoBusqueda = equipo.nombre;
        this.buscarEquipos();
    }

    constructor(
        private equiposService: EquiposService,
        private contratosService: ContratosService,
        private dialog: MatDialog,
        private snackBar: MatSnackBar,
        private actividadesCrmService: ActividadesCrmService
    ) { }

    ngOnInit(): void {
        this.generateVisibleDays();
        this.cargarEquipos(); // ACTIVADO: Carga inicial automática
        this.generarDiasCalendarioMensual(); // Preparar grilla vacía

        // Cargar lista base para autocomplete (NUEVO)
        this.equiposService.findAll(1, 1000).subscribe({
            next: (resp) => {
                this.todosEquipos = resp.data.sort((a, b) => a.nombre.localeCompare(b.nombre));

                this.equiposFiltrados$ = this.searchControl.valueChanges.pipe(
                    startWith(''),
                    map(value => {
                        const name = typeof value === 'string' ? value : (value as any)?.nombre;
                        return name ? this._filterEquipos(name as string) : this.todosEquipos.slice();
                    })
                );
            },
            error: (err: any) => console.error('Error cargando lista base de equipos', err)
        });

        // Suscribirse a actividades y recordatorios reales del servicio
        this.actividadesCrmService.actividades$
            .pipe(takeUntil(this.destroy$))
            .subscribe(actividades => {
                this.actividadesCRM = actividades;
                this.filtrarActividadesPorFecha();
            });

        this.actividadesCrmService.recordatorios$
            .pipe(takeUntil(this.destroy$))
            .subscribe(recordatorios => {
                this.recordatoriosAutomaticos = recordatorios;
            });
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }

    cargarEquipos(): void {
        this.loading = true;
        this.error = null;

        // Cargar equipos y contratos en paralelo
        forkJoin({
            equipos: this.equiposService.findAll(1, 1000),
            contratos: this.contratosService.getActivos()
        })
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: (response) => {
                    this.equipos = response.equipos.data;
                    this.contratosActivos = response.contratos;
                    this.busquedaRealizada = true; // Activar para mostrar el Gantt/Calendario
                    console.log('Contratos activos cargados:', this.contratosActivos);
                    this.generarTimeline();
                    this.loading = false;
                },
                error: (err: any) => {
                    this.error = 'Error al cargar los datos';
                    this.loading = false;
                    console.error(err);
                }
            });
    }

    generarTimeline(): void {
        // Filtrar equipos según criterios
        let equiposFiltrados = this.equipos;

        if (this.filtros.search) {
            const search = this.filtros.search.toLowerCase();
            equiposFiltrados = equiposFiltrados.filter(e =>
                e.nombre?.toLowerCase().includes(search) ||
                e.modelo?.toLowerCase().includes(search) ||
                e.marca?.toLowerCase().includes(search)
            );
        }

        if (this.filtros.tipo) {
            equiposFiltrados = equiposFiltrados.filter(e => e.tipo === this.filtros.tipo);
        }

        if (this.filtros.capacidadMin !== null) {
            equiposFiltrados = equiposFiltrados.filter(e =>
                (e.capacidadMax || 0) >= this.filtros.capacidadMin!
            );
        }

        if (this.filtros.capacidadMax !== null) {
            equiposFiltrados = equiposFiltrados.filter(e =>
                (e.capacidadMax || 0) <= this.filtros.capacidadMax!
            );
        }

        // Generar timeline para cada equipo
        this.equiposTimeline = equiposFiltrados.map(equipo => ({
            equipo,
            eventos: this.generarEventosEquipo(equipo)
        }));

        // Filtrar por estado si es necesario
        if (this.filtros.estado) {
            this.equiposTimeline = this.equiposTimeline.filter(et =>
                et.eventos.some(ev => ev.tipo === this.filtros.estado)
            );
        }

        // Actualizar eventos para FullCalendar
        this.updateCalendarEvents();
    }

    generarEventosEquipo(equipo: Equipo): TimelineEvent[] {
        const eventos: TimelineEvent[] = [];
        const hoy = new Date();

        // Buscar contratos activos para este equipo
        const contratosEquipo = this.contratosActivos.filter(contrato => {
            // Verificar si el equipo está en los items de la cotización
            if (contrato.cotizacionOrigen && contrato.cotizacionOrigen.items) {
                return contrato.cotizacionOrigen.items.some((item: any) => item.equipo_id === equipo.id);
            }
            return false;
        });

        if (contratosEquipo.length > 0) {
            // Hay contratos activos para este equipo
            contratosEquipo.forEach(contrato => {
                const fechaInicio = new Date(contrato.fecha_inicio);
                const fechaFin = contrato.fecha_termino
                    ? new Date(contrato.fecha_termino)
                    : new Date(fechaInicio.getTime() + (contrato.duracion_minima_dias * 24 * 60 * 60 * 1000));

                eventos.push({
                    id: contrato.id,
                    equipoId: equipo.id,
                    equipoNombre: equipo.nombre,
                    tipo: 'alquilado',
                    fechaInicio: fechaInicio,
                    fechaFin: fechaFin,
                    cliente: contrato.datos_cliente?.nombre_fantasia || contrato.datos_cliente?.razon_social || 'Cliente',
                    proyecto: contrato.cotizacionOrigen?.direccion_obra || 'Proyecto',
                    observaciones: contrato.observaciones || `Contrato ${contrato.codigo}`,
                    // Datos reales del contrato
                    hitos: [], // TODO: Cargar hitos reales si existen
                    logistica: undefined, // TODO: Cargar logística real si existe
                    operador: undefined // TODO: Cargar operador real si existe
                });
            });
        } else if (equipo.estado === EstadoEquipo.MANTENCION) {
            // Equipo en mantenimiento
            const inicio = new Date(hoy);
            inicio.setDate(inicio.getDate() - 2);
            const fin = new Date(hoy);
            fin.setDate(fin.getDate() + 5);

            eventos.push({
                id: Math.random(),
                equipoId: equipo.id,
                equipoNombre: equipo.nombre,
                tipo: 'mantenimiento',
                fechaInicio: inicio,
                fechaFin: fin,
                observaciones: 'Mantenimiento programado'
            });
        } else {
            // Equipo disponible
            eventos.push({
                id: Math.random(),
                equipoId: equipo.id,
                equipoNombre: equipo.nombre,
                tipo: 'disponible',
                fechaInicio: this.visibleDays[0],
                fechaFin: this.visibleDays[this.visibleDays.length - 1]
            });
        }

        return eventos;
    }

    determinarEstadoEquipo(equipo: Equipo): 'disponible' | 'alquilado' | 'mantenimiento' | 'transito' {
        // Lógica para determinar el estado actual del equipo
        // En producción, esto vendría del backend

        if (equipo.estado === EstadoEquipo.OPERATIVA) {
            // Simular: 60% disponible, 40% alquilado
            return Math.random() > 0.6 ? 'alquilado' : 'disponible';
        } else if (equipo.estado === EstadoEquipo.MANTENCION) {
            return 'mantenimiento';
        } else if (equipo.estado === EstadoEquipo.FUERA_SERVICIO) {
            return 'transito';
        }

        return 'disponible';
    }

    generateVisibleDays(dias?: number): void {
        this.visibleDays = [];
        const start = new Date(this.currentDate);

        if (dias) {
            // Vista personalizada con número específico de días
            start.setDate(1);
            for (let i = 0; i < dias; i++) {
                const day = new Date(start);
                day.setDate(start.getDate() + i);
                this.visibleDays.push(day);
            }
        } else if (this.viewMode === 'month') {
            // Mostrar mes completo
            start.setDate(1);
            const daysInMonth = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate();

            for (let i = 0; i < daysInMonth; i++) {
                const day = new Date(start);
                day.setDate(i + 1);
                this.visibleDays.push(day);
            }
        } else if (this.viewMode === 'week') {
            // Mostrar semana (7 días)
            const dayOfWeek = start.getDay();
            start.setDate(start.getDate() - dayOfWeek);

            for (let i = 0; i < 7; i++) {
                const day = new Date(start);
                day.setDate(start.getDate() + i);
                this.visibleDays.push(day);
            }
        } else {
            // Vista día (solo hoy)
            this.visibleDays.push(new Date(start));
        }
    }

    changeViewMode(mode: 'month' | 'week' | 'day'): void {
        this.viewMode = mode;
        this.generateVisibleDays();
    }

    navigatePrevious(): void {
        if (this.viewMode === 'month') {
            this.currentDate.setMonth(this.currentDate.getMonth() - 1);
        } else if (this.viewMode === 'week') {
            this.currentDate.setDate(this.currentDate.getDate() - 7);
        } else {
            this.currentDate.setDate(this.currentDate.getDate() - 1);
        }
        this.currentDate = new Date(this.currentDate);
        this.generateVisibleDays();
    }

    navigateNext(): void {
        if (this.viewMode === 'month') {
            this.currentDate.setMonth(this.currentDate.getMonth() + 1);
        } else if (this.viewMode === 'week') {
            this.currentDate.setDate(this.currentDate.getDate() + 7);
        } else {
            this.currentDate.setDate(this.currentDate.getDate() + 1);
        }
        this.currentDate = new Date(this.currentDate);
        this.generateVisibleDays();
    }

    goToToday(): void {
        this.currentDate = new Date();
        this.generateVisibleDays();
    }

    aplicarFiltros(): void {
        this.generarTimeline();
    }

    limpiarFiltros(): void {
        this.filtros = {
            search: '',
            tipo: '',
            estado: '',
            capacidadMin: null,
            capacidadMax: null
        };
        this.generarTimeline();
    }

    getEventoEnFecha(eventos: TimelineEvent[], fecha: Date): TimelineEvent | null {
        const fechaSinHora = new Date(fecha);
        fechaSinHora.setHours(0, 0, 0, 0);

        return eventos.find(evento => {
            const inicio = new Date(evento.fechaInicio);
            inicio.setHours(0, 0, 0, 0);
            const fin = new Date(evento.fechaFin);
            fin.setHours(0, 0, 0, 0);

            return fechaSinHora >= inicio && fechaSinHora <= fin;
        }) || null;
    }

    getDayLabel(date: Date): string {
        return date.getDate().toString();
    }

    getMonthYearLabel(): string {
        const months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
            'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
        return `${months[this.currentDate.getMonth()]} ${this.currentDate.getFullYear()}`;
    }

    isToday(date: Date): boolean {
        const today = new Date();
        return date.getDate() === today.getDate() &&
            date.getMonth() === today.getMonth() &&
            date.getFullYear() === today.getFullYear();
    }

    isWeekend(date: Date): boolean {
        const day = date.getDay();
        return day === 0 || day === 6;
    }

    reservarEquipo(equipo: Equipo): void {
        // TODO: Implementar diálogo de reserva temporal
        console.log('Reservar equipo:', equipo);
        alert(`Funcionalidad de reserva temporal para ${equipo.nombre} - Próximamente`);
    }

    verDetalleEquipo(equipo: Equipo): void {
        // TODO: Navegar a detalle del equipo o abrir modal
        console.log('Ver detalle:', equipo);
    }



    // ========== CRONOGRAMA DE OPERACIONES Y MONTAJE ==========

    abrirModalCronograma(evento: TimelineEvent): void {
        // TODO: Implementar modal detallado con tabs para:
        // - Hitos de Instalación
        // - Logística de Despacho
        // - Operador Asignado
        alert(`Cronograma de ${evento.equipoNombre}\n\nHitos: ${evento.hitos?.length || 0}\nLogística: ${evento.logistica ? 'Programada' : 'Pendiente'}\nOperador: ${evento.operador?.nombre || 'Sin asignar'}`);
    }

    agregarHito(equipoId: number): void {
        // TODO: Abrir modal para agregar nuevo hito de instalación
        console.log('Agregar hito para equipo:', equipoId);
        alert('Funcionalidad: Agregar Hito de Instalación - Próximamente');
    }

    programarLogistica(equipoId: number): void {
        // TODO: Abrir modal para programar logística de despacho
        console.log('Programar logística para equipo:', equipoId);
        alert('Funcionalidad: Programar Logística de Despacho - Próximamente');
    }

    asignarOperador(equipoId: number): void {
        // TODO: Abrir modal para asignar operador certificado
        console.log('Asignar operador para equipo:', equipoId);
        alert('Funcionalidad: Asignar Operador Certificado - Próximamente');
    }

    generarHitosSimulados(equipoId: number, proyecto: string): HitoInstalacion[] {
        // Generar hitos de ejemplo para demostración
        const hoy = new Date();
        return [
            {
                id: 1,
                tipo: 'estudio_suelo',
                nombre: 'Estudio de Suelo',
                fechaProgramada: new Date(hoy.getTime() - 30 * 24 * 60 * 60 * 1000),
                fechaRealizada: new Date(hoy.getTime() - 28 * 24 * 60 * 60 * 1000),
                estado: 'completado',
                responsable: 'Ing. Carlos Pérez',
                observaciones: 'Estudio geotécnico aprobado'
            },
            {
                id: 2,
                tipo: 'fundacion_zapata',
                nombre: 'Fundación y Zapata',
                fechaProgramada: new Date(hoy.getTime() - 20 * 24 * 60 * 60 * 1000),
                fechaRealizada: new Date(hoy.getTime() - 18 * 24 * 60 * 60 * 1000),
                estado: 'completado',
                responsable: 'Constructora Base S.A.',
                observaciones: 'Zapata de 4x4m, profundidad 3m'
            },
            {
                id: 3,
                tipo: 'montaje_inicial',
                nombre: 'Montaje Inicial',
                fechaProgramada: new Date(hoy.getTime() - 10 * 24 * 60 * 60 * 1000),
                estado: 'en_curso',
                responsable: 'Equipo Montaje A',
                observaciones: 'Montaje de torre hasta 30m'
            },
            {
                id: 4,
                tipo: 'telescopaje',
                nombre: 'Telescopaje a 45m',
                fechaProgramada: new Date(hoy.getTime() + 5 * 24 * 60 * 60 * 1000),
                estado: 'pendiente',
                responsable: 'Equipo Montaje A',
                observaciones: 'Pendiente aprobación cliente'
            },
            {
                id: 5,
                tipo: 'desmontaje',
                nombre: 'Desmontaje Programado',
                fechaProgramada: new Date(hoy.getTime() + 90 * 24 * 60 * 60 * 1000),
                estado: 'pendiente',
                observaciones: 'Fecha estimada según contrato'
            }
        ];
    }

    generarLogisticaSimulada(equipoId: number): LogisticaDespacho {
        const hoy = new Date();
        return {
            id: 1,
            fechaDespacho: new Date(hoy.getTime() - 15 * 24 * 60 * 60 * 1000),
            camionesRequeridos: 3,
            camionesAsignados: [
                {
                    id: 1,
                    patente: 'ABCD-12',
                    conductor: 'Juan Transportes',
                    telefonoConductor: '+56 9 1234 5678',
                    carga: 'Torre (tramos 1-5)',
                    horaEstimadaSalida: '08:00',
                    horaEstimadaLlegada: '12:00'
                },
                {
                    id: 2,
                    patente: 'EFGH-34',
                    conductor: 'Pedro Logística',
                    telefonoConductor: '+56 9 8765 4321',
                    carga: 'Pluma y contrapluma',
                    horaEstimadaSalida: '08:30',
                    horaEstimadaLlegada: '12:30'
                },
                {
                    id: 3,
                    patente: 'IJKL-56',
                    conductor: 'María Transportes',
                    telefonoConductor: '+56 9 5555 6666',
                    carga: 'Contrapesos y accesorios',
                    horaEstimadaSalida: '09:00',
                    horaEstimadaLlegada: '13:00'
                }
            ],
            cargaDescripcion: 'Grúa torre completa con todos sus componentes',
            origen: 'Bodega Central - Quilicura',
            destino: 'Obra Las Condes - Av. Kennedy 5600',
            estado: 'entregado',
            observaciones: 'Despacho realizado sin inconvenientes'
        };
    }

    generarOperadorSimulado(): OperadorAsignado {
        const hoy = new Date();
        return {
            id: 1,
            nombre: 'Roberto',
            apellido: 'González Muñoz',
            rut: '12.345.678-9',
            licencia: 'Clase D',
            certificaciones: [
                'Operador de Grúa Torre - SEC',
                'Certificación OCA vigente',
                'Curso Prevención de Riesgos',
                'Primeros Auxilios'
            ],
            telefono: '+56 9 9999 8888',
            email: 'roberto.gonzalez@operadores.cl',
            fechaAsignacion: new Date(hoy.getTime() - 15 * 24 * 60 * 60 * 1000),
            turno: 'diurno',
            estado: 'activo'
        };
    }

    getHitoIcon(tipo: string): string {
        const icons: { [key: string]: string } = {
            'estudio_suelo': 'science',
            'fundacion_zapata': 'foundation',
            'montaje_inicial': 'construction',
            'telescopaje': 'height',
            'desmontaje': 'engineering'
        };
        return icons[tipo] || 'flag';
    }

    getHitoColor(estado: string): string {
        const colors: { [key: string]: string } = {
            'pendiente': '#94a3b8',
            'en_curso': '#3b82f6',
            'completado': '#10b981',
            'retrasado': '#ef4444'
        };
        return colors[estado] || '#6b7280';
    }

    // ========== CRM FOLLOW-UP ==========

    cargarActividadesCRM(): void {
        // TODO: Cargar desde backend
        this.actividadesCRM = this.generarActividadesSimuladas();
        this.generarRecordatoriosAutomaticos();
        this.filtrarActividadesPorFecha();
    }

    generarActividadesSimuladas(): ActividadCRM[] {
        const hoy = new Date();
        return [
            {
                id: 1,
                tipo: 'visita_obra',
                titulo: 'Visita técnica - Edificio Las Condes',
                descripcion: 'Inspección de terreno para instalación de grúa torre',
                fechaProgramada: new Date(hoy.getTime() + 2 * 60 * 60 * 1000), // En 2 horas
                estado: 'pendiente',
                prioridad: 'alta',
                asignadoA: 'Roberto Comercial',
                creadoPor: 'Sistema',
                ubicacion: 'Av. Kennedy 5600, Las Condes',
                duracionEstimada: 90,
                participantes: ['Jefe de Obra', 'Ing. Residente'],
                equipoId: 1,
                sincronizado: true,
                googleCalendarEventId: 'evt_123456'
            },
            {
                id: 2,
                tipo: 'recordatorio',
                titulo: 'Seguimiento cotización #1234',
                descripcion: 'Han pasado 72 horas desde el envío de la propuesta',
                fechaProgramada: hoy,
                estado: 'pendiente',
                prioridad: 'urgente',
                asignadoA: 'Roberto Comercial',
                creadoPor: 'Sistema Automático',
                cotizacionId: 1234,
                sincronizado: false
            },
            {
                id: 3,
                tipo: 'llamada',
                titulo: 'Llamada de seguimiento - Constructora ABC',
                descripcion: 'Verificar interés en propuesta enviada',
                fechaProgramada: new Date(hoy.getTime() + 24 * 60 * 60 * 1000), // Mañana
                estado: 'pendiente',
                prioridad: 'media',
                asignadoA: 'Roberto Comercial',
                creadoPor: 'Roberto Comercial',
                duracionEstimada: 30,
                clienteId: 5,
                sincronizado: true,
                outlookEventId: 'outlook_789'
            },
            {
                id: 4,
                tipo: 'reunion',
                titulo: 'Reunión cierre - Proyecto Vitacura',
                descripcion: 'Presentación final y firma de contrato',
                fechaProgramada: new Date(hoy.getTime() + 3 * 24 * 60 * 60 * 1000), // En 3 días
                estado: 'pendiente',
                prioridad: 'alta',
                asignadoA: 'Roberto Comercial',
                creadoPor: 'Gerente Comercial',
                ubicacion: 'Oficina Cliente - Vitacura',
                duracionEstimada: 120,
                participantes: ['Gerente General', 'Jefe Compras', 'Gerente Proyecto'],
                cotizacionId: 5678,
                sincronizado: true,
                googleCalendarEventId: 'evt_reunion_456'
            },
            {
                id: 5,
                tipo: 'visita_obra',
                titulo: 'Inspección post-instalación',
                descripcion: 'Verificar correcto montaje y operación',
                fechaProgramada: new Date(hoy.getTime() - 24 * 60 * 60 * 1000), // Ayer (vencida)
                estado: 'vencida',
                prioridad: 'alta',
                asignadoA: 'Roberto Comercial',
                creadoPor: 'Roberto Comercial',
                ubicacion: 'Obra Providencia',
                duracionEstimada: 60,
                equipoId: 3,
                sincronizado: false
            }
        ];
    }

    generarRecordatoriosAutomaticos(): void {
        const hoy = new Date();
        this.recordatoriosAutomaticos = [
            {
                id: 1,
                tipo: 'seguimiento_cotizacion',
                cotizacionId: 1234,
                mensaje: 'La cotización #1234 fue enviada hace 72 horas sin respuesta',
                fechaGeneracion: hoy,
                horasDesdeEvento: 72,
                accionSugerida: 'Realizar llamada de seguimiento',
                prioridad: 'alta',
                leido: false
            },
            {
                id: 2,
                tipo: 'vencimiento_propuesta',
                cotizacionId: 5555,
                mensaje: 'La propuesta #5555 vence en 48 horas',
                fechaGeneracion: hoy,
                horasDesdeEvento: 48,
                accionSugerida: 'Contactar cliente para renovar vigencia',
                prioridad: 'media',
                leido: false
            },
            {
                id: 3,
                tipo: 'visita_pendiente',
                mensaje: 'Tienes 1 visita a obra vencida sin completar',
                fechaGeneracion: hoy,
                horasDesdeEvento: 24,
                accionSugerida: 'Reprogramar o marcar como completada',
                prioridad: 'alta',
                leido: false
            }
        ];
    }

    // ========== UI/UX: DRAG AND DROP ==========

    onEventDragStart(evento: TimelineEvent): void {
        this.eventoDragInicio = evento;
        console.log('Drag iniciado:', evento);
    }

    onDayDrop(fecha: Date, equipo: Equipo): void {
        if (!this.eventoDragInicio) return;

        // Validar que no sea el mismo día
        const fechaOriginal = new Date(this.eventoDragInicio.fechaInicio);
        fechaOriginal.setHours(0, 0, 0, 0);
        const fechaNueva = new Date(fecha);
        fechaNueva.setHours(0, 0, 0, 0);

        if (fechaOriginal.getTime() === fechaNueva.getTime() &&
            this.eventoDragInicio.equipoId === equipo.id) {
            this.eventoDragInicio = null;
            return;
        }

        // Calcular diferencia de días
        const diffDias = Math.floor((fechaNueva.getTime() - fechaOriginal.getTime()) / (1000 * 60 * 60 * 24));

        // Validar conflictos de doble reserva
        const conflicto = this.validarConflictoReserva(
            equipo.id,
            fechaNueva,
            new Date(fechaNueva.getTime() + (this.eventoDragInicio.fechaFin.getTime() - this.eventoDragInicio.fechaInicio.getTime())),
            this.eventoDragInicio.id
        );

        if (conflicto) {
            this.mostrarAlertaConflicto(conflicto);
            this.eventoDragInicio = null;
            return;
        }

        // Actualizar fechas del evento
        const duracion = this.eventoDragInicio.fechaFin.getTime() - this.eventoDragInicio.fechaInicio.getTime();
        this.eventoDragInicio.fechaInicio = fechaNueva;
        this.eventoDragInicio.fechaFin = new Date(fechaNueva.getTime() + duracion);
        this.eventoDragInicio.equipoId = equipo.id;

        // Recalcular disponibilidad
        this.recalcularDisponibilidad();

        // Mostrar confirmación
        this.snackBar.open(
            `✓ Evento movido ${diffDias > 0 ? '+' : ''}${diffDias} días. Disponibilidad recalculada.`,
            'Cerrar',
            { duration: 3000, panelClass: ['snackbar-success'] }
        );

        this.eventoDragInicio = null;
    }

    validarConflictoReserva(
        equipoId: number,
        fechaInicio: Date,
        fechaFin: Date,
        eventoExcluidoId?: number
    ): TimelineEvent | null {
        // Buscar eventos del equipo
        const equipoTimeline = this.equiposTimeline.find(et => et.equipo.id === equipoId);
        if (!equipoTimeline) return null;

        // Verificar solapamiento con otros eventos
        for (const evento of equipoTimeline.eventos) {
            // Excluir el evento que estamos moviendo
            if (eventoExcluidoId && evento.id === eventoExcluidoId) continue;

            // Verificar solapamiento
            const inicioEvento = new Date(evento.fechaInicio);
            const finEvento = new Date(evento.fechaFin);

            const haySolapamiento = (
                (fechaInicio >= inicioEvento && fechaInicio <= finEvento) ||
                (fechaFin >= inicioEvento && fechaFin <= finEvento) ||
                (fechaInicio <= inicioEvento && fechaFin >= finEvento)
            );

            if (haySolapamiento && evento.tipo !== 'disponible') {
                return evento;
            }
        }

        return null;
    }

    mostrarAlertaConflicto(eventoConflicto: TimelineEvent): void {
        const mensaje = `⚠️ CONFLICTO DE RESERVA\n\n` +
            `El equipo ya está ${eventoConflicto.tipo} en estas fechas:\n` +
            `${eventoConflicto.fechaInicio.toLocaleDateString()} - ${eventoConflicto.fechaFin.toLocaleDateString()}\n\n` +
            `Cliente: ${eventoConflicto.cliente || 'N/A'}\n` +
            `Proyecto: ${eventoConflicto.proyecto || 'N/A'}`;

        this.snackBar.open(
            mensaje,
            'Entendido',
            {
                duration: 8000,
                panelClass: ['snackbar-error'],
                verticalPosition: 'top'
            }
        );

        // También mostrar alert para mayor visibilidad
        alert(mensaje);
    }

    recalcularDisponibilidad(): void {
        // Regenerar timeline con las nuevas fechas
        this.generarTimeline();
    }

    // ========== CAPAS VISUALES ==========

    toggleCapa(capa: keyof CapasVisuales): void {
        this.capas[capa] = !this.capas[capa];
        this.generarTimeline();

        const capaLabels: { [key: string]: string } = {
            'mostrarLogistica': 'Logística',
            'mostrarMantenimiento': 'Mantenimiento',
            'mostrarHitos': 'Hitos',
            'mostrarGhostEvents': 'Reservas Tentativas',
            'mostrarConflictos': 'Conflictos'
        };

        this.snackBar.open(
            `${this.capas[capa] ? '👁️ Mostrando' : '🙈 Ocultando'} capa: ${capaLabels[capa]}`,
            'Cerrar',
            { duration: 2000 }
        );
    }

    // ========== NAVEGACIÓN MACRO/MICRO ==========

    cambiarVistaNavegacion(vista: VistaNavegacion): void {
        this.vistaNavegacion = vista;

        switch (vista) {
            case '15dias':
                this.viewMode = 'day';
                this.generateVisibleDays(15);
                break;
            case 'mensual':
                this.viewMode = 'month';
                this.generateVisibleDays();
                break;
            case 'trimestral':
                this.viewMode = 'month';
                this.generateVisibleDays(90);
                break;
        }

        const labels: { [key: string]: string } = {
            '15dias': 'Próximos 15 días (Operativo)',
            'mensual': 'Vista Mensual (Comercial)',
            'trimestral': 'Vista Trimestral (Estratégico)'
        };

        this.snackBar.open(
            `📅 ${labels[vista]}`,
            'Cerrar',
            { duration: 2000 }
        );
    }

    // ========== GHOST EVENTS ==========

    generarGhostEvent(cotizacion: any): GhostEvent {
        return {
            id: Math.random(),
            equipoId: cotizacion.equipoId,
            equipoNombre: cotizacion.equipoNombre,
            tipo: 'reservado',
            fechaInicio: new Date(cotizacion.fechaInicio),
            fechaFin: new Date(cotizacion.fechaFin),
            cliente: cotizacion.cliente,
            proyecto: cotizacion.proyecto,
            esGhost: true,
            probabilidadCierre: cotizacion.probabilidadCierre || 50,
            cotizacionId: cotizacion.id,
            etapaPipeline: cotizacion.etapa || 'negociacion',
            cotizacionOriginal: cotizacion,
            comercialAsignado: cotizacion.comercial,
            ultimaActualizacion: new Date()
        };
    }

    // ========== CONFLICTOS ==========

    detectarConflictos(): void {
        this.conflictosActivos = [];

        this.equiposTimeline.forEach(equipoTimeline => {
            const eventos = equipoTimeline.eventos;

            for (let i = 0; i < eventos.length; i++) {
                for (let j = i + 1; j < eventos.length; j++) {
                    const evento1 = eventos[i];
                    const evento2 = eventos[j];

                    if (this.hayConflicto(evento1, evento2)) {
                        this.conflictosActivos.push({
                            tipo: 'solapamiento',
                            equipoId: equipoTimeline.equipo.id,
                            fechaInicio: evento1.fechaInicio,
                            fechaFin: evento1.fechaFin,
                            mensaje: `Conflicto entre ${evento1.tipo} y ${evento2.tipo}`,
                            severidad: 'alta',
                            eventoConflictivo: evento2
                        });
                    }
                }
            }
        });

        if (this.conflictosActivos.length > 0 && this.capas.mostrarConflictos) {
            this.snackBar.open(
                `⚠️ ${this.conflictosActivos.length} conflicto(s) detectado(s)`,
                'Ver',
                { duration: 5000 }
            );
        }
    }

    hayConflicto(evento1: TimelineEvent, evento2: TimelineEvent): boolean {
        if (evento1.tipo === 'disponible' || evento2.tipo === 'disponible') {
            return false;
        }

        const inicio1 = new Date(evento1.fechaInicio);
        const fin1 = new Date(evento1.fechaFin);
        const inicio2 = new Date(evento2.fechaInicio);
        const fin2 = new Date(evento2.fechaFin);

        return (
            (inicio1 >= inicio2 && inicio1 <= fin2) ||
            (fin1 >= inicio2 && fin1 <= fin2) ||
            (inicio1 <= inicio2 && fin1 >= fin2)
        );
    }

    // ========== FILTROS INTELIGENTES ==========

    aplicarFiltrosInteligentes(): void {
        let equiposFiltrados = [...this.equipos];

        // Filtro por capacidad mínima
        if (this.filtrosAvanzados.capacidadMinima) {
            equiposFiltrados = equiposFiltrados.filter(e =>
                (e.capacidadMax || 0) >= (this.filtrosAvanzados.capacidadMinima || 0)
            );
        }

        // Filtro por ubicación
        if (this.filtrosAvanzados.ubicacionActual) {
            // TODO: Implementar filtro por ubicación cuando esté disponible en el modelo
        }

        // Filtro solo disponibles
        if (this.filtrosAvanzados.soloDisponibles) {
            equiposFiltrados = equiposFiltrados.filter(e => e.estado === EstadoEquipo.OPERATIVA);
        }

        // Aplicar filtros normales también
        const equiposFinales = this.aplicarFiltrosNormales(equiposFiltrados);

        // Actualizar equipos filtrados y regenerar timeline
        this.equipos = equiposFinales;
        this.generarTimeline();
    }

    aplicarFiltrosNormales(equipos: Equipo[]): Equipo[] {
        return equipos.filter(equipo => {
            const matchSearch = !this.filtros.search ||
                equipo.nombre.toLowerCase().includes(this.filtros.search.toLowerCase()) ||
                (equipo.modelo && equipo.modelo.toLowerCase().includes(this.filtros.search.toLowerCase())) ||
                (equipo.marca && equipo.marca.toLowerCase().includes(this.filtros.search.toLowerCase()));

            const matchTipo = !this.filtros.tipo || equipo.tipo === this.filtros.tipo;

            const matchEstado = !this.filtros.estado || equipo.estado === this.filtros.estado;

            const matchCapacidad = (!this.filtros.capacidadMin || (equipo.capacidadMax || 0) >= this.filtros.capacidadMin) &&
                (!this.filtros.capacidadMax || (equipo.capacidadMax || 0) <= this.filtros.capacidadMax);

            return matchSearch && matchTipo && matchEstado && matchCapacidad;
        });
    }

    // ========== PANEL CRM - MÉTODOS FUNCIONALES ==========

    togglePanelActividades(): void {
        this.mostrarPanelActividades = !this.mostrarPanelActividades;
    }

    // Método simplificado (Restaurado)
    verDetalleEvento(evento: any): void {
        console.log('Detalle evento:', evento);
    }

    // ========== ESTADÍSTICAS DASHBOARD (Real-Time) ==========
    getDashboardStats() {
        if (!this.equiposTimeline || this.equiposTimeline.length === 0) {
            return { alquiler: 0, mant: 0, reservado: 0, disp: 0 };
        }

        const hoy = new Date();
        let alquilados = 0;
        let mantenimiento = 0;
        let reservados = 0;
        let ocupados = 0;

        this.equiposTimeline.forEach(et => {
            // Verificar si el equipo tiene un evento activo HOY
            const eventoActivo = et.eventos.find(e => {
                const inicio = new Date(e.fechaInicio);
                const fin = new Date(e.fechaFin);
                return hoy >= inicio && hoy <= fin && e.tipo !== 'disponible';
            });

            if (eventoActivo) {
                ocupados++;
                switch (eventoActivo.tipo) {
                    case 'alquilado': alquilados++; break;
                    case 'mantenimiento': mantenimiento++; break;
                    case 'reservado': reservados++; break;
                    // Otros estados se cuentan como ocupados pero no suman a contadores específicos si no queremos
                    default: break;
                }
            }
        });

        return {
            alquiler: alquilados,
            mant: mantenimiento,
            reservado: reservados,
            disp: this.equiposTimeline.length - ocupados
        };
    }

    actividadExpandida: number | null = null;

    toggleDetalleActividad(id: number): void {
        this.actividadExpandida = this.actividadExpandida === id ? null : id;
    }

    filtrarActividadesPorFecha(): void {
        this.actividadesHoy = this.actividadesCrmService.getActividadesHoy();
        this.actividadesPendientes = this.actividadesCrmService.getActividadesPendientes();
    }

    crearActividad(tipo: ActividadCRM['tipo']): void {
        const dialogRef = this.dialog.open(ActividadCrmDialogComponent, {
            width: '600px',
            data: { tipo }
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                this.actividadesCrmService.crearActividad(result.actividad)
                    .subscribe({
                        next: (actividad) => {
                            this.snackBar.open('✓ Actividad creada exitosamente', 'Cerrar', { duration: 3000 });

                            // Sincronizar si se solicitó
                            if (result.sincronizacion.google) {
                                this.sincronizarConGoogle(actividad.id);
                            }
                            if (result.sincronizacion.outlook) {
                                this.sincronizarConOutlook(actividad.id);
                            }
                        },
                        error: (error) => {
                            console.error('Error al crear actividad:', error);
                            this.snackBar.open('✗ Error al crear actividad', 'Cerrar', { duration: 3000 });
                        }
                    });
            }
        });
    }

    editarActividad(actividad: ActividadCRM): void {
        const dialogRef = this.dialog.open(ActividadCrmDialogComponent, {
            width: '600px',
            data: { tipo: actividad.tipo, actividad }
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                this.actividadesCrmService.actualizarActividad(actividad.id, result.actividad)
                    .subscribe({
                        next: () => {
                            this.snackBar.open('✓ Actividad actualizada', 'Cerrar', { duration: 3000 });

                            // Sincronizar si cambió
                            if (result.sincronizacion.google && !actividad.googleCalendarEventId) {
                                this.sincronizarConGoogle(actividad.id);
                            }
                            if (result.sincronizacion.outlook && !actividad.outlookEventId) {
                                this.sincronizarConOutlook(actividad.id);
                            }
                        },
                        error: (error) => {
                            console.error('Error al actualizar actividad:', error);
                            this.snackBar.open('✗ Error al actualizar actividad', 'Cerrar', { duration: 3000 });
                        }
                    });
            }
        });
    }

    completarActividad(actividad: ActividadCRM): void {
        let resultado = null;

        // Si es visita a obra, pedir resultado
        if (actividad.tipo === 'visita_obra') {
            // TODO: Abrir modal para registrar resultado de visita
            resultado = {
                asistio: true,
                observaciones: 'Visita completada',
                probabilidadCierre: 75
            };
        }

        this.actividadesCrmService.completarActividad(actividad.id, resultado)
            .subscribe({
                next: () => {
                    this.snackBar.open('✓ Actividad completada', 'Cerrar', { duration: 3000 });
                },
                error: (error) => {
                    console.error('Error al completar actividad:', error);
                    this.snackBar.open('✗ Error al completar actividad', 'Cerrar', { duration: 3000 });
                }
            });
    }

    marcarRecordatorioLeido(recordatorio: RecordatorioAutomatico): void {
        this.actividadesCrmService.marcarRecordatorioLeido(recordatorio.id)
            .subscribe({
                next: () => {
                    // El servicio ya actualiza la lista automáticamente
                },
                error: (error) => {
                    console.error('Error al marcar recordatorio:', error);
                }
            });
    }

    // ========== SINCRONIZACIÓN CON CALENDARIOS ==========

    configurarSincronizacion(proveedor: 'google' | 'outlook'): void {
        const url = proveedor === 'google'
            ? 'http://localhost:3000/api/v1/actividades-crm/auth/google'
            : 'http://localhost:3000/api/v1/actividades-crm/auth/outlook';

        // Abrir ventana de autenticación OAuth2 directamente
        window.open(url, '_blank', 'width=600,height=700');

        this.snackBar.open(
            `🔐 Autenticando con ${proveedor === 'google' ? 'Google' : 'Outlook'}...`,
            'Cerrar',
            { duration: 5000 }
        );

        // Escuchar respuesta de la ventana emergente
        window.addEventListener('message', (event) => {
            if (event.data.type === 'GOOGLE_AUTH_SUCCESS') {
                console.log('Token de Google recibido:', event.data.token);
                // Guardar token (idealmente en un servicio de estado, aquí en localStorage por simplicidad)
                localStorage.setItem('google_access_token', event.data.token);

                this.snackBar.open('✅ Conexión con Google Calendar exitosa', 'OK', { duration: 5000 });
                // Aquí podrías recargar eventos o actualizar la UI
            }

            if (event.data.type === 'OUTLOOK_AUTH_SUCCESS') {
                console.log('Token de Outlook recibido:', event.data.token);
                localStorage.setItem('outlook_access_token', event.data.token);
                this.snackBar.open('✅ Conexión con Microsoft Outlook exitosa', 'OK', { duration: 5000 });
            }
        }, { once: false }); // once: false para permitir múltiples autenticaciones sin recargar
    }

    sincronizarAhora(): void {
        const proveedor = this.sincronizacionCalendario?.proveedor || 'google';

        this.actividadesCrmService.sincronizarTodas(proveedor)
            .subscribe({
                next: () => {
                    if (this.sincronizacionCalendario) {
                        this.sincronizacionCalendario.ultimaSincronizacion = new Date();
                    }
                    this.snackBar.open(
                        '✓ Sincronización completada',
                        'Cerrar',
                        { duration: 3000 }
                    );
                },
                error: (error) => {
                    console.error('Error al sincronizar:', error);
                    this.snackBar.open(
                        '✗ Error en la sincronización',
                        'Cerrar',
                        { duration: 3000 }
                    );
                }
            });
    }

    private sincronizarConGoogle(actividadId: number): void {
        this.actividadesCrmService.sincronizarConGoogle(actividadId)
            .subscribe({
                next: () => {
                    this.snackBar.open('✓ Sincronizado con Google Calendar', 'Cerrar', { duration: 2000 });
                },
                error: (error: any) => {
                    console.error('Error al sincronizar con Google:', error);
                    this.snackBar.open('⚠️ No se pudo sincronizar con Google Calendar', 'Cerrar', { duration: 3000 });
                }
            });
    }

    private sincronizarConOutlook(actividadId: number): void {
        this.actividadesCrmService.sincronizarConOutlook(actividadId)
            .subscribe({
                next: () => {
                    this.snackBar.open('✓ Sincronizado con Outlook', 'Cerrar', { duration: 2000 });
                },
                error: (error: any) => {
                    console.error('Error al sincronizar con Outlook:', error);
                    this.snackBar.open('⚠️ No se pudo sincronizar con Outlook', 'Cerrar', { duration: 3000 });
                }
            });
    }

    getRecordatoriosNoLeidos(): number {
        return this.actividadesCrmService.getRecordatoriosNoLeidos().length;
    }

    // ========== MÉTODOS AUXILIARES ==========

    getEstadoDescripcion(estado: string): string {
        const descripciones: { [key: string]: string } = {
            '': 'Mostrar todos los estados',
            'disponible': 'Equipo disponible para arriendo',
            'alquilado': 'Equipo actualmente en arriendo',
            'instalacion': 'Equipo en proceso de instalación',
            'mantenimiento': 'Equipo en mantenimiento preventivo o correctivo',
            'transito': 'Equipo en tránsito hacia obra',
            'desmontaje': 'Equipo en proceso de desmontaje',
            'reservado': 'Equipo reservado para próximo proyecto'
        };
        return descripciones[estado] || estado;
    }

    isDragTarget(day: Date, equipo: Equipo): boolean {
        // Implementar lógica de drag target si es necesario
        return false;
    }

    onDragOver(event: DragEvent, day: Date, equipo: Equipo): void {
        event.preventDefault();
        // Implementar lógica de drag over
    }

    onDragLeave(): void {
        // Implementar lógica de drag leave
    }

    getEstadoColor(tipo: string): string {
        const colors: { [key: string]: string } = {
            'disponible': this.paletaIndustrial.disponible,
            'alquilado': this.paletaIndustrial.arriendoConfirmado,
            'mantenimiento': this.paletaIndustrial.mantenimiento,
            'instalacion': this.paletaIndustrial.montajeLogistica,
            'transito': this.paletaIndustrial.montajeLogistica,
            'desmontaje': this.paletaIndustrial.montajeLogistica,
            'reservado': this.paletaIndustrial.reservaTemporal
        };
        return colors[tipo] || '#64748b';
    }

    getEstadoIcon(tipo: string): string {
        const icons: { [key: string]: string } = {
            'disponible': 'check_circle',
            'alquilado': 'business_center',
            'mantenimiento': 'build',
            'instalacion': 'construction',
            'transito': 'local_shipping',
            'desmontaje': 'engineering',
            'reservado': 'lock_clock'
        };
        return icons[tipo] || 'circle';
    }

    getActividadIcon(tipo: ActividadCRM['tipo']): string {
        const icons: { [key: string]: string } = {
            'recordatorio': 'notifications_active',
            'visita_obra': 'location_on',
            'llamada': 'phone',
            'reunion': 'groups',
            'email': 'email',
            'propuesta': 'description'
        };
        return icons[tipo] || 'event';
    }

    getActividadColor(tipo: ActividadCRM['tipo']): string {
        const colors: { [key: string]: string } = {
            'recordatorio': '#FB6340',
            'visita_obra': '#1A2B48',
            'llamada': '#2DCE89',
            'reunion': '#8965E5',
            'email': '#64748b',
            'propuesta': '#94A3B8'
        };
        return colors[tipo] || '#64748b';
    }

    getPrioridadColor(prioridad: ActividadCRM['prioridad']): string {
        const colors: { [key: string]: string } = {
            'baja': '#94a3b8',
            'media': '#3b82f6',
            'alta': '#f59e0b',
            'urgente': '#ef4444'
        };
        return colors[prioridad] || '#6b7280';
    }

    formatearDuracion(minutos?: number): string {
        if (!minutos) {
            return 'No especificada';
        }
        const horas = Math.floor(minutos / 60);
        const mins = minutos % 60;
        return mins > 0 ? `${horas}h ${mins}min` : `${horas}h`;
    }

    // ========== SWITCH DE VISTAS & CALENDARIO ==========

    cambiarModoVisualizacion(modo: 'gantt' | 'calendario'): void {
        this.modoVisualizacion = modo;

        if (modo === 'calendario') {
            if (!this.equipoSeleccionadoCalendario && this.equipos.length > 0) {
                this.equipoSeleccionadoCalendario = this.equipos[0];
            }
            this.generarDiasCalendarioMensual();
        } else {
            this.generarTimeline();
        }
    }

    seleccionarEquipoParaCalendario(equipo: Equipo): void {
        this.equipoSeleccionadoCalendario = equipo;
        this.modoVisualizacion = 'calendario';
        this.generarDiasCalendarioMensual();
    }

    generarDiasCalendarioMensual(): void {
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();

        const firstDay = new Date(year, month, 1);
        const startDate = new Date(firstDay);
        const dayOfWeek = startDate.getDay() || 7;
        startDate.setDate(startDate.getDate() - (dayOfWeek - 1));

        this.diasCalendario = [];
        const iterDate = new Date(startDate);

        for (let i = 0; i < 42; i++) {
            this.diasCalendario.push(new Date(iterDate));
            iterDate.setDate(iterDate.getDate() + 1);
        }

        if (this.equipoSeleccionadoCalendario) {
            this.mapearEventosCalendario(this.equipoSeleccionadoCalendario);
        } else {
            this.eventosCalendarioMes = [];
        }
    }

    mapearEventosCalendario(equipo: Equipo): void {
        // Buscar el timeline del equipo seleccionado
        let timeline = this.equiposTimeline.find(t => t.equipo.id === equipo.id);

        // Si no existe timeline (porque no se generó para todos), buscar eventos directamente o simular con la lista cargada
        if (!timeline) {
            // Intentar generar on-the-fly si tenemos los datos del equipo
            const eventos = this.generarEventosEquipo(equipo);
            this.eventosCalendarioMes = eventos;
            return;
        }

        this.eventosCalendarioMes = timeline.eventos;
    }

    esMismoMes(date: Date): boolean {
        return date.getMonth() === this.currentDate.getMonth();
    }

    esHoy(date: Date): boolean {
        const hoy = new Date();
        return date.getDate() === hoy.getDate() &&
            date.getMonth() === hoy.getMonth() &&
            date.getFullYear() === hoy.getFullYear();
    }

    esFechaEnRango(date: Date, inicio: Date | string, fin: Date | string): boolean {
        const d = new Date(date);
        d.setHours(0, 0, 0, 0);

        const i = new Date(inicio);
        i.setHours(0, 0, 0, 0);

        const f = new Date(fin);
        f.setHours(0, 0, 0, 0);

        return d.getTime() >= i.getTime() && d.getTime() <= f.getTime();
    }

    // ========== BÚSQUEDA FLOTA (NUEVO) ==========

    buscarEquipos(): void {
        const val = this.searchControl.value;
        const terminoRaw = typeof val === 'string' ? val : (val as any)?.nombre;
        const termino = (terminoRaw || '').trim().toLowerCase();

        this.terminoBusqueda = terminoRaw || ''; // Sincronizar propiedad legacy

        if (!termino) {
            this.limpiarBusqueda();
            return;
        }

        this.loading = true;
        this.busquedaRealizada = true;
        // Feedback visual mínimo
        // Eliminamos snackbar 'Buscando' porque ahora es instantáneo

        // Filtrado Local usando todosEquipos (optimización)
        this.equipos = this.todosEquipos.filter(e =>
            e.nombre.toLowerCase().includes(termino) ||
            (e.marca && e.marca.toLowerCase().includes(termino)) ||
            (e.modelo && e.modelo.toLowerCase().includes(termino))
        );

        if (this.equipos.length === 1) {
            this.equipoSeleccionadoCalendario = this.equipos[0];
            if (this.modoVisualizacion === 'calendario') {
                this.generarDiasCalendarioMensual();
            }
        } else {
            // Si hay múltiples resultados, no preseleccionamos uno para calendario específico
            // a menos que lógica futura lo requiera
            this.equipoSeleccionadoCalendario = null;
        }

        this.generarTimeline();
        this.loading = false;

        if (this.equipos.length === 0) {
            this.snackBar.open('No se encontraron equipos.', 'Cerrar', { duration: 3000 });
        }
    }

    limpiarBusqueda(): void {
        this.terminoBusqueda = '';
        this.searchControl.setValue('');
        this.equipos = [];
        this.equiposTimeline = [];
        this.busquedaRealizada = false;
        this.equipoSeleccionadoCalendario = null;
    }
}
