
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CotizacionesService } from '../../data-access/cotizaciones.service';
import { MatIconModule } from '@angular/material/icon';

@Component({
    selector: 'app-cotizacion-detalle',
    standalone: true,
    imports: [CommonModule, MatIconModule, RouterModule],
    templateUrl: './cotizacion-detalle.component.html',
    styleUrls: ['./cotizacion-detalle.component.css']
})
export class CotizacionDetalleComponent implements OnInit {
    cotizacion: any = null;
    loading = true;
    error: string | null = null;
    items: any[] = [];
    itemsFijos: any[] = [];
    itemsMensuales: any[] = [];
    versiones: any[] = [];

    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private cotizacionesService: CotizacionesService
    ) { }

    ngOnInit(): void {
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.loadCotizacion(+id);
        } else {
            this.error = 'ID no válido';
            this.loading = false;
        }
    }

    loadCotizacion(id: number) {
        this.loading = true;
        this.cotizacionesService.getById(id).subscribe({
            next: (data) => {
                this.cotizacion = data;
                this.items = (data.items || []).map((item: any) => {
                    // Procesar detalle_rentabilidad si existe
                    if (item.detalle_rentabilidad && typeof item.detalle_rentabilidad === 'string') {
                        try {
                            item.profitParams = JSON.parse(item.detalle_rentabilidad);
                        } catch (e) {
                            console.error('Error parsing rentabilidad', e);
                        }
                    }
                    return item;
                });

                this.itemsFijos = this.items.filter(i => !i.es_mensual && i.tipo !== 'equipo'); // Asumimos equipo siempre mensual por ahora o flag
                // O mejor aun, usamos la flag estricta si el backend la envía bien.
                // Como "es_mensual" es nuevo, para items viejos usamos fallback tipo == equipo
                this.itemsMensuales = this.items.filter(i => i.es_mensual || i.tipo === 'equipo');
                this.itemsFijos = this.items.filter(i => !this.itemsMensuales.includes(i));

                // Cargar historial de versiones
                this.cotizacionesService.getVersions(id).subscribe((vers: any) => {
                    this.versiones = vers;
                });

                this.loading = false;
            },
            error: (err: any) => {
                console.error(err);
                this.error = 'No se pudo cargar la cotización.';
                this.loading = false;
            }
        });
    }

    // Métodos de cambio de estado (integrando backend)
    cambiarEstado(nuevoEstado: string) {
        if (!this.cotizacion) return;

        // Si el estado es "en_revision", quizás deberíamos preguntar si crear nueva versión o solo cambiar estado
        // Aunque el flujo sugiere que "En Revisión" es un estado.
        // La creación de versión es una acción explícita.

        if (confirm(`¿Estás seguro de cambiar el estado a ${nuevoEstado}? Esto puede afectar la disponibilidad de los equipos.`)) {
            this.cotizacionesService.updateStatus(this.cotizacion.id, nuevoEstado).subscribe({
                next: (updated) => {
                    this.cotizacion = updated; // Refrescar vista
                    alert('Estado actualizado correctamente');
                },
                error: (err: any) => {
                    alert('Error al cambiar estado: ' + (err.error?.message || err.message));
                }
            });
        }
    }

    crearNuevaVersion() {
        if (!this.cotizacion) return;

        if (confirm('¿Desea crear una NUEVA VERSIÓN de esta cotización? (Se duplicarán los ítems y se aislarán los cambios)')) {
            this.loading = true;
            this.cotizacionesService.createVersion(this.cotizacion.id).subscribe({
                next: (nuevaCot) => {
                    alert('Nueva versión creada con éxito: ' + nuevaCot.codigo);
                    // Navegar a la nueva versión
                    this.router.navigate(['/cotizaciones', nuevaCot.id]);
                    // Reload to ensure URL change is reflected if router doesn't automatically (same component)
                    // But router.navigate should work. If ID changes, ngOnInit runs if configured or we need subscribr to param map
                },
                error: (err: any) => {
                    this.loading = false;
                    alert('Error al crear versión: ' + (err.error?.message || err.message));
                }
            });
        }
    }

    volver() {
        this.router.navigate(['/cotizaciones']);
    }

    getEstadoIndex(estado: string): number {
        const flow = [
            ['borrador'],
            ['en_evaluacion', 'observada', 'validada_tecnica'],
            ['generada', 'negociacion'],
            ['enviada', 'cliente_revisando', 'en_revision'],
            ['aceptada', 'rechazada', 'cerrada', 'perdida', 'en_ejecucion', 'cancelada']
        ];
        return flow.findIndex(group => group.includes(estado));
    }
}

