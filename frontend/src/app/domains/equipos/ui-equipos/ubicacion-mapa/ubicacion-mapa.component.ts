import { Component, OnInit, OnDestroy, AfterViewInit, Input, Output, EventEmitter, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import * as L from 'leaflet';
import { environment } from '@env/environment';
import { EquipoUbicacion, TipoUbicacion } from '../../data-access/equipos.service';

@Component({
  selector: 'app-ubicacion-mapa',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './ubicacion-mapa.component.html',
  styleUrls: ['./ubicacion-mapa.component.css']
})
export class UbicacionMapaComponent implements OnInit, AfterViewInit, OnDestroy {
  @Input() ubicaciones: EquipoUbicacion[] = [];
  @Output() cerrarUbicacion = new EventEmitter<number>();
  @Output() verDetalles = new EventEmitter<number>();
  @Output() reasignar = new EventEmitter<number>();

  private map!: L.Map;
  private markers: L.Marker[] = [];
  private currentTileLayer!: L.TileLayer;
  private searchMarker?: L.Marker;
  satelliteView = false;

  // Controles
  private searchControl: any;
  private patioListControl: any;

  // Iconos personalizados
  private iconPatio!: L.DivIcon;
  private iconObra!: L.DivIcon;

  constructor(private zone: NgZone) { }

  ngOnInit(): void {
    this.initializeIcons();
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.initializeMap();
      this.addControls();
      this.addMarkers();
    }, 100);
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
    }
  }

  private initializeIcons(): void {
    // Definir iconos personalizados con estilo moderno
    this.iconPatio = L.divIcon({
      className: 'custom-marker-patio',
      html: `
        <div style="background: #4f46e5; width: 34px; height: 34px; border-radius: 12px; border: 2.5px solid white; box-shadow: 0 4px 12px rgba(79, 70, 229, 0.4); display: flex; align-items: center; justify-content: center; color: white; transform: rotate(45deg); overflow: hidden;">
          <div style="transform: rotate(-45deg); font-family: 'Inter', sans-serif; font-weight: 800; font-size: 14px;">P</div>
        </div>
      `,
      iconSize: [34, 34],
      iconAnchor: [17, 17],
      popupAnchor: [0, -17]
    });

    this.iconObra = L.divIcon({
      className: 'custom-marker-obra',
      html: `
        <div style="background: #10b981; width: 34px; height: 34px; border-radius: 12px; border: 2.5px solid white; box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4); display: flex; align-items: center; justify-content: center; color: white; transform: rotate(45deg); overflow: hidden;">
          <div style="transform: rotate(-45deg); font-family: 'Inter', sans-serif; font-weight: 800; font-size: 14px;">O</div>
        </div>
      `,
      iconSize: [34, 34],
      iconAnchor: [17, 17],
      popupAnchor: [0, -17]
    });
  }

  private initializeMap(): void {
    // Coordenadas centrales de Chile (o Santiago por defecto)
    const centerLat = -33.4489;
    const centerLng = -70.6693;

    this.map = L.map('map', {
      center: [centerLat, centerLng],
      zoom: 10,
      zoomControl: false
    });

    // Agregar control de zoom en una posición mejor
    L.control.zoom({
      position: 'bottomright'
    }).addTo(this.map);

    // Capa base inicial (OpenStreetMap)
    this.currentTileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(this.map);
  }

  private addControls(): void {
    this.addLayerToggleControl();
    this.addAddressSearchControl(); // Buscador de direcciones (existente)
    this.addEquipmentSearchControl(); // Nuevo buscador de equipos
    // Eliminado: this.addPatioListControl();
  }

  // --- CONTROL: Toggle Capas (Satélite / Mapa) ---
  private addLayerToggleControl(): void {
    const LayerControl = L.Control.extend({
      options: { position: 'topright' },
      onAdd: () => {
        const container = L.DomUtil.create('div', 'leaflet-control-custom');
        container.innerHTML = this.satelliteView ? '🗺️' : '🛰️';
        container.title = 'Cambiar capa';
        container.onclick = (e) => {
          L.DomEvent.stopPropagation(e);
          this.toggleMapLayer(container);
        };
        return container;
      }
    });
    new LayerControl().addTo(this.map);
  }

  private toggleMapLayer(btn: HTMLElement): void {
    this.satelliteView = !this.satelliteView;
    this.map.removeLayer(this.currentTileLayer);

    if (this.satelliteView) {
      this.currentTileLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        attribution: 'Tiles &copy; Esri'
      });
      btn.innerHTML = '🗺️';
    } else {
      this.currentTileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      });
      btn.innerHTML = '🛰️';
    }
    this.currentTileLayer.addTo(this.map);
  }

  // --- CONTROL: Buscador de Direcciones (Nominatim) ---
  private addAddressSearchControl(): void {
    const SearchControl = L.Control.extend({
      options: { position: 'topleft' },
      onAdd: () => {
        const container = L.DomUtil.create('div', 'leaflet-control-search');
        const input = L.DomUtil.create('input', 'search-input', container) as HTMLInputElement;
        input.placeholder = '🔍 Buscar dirección...';

        const resultsDiv = L.DomUtil.create('div', 'search-results', container);
        resultsDiv.style.display = 'none';

        let searchTimeout: any;

        L.DomEvent.on(input, 'input', () => {
          clearTimeout(searchTimeout);
          const query = input.value.trim();
          if (query.length < 3) {
            resultsDiv.style.display = 'none';
            return;
          }
          searchTimeout = setTimeout(() => this.searchAddress(query, resultsDiv), 500);
        });

        L.DomEvent.disableClickPropagation(container);
        L.DomEvent.disableScrollPropagation(container);
        return container;
      }
    });
    new SearchControl().addTo(this.map);
  }

  // --- CONTROL: Buscador de Equipos ---
  private addEquipmentSearchControl(): void {
    const EquipmentSearchControl = L.Control.extend({
      options: { position: 'topleft' }, // Debajo del buscador de direcciones
      onAdd: () => {
        const container = L.DomUtil.create('div', 'leaflet-control-search');
        container.style.marginTop = '0'; // Pegado o cercano al otro

        const input = L.DomUtil.create('input', 'search-input', container) as HTMLInputElement;
        input.placeholder = '🚜 Buscar equipo por nombre...';

        const resultsDiv = L.DomUtil.create('div', 'search-results', container);
        resultsDiv.style.display = 'none';
        resultsDiv.style.maxHeight = '200px';
        resultsDiv.style.overflowY = 'auto';
        resultsDiv.style.backgroundColor = 'white'; // Asegurar fondo blanco

        L.DomEvent.on(input, 'input', () => {
          const query = input.value.trim().toLowerCase();
          resultsDiv.innerHTML = '';

          if (query.length < 1) {
            resultsDiv.style.display = 'none';
            return;
          }

          const matches = this.ubicaciones.filter(u =>
            u.equipo?.nombre.toLowerCase().includes(query) ||
            u.equipo?.tipo.toLowerCase().includes(query)
          );

          if (matches.length > 0) {
            resultsDiv.style.display = 'block';
            matches.forEach(u => {
              const item = L.DomUtil.create('div', 'patio-item', resultsDiv);
              item.innerHTML = `<strong>${u.equipo?.nombre}</strong> <small>(${u.tipoUbicacion})</small>`;
              item.onclick = () => {
                this.zoomToLocation(u.lat, u.lng);
                resultsDiv.style.display = 'none';
                input.value = u.equipo?.nombre || '';
              };
            });
          } else {
            resultsDiv.innerHTML = '<div style="padding:8px; color:#666">No encontrado</div>';
            resultsDiv.style.display = 'block';
          }
        });

        L.DomEvent.disableClickPropagation(container);
        return container;
      }
    });
    new EquipmentSearchControl().addTo(this.map);
  }


  private searchAddress(query: string, resultsDiv: HTMLElement): void {
    // Usar la URL base del entorno para consistencia
    const url = `${environment.apiUrl}/geocoding/search?q=${encodeURIComponent(query)}`;

    resultsDiv.innerHTML = '<div style="padding: 10px; color: #64748b; font-size: 12px;"><mat-icon style="font-size: 14px; vertical-align: middle; margin-right: 5px;">sync</mat-icon> Buscando...</div>';
    resultsDiv.style.display = 'block';

    fetch(url)
      .then(response => {
        if (!response.ok) throw new Error('Error en la búsqueda');
        return response.json();
      })
      .then((data: any[]) => {
        resultsDiv.innerHTML = '';
        if (data.length === 0) {
          resultsDiv.innerHTML = '<div style="padding: 10px; color: #64748b; font-size: 12px;">No se encontraron resultados en Chile</div>';
          return;
        }

        data.forEach(result => {
          const item = document.createElement('div');
          item.className = 'patio-item'; // Reutilizamos estilo de items
          item.style.padding = '10px 14px';
          item.style.borderBottom = '1px solid #f1f5f9';
          item.style.display = 'flex';
          item.style.alignItems = 'flex-start';
          item.style.gap = '8px';

          // Icono según tipo de resultado si fuera posible, o uno genérico
          item.innerHTML = `
            <span class="material-icons" style="font-size: 16px; color: #94a3b8; margin-top: 2px;">place</span>
            <div style="display: flex; flex-direction: column; overflow: hidden;">
                <span style="font-size: 13px; font-weight: 600; color: #1e293b; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${result.display_name.split(',')[0]}</span>
                <span style="font-size: 11px; color: #64748b; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${result.display_name.split(',').slice(1).join(',').trim()}</span>
            </div>
          `;

          item.addEventListener('click', () => {
            const lat = parseFloat(result.lat);
            const lon = parseFloat(result.lon);

            if (this.searchMarker) this.map.removeLayer(this.searchMarker);

            this.searchMarker = L.marker([lat, lon], {
              icon: L.icon({
                iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-blue.png',
                shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
                iconSize: [25, 41],
                iconAnchor: [12, 41],
                popupAnchor: [1, -34],
                shadowSize: [41, 41]
              })
            }).addTo(this.map).bindPopup(result.display_name).openPopup();

            this.map.setView([lat, lon], 16);
            resultsDiv.style.display = 'none';
          });

          resultsDiv.appendChild(item);
        });
      })
      .catch(err => {
        console.error('Geocoding error:', err);
        resultsDiv.innerHTML = '<div style="padding: 10px; color: #ef4444; font-size: 11px;">Error al conectar con el servicio</div>';
      });
  }

  // --- MARKERS y POPUPS ---

  private addMarkers(): void {
    // Limpiar markers existentes
    this.markers.forEach(marker => marker.remove());
    this.markers = [];

    this.ubicaciones.forEach(ubicacion => {
      const icon = ubicacion.tipoUbicacion === TipoUbicacion.PATIO ? this.iconPatio : this.iconObra;

      const marker = L.marker([ubicacion.lat, ubicacion.lng], { icon })
        .addTo(this.map);

      // Vincular popup usando contenido DOM
      marker.bindPopup(() => this.createPopupContent(ubicacion), {
        className: 'custom-popup',
        maxWidth: 300
      });

      this.markers.push(marker);
    });

    if (this.markers.length > 0) {
      this.fitBounds();
    }
  }

  private createPopupContent(ubicacion: EquipoUbicacion): HTMLElement {
    const container = document.createElement('div');
    const equipo = ubicacion.equipo;
    const tipoLabel = ubicacion.tipoUbicacion === TipoUbicacion.PATIO ? 'Patio' : 'Obra';
    const ubicacionAny = ubicacion as any;

    // Obtener datos
    const nombreObra = ubicacionAny.nombreObra || (ubicacion.obraId ? `Obra #${ubicacion.obraId}` : 'Patio Central');
    const direccion = ubicacionAny.direccion || 'Dirección no especificada';
    const obraId = ubicacion.obraId;

    container.innerHTML = `
      <div class="popup-header" style="background: #1e1b4b; padding: 16px; color: white; border-radius: 12px 12px 0 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
          <h3 style="margin: 0; font-size: 16px; font-weight: 800; letter-spacing: -0.025em;">${equipo?.nombre || 'Equipo #' + ubicacion.equipoId}</h3>
          <span class="tipo-badge" style="background: ${ubicacion.tipoUbicacion === TipoUbicacion.PATIO ? '#4f46e5' : '#10b981'}; padding: 4px 10px; border-radius: 6px; font-size: 10px; font-weight: 700; text-transform: uppercase; border: 1px solid rgba(255,255,255,0.2);">${tipoLabel}</span>
        </div>
        <div style="font-size: 12px; opacity: 0.8; font-weight: 500;">${equipo?.marca || 'Sin Marca'} • ${equipo?.modelo || 'Sin Modelo'}</div>
      </div>
      <div class="popup-body" style="padding: 20px; background: white; border-radius: 0 0 12px 12px;">
        <div class="popup-info" style="display: flex; flex-direction: column; gap: 14px; margin-bottom: 20px;">
          <div class="info-row" style="display: flex; align-items: center; gap: 12px;">
            <span class="material-icons" style="font-size: 18px; color: #2563eb;">settings_suggest</span>
            <div style="display: flex; flex-direction: column;">
              <span style="font-size: 11px; color: #64748b; font-weight: 600; text-transform: uppercase;">Tipo de Unidad</span>
              <span style="font-size: 13px; color: #1e293b; font-weight: 600;">${equipo?.tipo || 'N/A'}</span>
            </div>
          </div>
          <div class="info-row" style="display: flex; align-items: center; gap: 12px;">
            <span class="material-icons" style="font-size: 18px; color: #2563eb;">${obraId ? 'business' : 'warehouse'}</span>
            <div style="display: flex; flex-direction: column;">
              <span style="font-size: 11px; color: #64748b; font-weight: 600; text-transform: uppercase;">${obraId ? 'Obra Destino' : 'Ubicación'}</span>
              <span style="font-size: 13px; color: #1e293b; font-weight: 600;">${nombreObra}</span>
            </div>
          </div>
          <div class="info-row" style="display: flex; align-items: center; gap: 12px;">
            <span class="material-icons" style="font-size: 18px; color: #2563eb;">place</span>
            <div style="display: flex; flex-direction: column;">
              <span style="font-size: 11px; color: #64748b; font-weight: 600; text-transform: uppercase;">Dirección Georeferenciada</span>
              <span style="font-size: 13px; color: #1e293b; font-weight: 600; line-height: 1.4;">${direccion}</span>
            </div>
          </div>
          <div class="info-row" style="display: flex; align-items: center; gap: 12px;">
            <span class="material-icons" style="font-size: 18px; color: #2563eb;">calendar_today</span>
            <div style="display: flex; flex-direction: column;">
              <span style="font-size: 11px; color: #64748b; font-weight: 600; text-transform: uppercase;">Activo Desde</span>
              <span style="font-size: 13px; color: #1e293b; font-weight: 600;">${new Date(ubicacion.fechaInicio).toLocaleDateString('es-CL', { day: '2-digit', month: 'long', year: 'numeric' })}</span>
            </div>
          </div>
        </div>
        <div class="popup-actions" style="display: flex; flex-direction: column; gap: 8px;">
          <!-- Botones inyectados dinámicamente -->
        </div>
      </div>
    `;

    // Crear e inyectar botones
    const actionsContainer = container.querySelector('.popup-actions')!;

    // 1. Botón Google Maps (Cómo llegar) - Estilo Corporativo
    const btnMaps = document.createElement('button');
    btnMaps.className = 'popup-btn navigation'; // Estilo secundario/outline
    btnMaps.innerHTML = '<span class="material-icons" style="font-size:16px;">directions</span> Cómo llegar';
    btnMaps.onclick = () => {
      const url = `https://www.google.com/maps/dir/?api=1&destination=${ubicacion.lat},${ubicacion.lng}`;
      window.open(url, '_blank');
    };
    actionsContainer.appendChild(btnMaps);

    // 2. Botón Reasignar - Estilo Primario
    const btnReasignar = document.createElement('button');
    btnReasignar.className = 'popup-btn primary';
    btnReasignar.innerHTML = '<span class="material-icons" style="font-size:16px;">swap_horiz</span> Reasignar';
    btnReasignar.onclick = () => {
      this.zone.run(() => this.reasignar.emit(ubicacion.equipoId));
    };
    actionsContainer.appendChild(btnReasignar);

    // 3. Botón Terminar Ubicación - Estilo Danger Outline
    const btnTerminar = document.createElement('button');
    btnTerminar.className = 'popup-btn danger';
    btnTerminar.innerHTML = '<span class="material-icons" style="font-size:16px;">close</span> Finalizar Ciclo';
    btnTerminar.onclick = () => {
      if (confirm(`¿Estás seguro de finalizar el ciclo en ${nombreObra}? El equipo volverá a estar disponible.`)) {
        this.zone.run(() => this.cerrarUbicacion.emit(ubicacion.equipoId));
        this.map.closePopup();
      }
    };
    actionsContainer.appendChild(btnTerminar);

    return container;
  }

  zoomToLocation(lat: number, lng: number): void {
    this.map.setView([lat, lng], 18, { animate: true });

    // Buscar el marker correspondiente y abrir su popup
    // Nota: Comparar floats directamente es riesgoso, usamos una tolerancia pequeña
    const marker = this.markers.find(m => {
      const pos = m.getLatLng();
      return Math.abs(pos.lat - lat) < 0.0001 && Math.abs(pos.lng - lng) < 0.0001;
    });

    if (marker) {
      setTimeout(() => marker.openPopup(), 300); // Pequeño delay para la animación
    }
  }

  fitBounds(): void {
    if (this.markers.length === 0) return;
    const group = L.featureGroup(this.markers);
    this.map.fitBounds(group.getBounds().pad(0.1));
  }

  ngOnChanges(changes: any): void {
    if (changes.ubicaciones && !changes.ubicaciones.firstChange && this.map) {
      this.addMarkers();

      // Actualizar buscador de equipos si existe
      // No es estrictamente necesario ya que el filtro usa this.ubicaciones dinámicamente
    }
  }
}

