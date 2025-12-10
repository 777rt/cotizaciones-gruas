import { Component, OnInit, OnDestroy, AfterViewInit, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import * as L from 'leaflet';
import { EquipoUbicacion, TipoUbicacion } from '../../services/equipos.service';

@Component({
  selector: 'app-ubicacion-mapa',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  template: `
    <div class="map-wrapper">
      <div id="map" class="leaflet-map"></div>
    </div>
  `,
  styles: [`
    .map-wrapper {
      position: relative;
      width: 100%;
      height: 100%;
      min-height: 500px;
      overflow: hidden;
      border-radius: 12px;
    }

    .leaflet-map {
      width: 100%;
      height: 100%;
      border-radius: 12px;
      position: relative;
      z-index: 1;
    }

    /* Estilos para popups personalizados */
    :host ::ng-deep .custom-popup .leaflet-popup-content-wrapper {
      border-radius: 12px;
      padding: 0;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
    }

    :host ::ng-deep .custom-popup .leaflet-popup-content {
      margin: 0;
      min-width: 250px;
    }

    :host ::ng-deep .custom-popup .leaflet-popup-tip {
      background: white;
    }

    :host ::ng-deep .popup-header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 16px;
      border-radius: 12px 12px 0 0;
    }

    :host ::ng-deep .popup-header h3 {
      margin: 0 0 4px 0;
      font-size: 16px;
      font-weight: 600;
    }

    :host ::ng-deep .popup-header .tipo-badge {
      display: inline-block;
      padding: 4px 8px;
      background: rgba(255, 255, 255, 0.2);
      border-radius: 4px;
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
    }

    :host ::ng-deep .popup-body {
      padding: 16px;
    }

    :host ::ng-deep .popup-info {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-bottom: 12px;
    }

    :host ::ng-deep .info-row {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      color: #475569;
    }

    :host ::ng-deep .info-row .icon {
      font-size: 16px;
    }

    :host ::ng-deep .popup-actions {
      display: flex;
      gap: 8px;
      padding-top: 12px;
      border-top: 1px solid #e2e8f0;
    }

    :host ::ng-deep .popup-btn {
      flex: 1;
      padding: 8px 12px;
      border: none;
      border-radius: 6px;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s;
    }

    :host ::ng-deep .popup-btn.primary {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }

    :host ::ng-deep .popup-btn.primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
    }

    :host ::ng-deep .popup-btn.secondary {
      background: #f1f5f9;
      color: #475569;
    }

    :host ::ng-deep .popup-btn.secondary:hover {
      background: #e2e8f0;
    }
  `]
})
export class UbicacionMapaComponent implements OnInit, AfterViewInit, OnDestroy {
  @Input() ubicaciones: EquipoUbicacion[] = [];

  private map!: L.Map;
  private markers: L.Marker[] = [];
  private currentTileLayer!: L.TileLayer;
  private searchMarker?: L.Marker;
  satelliteView = false;

  // Iconos personalizados
  private iconPatio!: L.Icon;
  private iconObra!: L.Icon;

  ngOnInit(): void {
    this.initializeIcons();
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.initializeMap();
      this.addMarkers();
    }, 100);
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
    }
  }

  private initializeIcons(): void {
    // Icono para equipos en PATIO (amarillo/naranja)
    this.iconPatio = L.icon({
      iconUrl: 'data:image/svg+xml;base64,' + btoa(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 36" width="32" height="48">
          <path fill="#f59e0b" stroke="#fff" stroke-width="2" d="M12 0C7.03 0 3 4.03 3 9c0 7.5 9 18 9 18s9-10.5 9-18c0-4.97-4.03-9-9-9z"/>
          <circle cx="12" cy="9" r="4" fill="#fff"/>
          <text x="12" y="12" text-anchor="middle" font-size="8" fill="#f59e0b" font-weight="bold">P</text>
        </svg>
      `),
      iconSize: [32, 48],
      iconAnchor: [16, 48],
      popupAnchor: [0, -48]
    });

    // Icono para equipos en OBRA (verde)
    this.iconObra = L.icon({
      iconUrl: 'data:image/svg+xml;base64,' + btoa(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 36" width="32" height="48">
          <path fill="#10b981" stroke="#fff" stroke-width="2" d="M12 0C7.03 0 3 4.03 3 9c0 7.5 9 18 9 18s9-10.5 9-18c0-4.97-4.03-9-9-9z"/>
          <circle cx="12" cy="9" r="4" fill="#fff"/>
          <text x="12" y="12" text-anchor="middle" font-size="8" fill="#10b981" font-weight="bold">O</text>
        </svg>
      `),
      iconSize: [32, 48],
      iconAnchor: [16, 48],
      popupAnchor: [0, -48]
    });
  }

  private initializeMap(): void {
    // Inicializar mapa centrado en Santiago, Chile
    this.map = L.map('map', {
      center: [-33.4489, -70.6693],
      zoom: 12,
      zoomControl: false
    });

    // Añadir control de zoom en posición personalizada
    L.control.zoom({
      position: 'bottomright'
    }).addTo(this.map);

    // Añadir capa de OpenStreetMap estándar
    this.currentTileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19
    }).addTo(this.map);

    // Añadir control personalizado para cambiar vista
    this.addLayerToggleControl();

    // Añadir control de búsqueda de direcciones
    this.addSearchControl();
  }

  private addLayerToggleControl(): void {
    const LayerToggleControl = L.Control.extend({
      options: {
        position: 'topright'
      },
      onAdd: (map: L.Map) => {
        const container = L.DomUtil.create('div', 'leaflet-bar leaflet-control');
        const button = L.DomUtil.create('a', 'leaflet-control-layer-toggle', container);

        button.innerHTML = '🛰️';
        button.href = '#';
        button.title = 'Cambiar vista del mapa';
        button.style.width = '34px';
        button.style.height = '34px';
        button.style.lineHeight = '34px';
        button.style.textAlign = 'center';
        button.style.fontSize = '18px';
        button.style.cursor = 'pointer';
        button.style.backgroundColor = 'white';
        button.style.display = 'block';

        L.DomEvent.on(button, 'click', (e: Event) => {
          L.DomEvent.preventDefault(e);
          L.DomEvent.stopPropagation(e);
          this.toggleMapLayer();
          button.innerHTML = this.satelliteView ? '🗺️' : '🛰️';
          button.title = this.satelliteView ? 'Vista estándar' : 'Vista satélite';
        });

        return container;
      }
    });

    new LayerToggleControl().addTo(this.map);
  }

  private addSearchControl(): void {
    const SearchControl = L.Control.extend({
      options: {
        position: 'topleft'
      },
      onAdd: (map: L.Map) => {
        const container = L.DomUtil.create('div', 'leaflet-control-search');
        container.style.backgroundColor = 'white';
        container.style.padding = '5px';
        container.style.borderRadius = '4px';
        container.style.boxShadow = '0 1px 5px rgba(0,0,0,0.4)';

        const input = L.DomUtil.create('input', '', container) as HTMLInputElement;
        input.type = 'text';
        input.placeholder = 'Buscar dirección...';
        input.style.border = 'none';
        input.style.outline = 'none';
        input.style.width = '200px';
        input.style.padding = '5px';
        input.style.fontSize = '14px';

        const resultsDiv = L.DomUtil.create('div', 'search-results', container);
        resultsDiv.style.display = 'none';
        resultsDiv.style.position = 'absolute';
        resultsDiv.style.top = '100%';
        resultsDiv.style.left = '0';
        resultsDiv.style.right = '0';
        resultsDiv.style.backgroundColor = 'white';
        resultsDiv.style.marginTop = '5px';
        resultsDiv.style.borderRadius = '4px';
        resultsDiv.style.boxShadow = '0 2px 6px rgba(0,0,0,0.3)';
        resultsDiv.style.maxHeight = '200px';
        resultsDiv.style.overflowY = 'auto';
        resultsDiv.style.zIndex = '1000';

        let searchTimeout: any;

        L.DomEvent.on(input, 'input', () => {
          clearTimeout(searchTimeout);
          const query = input.value.trim();

          if (query.length < 3) {
            resultsDiv.style.display = 'none';
            return;
          }

          searchTimeout = setTimeout(() => {
            this.searchAddress(query, resultsDiv);
          }, 500);
        });

        // Prevenir que los eventos del input afecten al mapa
        L.DomEvent.disableClickPropagation(container);
        L.DomEvent.disableScrollPropagation(container);

        return container;
      }
    });

    new SearchControl().addTo(this.map);
  }

  private searchAddress(query: string, resultsDiv: HTMLElement): void {
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&countrycodes=cl&limit=5`;

    fetch(url)
      .then(response => response.json())
      .then((data: any[]) => {
        resultsDiv.innerHTML = '';

        if (data.length === 0) {
          resultsDiv.innerHTML = '<div style="padding: 10px; color: #666;">No se encontraron resultados</div>';
          resultsDiv.style.display = 'block';
          return;
        }

        data.forEach(result => {
          const item = document.createElement('div');
          item.style.padding = '8px 10px';
          item.style.cursor = 'pointer';
          item.style.borderBottom = '1px solid #eee';
          item.textContent = result.display_name;

          item.addEventListener('mouseenter', () => {
            item.style.backgroundColor = '#f0f0f0';
          });

          item.addEventListener('mouseleave', () => {
            item.style.backgroundColor = 'white';
          });

          item.addEventListener('click', () => {
            const lat = parseFloat(result.lat);
            const lon = parseFloat(result.lon);

            // Remover marker de búsqueda anterior si existe
            if (this.searchMarker) {
              this.map.removeLayer(this.searchMarker);
            }

            // Crear nuevo marker de búsqueda
            this.searchMarker = L.marker([lat, lon], {
              icon: L.icon({
                iconUrl: 'data:image/svg+xml;base64,' + btoa(`
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 36" width="32" height="48">
                    <path fill="#3b82f6" stroke="#fff" stroke-width="2" d="M12 0C7.03 0 3 4.03 3 9c0 7.5 9 18 9 18s9-10.5 9-18c0-4.97-4.03-9-9-9z"/>
                    <circle cx="12" cy="9" r="4" fill="#fff"/>
                  </svg>
                `),
                iconSize: [32, 48],
                iconAnchor: [16, 48],
                popupAnchor: [0, -48]
              })
            }).addTo(this.map);

            this.searchMarker.bindPopup(`<b>📍 ${result.display_name}</b>`).openPopup();

            // Centrar mapa en la ubicación
            this.map.setView([lat, lon], 16);

            // Ocultar resultados
            resultsDiv.style.display = 'none';
          });

          resultsDiv.appendChild(item);
        });

        resultsDiv.style.display = 'block';
      })
      .catch(error => {
        console.error('Error en búsqueda:', error);
        resultsDiv.innerHTML = '<div style="padding: 10px; color: #d32f2f;">Error al buscar</div>';
        resultsDiv.style.display = 'block';
      });
  }


  private addMarkers(): void {
    // Limpiar markers existentes
    this.clearMarkers();

    if (!this.ubicaciones || this.ubicaciones.length === 0) {
      return;
    }

    // Crear markers para cada ubicación
    this.ubicaciones.forEach(ubicacion => {
      const icon = ubicacion.tipoUbicacion === TipoUbicacion.PATIO ? this.iconPatio : this.iconObra;

      const marker = L.marker([ubicacion.lat, ubicacion.lng], { icon })
        .bindPopup(this.createPopupContent(ubicacion), {
          className: 'custom-popup',
          maxWidth: 300
        });

      marker.addTo(this.map);
      this.markers.push(marker);

      // Evento de click en marker
      marker.on('click', () => {
        console.log('Marker clicked:', ubicacion);
      });
    });

    // Ajustar vista para mostrar todos los markers
    this.fitBounds();
  }

  private createPopupContent(ubicacion: EquipoUbicacion): string {
    const equipo = ubicacion.equipo;
    const tipoLabel = ubicacion.tipoUbicacion === TipoUbicacion.PATIO ? 'Patio' : 'Obra';

    return `
      <div class="popup-header">
        <h3>${equipo?.nombre || 'Equipo #' + ubicacion.equipoId}</h3>
        <span class="tipo-badge">${tipoLabel}</span>
      </div>
      <div class="popup-body">
        <div class="popup-info">
          <div class="info-row">
            <span class="icon">🏗️</span>
            <span><strong>Tipo:</strong> ${equipo?.tipo || 'N/A'}</span>
          </div>
          <div class="info-row">
            <span class="icon">📍</span>
            <span><strong>Ubicación:</strong> ${tipoLabel}</span>
          </div>
          ${ubicacion.obraId ? `
            <div class="info-row">
              <span class="icon">🏢</span>
              <span><strong>Obra:</strong> #${ubicacion.obraId}</span>
            </div>
          ` : ''}
          <div class="info-row">
            <span class="icon">📅</span>
            <span><strong>Desde:</strong> ${new Date(ubicacion.fechaInicio).toLocaleDateString('es-CL')}</span>
          </div>
          <div class="info-row">
            <span class="icon">🗺️</span>
            <span style="font-family: monospace; font-size: 11px;">${ubicacion.lat.toFixed(4)}, ${ubicacion.lng.toFixed(4)}</span>
          </div>
        </div>
        <div class="popup-actions">
          <button class="popup-btn secondary" onclick="alert('Ver detalles de Equipo #${ubicacion.equipoId}')">
            Ver Detalles
          </button>
          <button class="popup-btn primary" onclick="alert('Reasignar Equipo #${ubicacion.equipoId}')">
            Reasignar
          </button>
        </div>
      </div>
    `;
  }

  private clearMarkers(): void {
    this.markers.forEach(marker => {
      marker.remove();
    });
    this.markers = [];
  }

  fitBounds(): void {
    if (this.markers.length === 0) return;

    const group = L.featureGroup(this.markers);
    this.map.fitBounds(group.getBounds(), {
      padding: [50, 50],
      maxZoom: 15
    });
  }

  toggleMapLayer(): void {
    this.satelliteView = !this.satelliteView;

    // Remover capa actual
    this.map.removeLayer(this.currentTileLayer);

    if (this.satelliteView) {
      // Vista satélite usando Esri World Imagery
      this.currentTileLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community',
        maxZoom: 19
      }).addTo(this.map);
    } else {
      // Vista estándar OpenStreetMap
      this.currentTileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19
      }).addTo(this.map);
    }
  }

  // Método público para actualizar ubicaciones
  updateUbicaciones(ubicaciones: EquipoUbicacion[]): void {
    this.ubicaciones = ubicaciones;
    if (this.map) {
      this.addMarkers();
    }
  }
}
