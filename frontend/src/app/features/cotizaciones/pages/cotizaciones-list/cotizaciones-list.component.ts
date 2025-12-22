import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DragDropModule, CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { CotizacionesService, Cotizacion } from '../../services/cotizaciones.service';
import { AuthService } from '../../../../auth/services/auth.service';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { TemplateRef, ViewChild } from '@angular/core';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSelectModule } from '@angular/material/select';
import { SidebarComponent } from '../../../../shared/components/sidebar/sidebar.component';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatInputModule } from '@angular/material/input';
import { MatChipsModule } from '@angular/material/chips';
import { MatMenuModule } from '@angular/material/menu';
import { MatDatepickerModule } from '@angular/material/datepicker';

@Component({
    selector: 'app-cotizaciones-list',
    standalone: true,
    imports: [
        CommonModule,
        RouterModule,
        FormsModule,
        ReactiveFormsModule,
        DragDropModule,
        MatTableModule,
        MatPaginatorModule,
        MatSortModule,
        MatInputModule,
        MatButtonModule,
        MatIconModule,
        MatChipsModule,
        MatMenuModule,
        MatDialogModule,
        MatDatepickerModule,
        MatNativeDateModule,
        MatSelectModule,
        SidebarComponent
    ],
    templateUrl: './cotizaciones-list.component.html',
    styleUrls: ['./cotizaciones-list.component.css']
})
export class CotizacionesListComponent implements OnInit {
    cotizaciones: Cotizacion[] = [];
    cotizacionesByStatus: { [key: string]: Cotizacion[] } = {};
    loading = false;
    error: string | null = null;

    viewMode: 'list' | 'kanban' = 'list';

    kanbanColumns = [
        { id: 'draft', title: 'Borrador', color: '#e0e0e0' },
        { id: 'revision_interna', title: 'Oficina Técnica', color: '#fff9c4' },
        { id: 'aprobacion_gerencial', title: 'Validada', color: '#ffecb3' },
        { id: 'enviada', title: 'Enviada', color: '#bbdefb' },
        { id: 'cliente_revisando', title: 'Negociación', color: '#d1c4e9' },
        { id: 'aceptada', title: 'Ganada', color: '#c8e6c9' },
        { id: 'perdida', title: 'Perdida', color: '#ffcdd2' }
    ];

    // Filtros
    filtros = {
        search: '',
        estado: '',
        cliente_id: null,
        vendedor_id: null,
        fecha_desde: '',
        fecha_hasta: ''
    };

    // Sidebar
    sidebarOpen = false;
    userName = '';
    userRole = '';
    isCommercialArea = false; // Detecta si estamos en el área comercial


    // Search per column
    columnSearch: { [key: string]: string } = {};
    showColumnSearch: { [key: string]: boolean } = {};

    // Quick View
    selectedCotizacion: Cotizacion | null = null;
    @ViewChild('quickViewDialog') quickViewDialog!: TemplateRef<any>;

    constructor(
        private cotizacionesService: CotizacionesService,
        private authService: AuthService,
        private router: Router,
        private dialog: MatDialog
    ) { }

    ngOnInit(): void {
        // Detectar si estamos en el área comercial
        this.isCommercialArea = this.router.url.includes('/comercial/');

        this.checkScreenSize(); // Auto-open sidebar on desktop
        this.cargarCotizaciones();
        const user = this.authService.currentUserValue;
        this.userName = user?.nombre_usuario || 'Usuario';
        this.userRole = user?.rol || '';

        // Init column search
        this.kanbanColumns.forEach(c => {
            this.columnSearch[c.id] = '';
            this.showColumnSearch[c.id] = false;
        });
    }

    getNewQuoteRoute(): string {
        // Si estamos en el área comercial, usar la ruta del CPQ
        if (this.router.url.includes('/comercial/')) {
            return '/comercial/cotizador/nueva';
        }
        // Si estamos en el área admin, usar la ruta estándar
        return '/cotizaciones/nueva';
    }

    checkScreenSize() {
        if (window.innerWidth >= 1024) {
            this.sidebarOpen = true;
        }
    }

    openQuickView(cotizacion: Cotizacion, event?: Event): void {
        if (event) {
            event.stopPropagation();
            event.preventDefault();
        }
        this.selectedCotizacion = cotizacion;
        this.dialog.open(this.quickViewDialog, {
            width: '600px',
            maxWidth: '90vw',
            panelClass: 'quick-view-dialog'
        });
    }

    closeQuickView(): void {
        this.dialog.closeAll();
        this.selectedCotizacion = null;
    }

    navigateToDetail(): void {
        const id = this.selectedCotizacion?.id;
        console.log('Intento de navegación a detalle. ID:', id);

        this.closeQuickView();

        if (id) {
            this.router.navigate(['/cotizaciones', id]).then(success => {
                if (success) {
                    console.log('Navegación exitosa');
                } else {
                    console.error('Navegación fallida');
                }
            }).catch(err => {
                console.error('Error en navegación:', err);
            });
        }
    }

    toggleSidebar(): void {
        this.sidebarOpen = !this.sidebarOpen;
    }

    navigateTo(route: string): void {
        this.router.navigate([route]);
        this.sidebarOpen = false;
    }

    logout(): void {
        this.authService.logout();
        this.router.navigate(['/login']);
    }

    cargarCotizaciones(): void {
        this.loading = true;
        this.error = null;

        const statusMap: { [key: string]: any } = {
            // New Backend States -> Frontend Column IDs
            'borrador': 'draft',
            'en_evaluacion': 'revision_interna',
            'observada': 'draft', // Regresa a borrador/comercial
            'validada_tecnica': 'aprobacion_gerencial',
            'generada': 'enviada',
            'negociacion': 'cliente_revisando',
            'aprobada': 'aceptada',
            'rechazada': 'perdida',
            'vencida': 'perdida',

            // Legacy fallbacks
            'pendiente': 'enviada',
            'revision': 'cliente_revisando',
            'convertida': 'aceptada'
        };

        this.cotizacionesService.getAll(this.filtros).subscribe({
            next: (data) => {
                console.log('Raw cotizaciones data:', data); // DEBUG
                // Normalizar estados para soportar datos legacy 'borrador'
                this.cotizaciones = data.map(c => {
                    const rawState = c.estado ? String(c.estado).toLowerCase().trim() : 'draft';
                    const mapped = statusMap[rawState] || 'draft'; // Fallback to draft
                    return {
                        ...c,
                        estado: mapped
                    };
                });
                console.log('Normalized cotizaciones:', this.cotizaciones); // DEBUG
                this.organizeByStatus();
                this.loading = false;
            },
            error: (err) => {
                this.error = 'Error al cargar las cotizaciones';
                this.loading = false;
                console.error(err);
            }
        });
    }

    organizeByStatus(): void {
        // Initialize arrays
        this.kanbanColumns.forEach(col => {
            this.cotizacionesByStatus[col.id] = [];
        });

        const statusMap: { [key: string]: string } = {
            // Self-mapping for normalized states
            'draft': 'draft',
            'revision_interna': 'revision_interna',
            'aprobacion_gerencial': 'aprobacion_gerencial',
            'enviada': 'enviada',
            'cliente_revisando': 'cliente_revisando',
            'aceptada': 'aceptada',
            'perdida': 'perdida'
        };

        // Distribute
        this.cotizaciones.forEach(cot => {
            const mappedStatus = statusMap[cot.estado] || 'draft';

            if (this.cotizacionesByStatus[mappedStatus]) {
                this.cotizacionesByStatus[mappedStatus].push(cot);
            } else {
                console.warn('Status not mapped to column:', cot.estado, mappedStatus);
                this.cotizacionesByStatus['draft'].push(cot);
            }
        });
    }

    getFilteredList(columnId: string): Cotizacion[] {
        const list = this.cotizacionesByStatus[columnId] || [];
        const term = (this.columnSearch[columnId] || '').toLowerCase();

        if (!term) return list;

        return list.filter(item =>
            item.codigo.toLowerCase().includes(term) ||
            item.cliente?.nombre_fantasia?.toLowerCase().includes(term) ||
            item.cliente?.rut?.toLowerCase().includes(term)
        );
    }

    toggleColumnSearch(columnId: string): void {
        this.showColumnSearch[columnId] = !this.showColumnSearch[columnId];
        if (!this.showColumnSearch[columnId]) {
            this.columnSearch[columnId] = ''; // Clear when closing
        }
    }

    drop(event: CdkDragDrop<Cotizacion[]>): void {
        if (event.previousContainer === event.container) {
            // Reordering within same column (filtered or not)
            // If filtered, we can't reliably reorder the main list strictly by index, 
            // but for UI feel let's try to swap in the main list.
            // Actually, if filtered, reordering is ambiguous. 
            // We will just return if search is active to be safe? 
            // Or just try to move item in the view array provided by event.container.data (which is transient)
            // But we need to update the source of truth `cotizacionesByStatus`.

            // To simplify: If searching, disable reordering (or just do nothing).
            // But dragging between columns works.
            const columnId = event.container.id;
            if (this.columnSearch[columnId]) {
                return; // Disable reordering when filtering
            }
            moveItemInArray(this.cotizacionesByStatus[columnId], event.previousIndex, event.currentIndex);

        } else {
            // Moving between columns
            const cotizacion = event.item.data as Cotizacion;
            const previousStatus = cotizacion.estado; // Should match event.previousContainer.id usually (mapped)
            // But wait, cotizacion.estado might be the OLD 'borrador' string, but we mapped it to 'draft' column. 
            // The object reference is what matters.

            const nuevoEstado = event.container.id;
            const previousColumnId = event.previousContainer.id;

            // Remove from previous column source array
            const prevList = this.cotizacionesByStatus[previousColumnId];
            const indexInPrev = prevList.indexOf(cotizacion);
            if (indexInPrev > -1) {
                prevList.splice(indexInPrev, 1);
            }

            // Add to new column source array (at specific index if possible, or just push)
            const targetList = this.cotizacionesByStatus[nuevoEstado];
            // If target is filtered, event.currentIndex is index in filtered list.
            // We can just add to top or bottom? Or try to respect index.
            // Let's just push to target list end for simplicity or usage of splice if not filtered.
            if (this.columnSearch[nuevoEstado]) {
                targetList.push(cotizacion); // Just add
            } else {
                targetList.splice(event.currentIndex, 0, cotizacion);
            }

            // Update local object
            cotizacion.estado = nuevoEstado as any;

            // Call backend with correct endpoint for Status Change
            this.cotizacionesService.updateStatus(cotizacion.id, nuevoEstado).subscribe({
                next: () => {
                    // Success
                    // Optional: Refresh data to get side-effects like "Fecha Aprobacion"
                },
                error: (err) => {
                    console.error('Error updating status', err);
                    alert('Error al actualizar el estado de la cotización');
                    this.cargarCotizaciones(); // Reload to sync
                }
            });
        }
    }

    toggleView(mode: 'list' | 'kanban'): void {
        this.viewMode = mode;
    }

    aplicarFiltros(): void {
        this.cargarCotizaciones();
    }

    limpiarFiltros(): void {
        this.filtros = {
            search: '',
            estado: '',
            cliente_id: null,
            vendedor_id: null,
            fecha_desde: '',
            fecha_hasta: ''
        };
        this.cargarCotizaciones();
    }

    getColumnTotal(statusId: string): number {
        const items = this.cotizacionesByStatus[statusId] || [];
        return items.reduce((sum, item) => sum + (Number(item.total) || 0), 0);
    }

    getEstadoClass(estado: string): string {
        const classes: any = {
            'draft': 'estado-borrador', // Reuse existing classes map or update CSS? I'll reuse 'estado-borrador' for draft
            'enviada': 'estado-pendiente', // Enviada uses pending style
            'revision_interna': 'estado-revision',
            'aprobacion_gerencial': 'estado-revision-gerencial', // New class needed or reuse?
            'cliente_revisando': 'estado-cliente',
            'aceptada': 'estado-aprobada',
            'cerrada': 'estado-convertida',
            'perdida': 'estado-rechazada'
        };
        // Fallback for old values if DB not full migrated immediately (though we changed enum)
        return classes[estado] || `estado-${estado}`;
    }

    getEstadoLabel(estado: string): string {
        const labels: any = {
            'draft': 'Borrador',
            'enviada': 'Enviada',
            'revision_interna': 'Rev. Interna',
            'aprobacion_gerencial': 'Aprob. Gerencial',
            'cliente_revisando': 'Cliente Revisando',
            'aceptada': 'Aceptada',
            'cerrada': 'Cerrada',
            'perdida': 'Perdida'
        };
        return labels[estado] || estado;
    }

    getEstadoIcon(estado: string): string {
        const icons: any = {
            'draft': 'edit_note',
            'borrador': 'edit_note', // Legacy fallback
            'enviada': 'send',
            'revision_interna': 'rate_review',
            'aprobacion_gerencial': 'shield',
            'cliente_revisando': 'how_to_reg',
            'aceptada': 'check_circle',
            'cerrada': 'lock',
            'perdida': 'cancel'
        };
        return icons[estado] || 'help_outline'; // Fallback icon
    }

    canEdit(cotizacion: Cotizacion): boolean {
        // console.log('Checking edit for:', cotizacion.id, cotizacion.estado);
        const can = ['draft', 'borrador'].includes(cotizacion.estado);
        // if (!can) console.log('Edit denied for state:', cotizacion.estado);
        return can;
    }

    canDelete(cotizacion: Cotizacion): boolean {
        return ['draft', 'borrador'].includes(cotizacion.estado);
    }

    eliminar(id: number): void {
        if (confirm('¿Estás seguro de eliminar esta cotización?')) {
            this.cotizacionesService.delete(id).subscribe({
                next: () => {
                    // Update local state optimistic/immediately
                    this.cotizaciones = this.cotizaciones.filter(c => c.id !== id);
                    this.organizeByStatus();
                },
                error: (err) => {
                    const errorMessage = err.error?.message || 'Error al eliminar la cotización';
                    alert(`No se pudo eliminar: ${errorMessage}\n\nNota: Si el error persiste, por favor reinicia el backend (servidor) para aplicar los últimos cambios.`);
                    console.error('Delete error:', err);
                    // Revert or reload if error
                    this.cargarCotizaciones();
                }
            });
        }
    }
}
