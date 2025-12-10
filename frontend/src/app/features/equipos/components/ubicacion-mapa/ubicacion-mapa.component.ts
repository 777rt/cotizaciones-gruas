import { Component, OnInit, OnDestroy, AfterViewInit, Input, Output, EventEmitter, NgZone } from '@angular/core';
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
      border-radius: 8px; /* Bordes menos redondeados */
      padding: 0;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      border: 1px solid #e2e8f0;
    }

    :host ::ng-deep .custom-popup .leaflet-popup-content {
      margin: 0;
      min-width: 280px;
    }

    :host ::ng-deep .custom-popup .leaflet-popup-tip {
      background: white;
      border: 1px solid #e2e8f0;
    }

    :host ::ng-deep .popup-header {
      background: #1e293b; /* Azul corporativo oscuro */
      color: white;
      padding: 12px 16px;
      border-radius: 8px 8px 0 0;
      border-bottom: 1px solid #0f172a;
    }

    :host ::ng-deep .popup-header h3 {
      margin: 0 0 4px 0;
      font-size: 15px;
      font-weight: 600;
      display: flex;
      justify-content: space-between;
      align-items: center;
      letter-spacing: 0.5px;
    }

    :host ::ng-deep .popup-header .tipo-badge {
      display: inline-block;
      padding: 2px 8px;
      background: rgba(255, 255, 255, 0.15);
      border: 1px solid rgba(255, 255, 255, 0.3);
      border-radius: 4px;
      font-size: 10px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    :host ::ng-deep .popup-body {
      padding: 16px;
      background: #ffffff;
    }

    :host ::ng-deep .popup-info {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-bottom: 16px;
    }

    :host ::ng-deep .info-row {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      font-size: 13px;
      color: #334155;
    }

    :host ::ng-deep .info-row .icon {
      font-size: 16px;
      color: #64748b;
      margin-top: 1px;
    }
    
    :host ::ng-deep .info-row strong {
      color: #1e293b;
      font-weight: 600;
      min-width: 65px;
      display: inline-block;
    }

    :host ::ng-deep .info-row.direccion-completa {
      padding-left: 26px;
      margin-top: -6px;
      font-size: 12px;
      color: #475569;
      line-height: 1.4;
    }

    :host ::ng-deep .popup-actions {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      padding-top: 16px;
      border-top: 1px solid #e2e8f0;
    }

    :host ::ng-deep .popup-btn {
      width: 100%;
      padding: 8px 12px;
      border: 1px solid transparent;
      border-radius: 4px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    :host ::ng-deep .popup-btn.primary {
      background: #1e293b; /* Azul corporativo */
      color: white;
      border: 1px solid #1e293b;
    }
    
    :host ::ng-deep .popup-btn.primary:hover {
      background: #0f172a;
    }

    :host ::ng-deep .popup-btn.navigation {
      background: #fff;
      color: #1e293b;
      border: 1px solid #cbd5e1;
    }
    
    :host ::ng-deep .popup-btn.navigation:hover {
      background: #f1f5f9;
      border-color: #94a3b8;
    }

    :host ::ng-deep .popup-btn.danger {
      background: #fff;
      color: #ef4444;
      border: 1px solid #fecaca;
      grid-column: span 2;
      margin-top: 4px;
    }
    
    :host ::ng-deep .popup-btn.danger:hover {
      background: #fef2f2;
      border-color: #ef4444;
    }
    
    /* Estilos para controles personalizados */
    :host ::ng-deep .leaflet-control-custom {
      background: white;
      border-radius: 4px;
      box-shadow: 0 1px 5px rgba(0,0,0,0.4);
      cursor: pointer;
      padding: 5px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
      width: 30px;
      height: 30px;
    }
    
    :host ::ng-deep .leaflet-control-search, :host ::ng-deep .leaflet-control-patio {
      background: white;
      padding: 10px;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      margin-top: 10px;
      margin-left: 10px;
    }
    
    :host ::ng-deep .search-input {
      border: 1px solid #e2e8f0;
      padding: 8px 12px;
      border-radius: 6px;
      width: 200px;
      font-size: 13px;
    }
    
    :host ::ng-deep .patio-list-container {
      max-height: 300px;
      overflow-y: auto;
      width: 250px;
      margin-top: 5px;
    }
    
    :host ::ng-deep .patio-item {
      padding: 8px;
      border-bottom: 1px solid #f1f5f9;
      cursor: pointer;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    :host ::ng-deep .patio-item:hover {
      background-color: #f8fafc;
    }
    
    :host ::ng-deep .patio-header {
      font-weight: bold;
      margin-bottom: 5px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
  `]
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
    // Definir iconos personalizados
    this.iconPatio = L.divIcon({
      className: 'custom-marker-patio',
      html: '<div style="background-color: #f59e0b; width: 30px; height: 30px; border-radius: 50%; border: 3px solid white; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-family: sans-serif;">P</div>',
      iconSize: [30, 30],
      iconAnchor: [15, 15],
      popupAnchor: [0, -15]
    });

    this.iconObra = L.divIcon({
      className: 'custom-marker-obra',
      html: '<div style="background-color: #10b981; width: 30px; height: 30px; border-radius: 50%; border: 3px solid white; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-family: sans-serif;">O</div>',
      iconSize: [30, 30],
      iconAnchor: [15, 15],
      popupAnchor: [0, -15]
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
    this.addPatioListControl(); // Nuevo control de lista de patio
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

  // --- CONTROL: Lista de Equipos en Patio ---
  private addPatioListControl(): void {
    const PatioListControl = L.Control.extend({
      options: { position: 'bottomleft' },
      onAdd: () => {
        const container = L.DomUtil.create('div', 'leaflet-control-patio');

        const header = L.DomUtil.create('div', 'patio-header', container);
        header.innerHTML = '📋 Equipos en Patio';
        header.style.cursor = 'pointer';

        const listContainer = L.DomUtil.create('div', 'patio-list-container', container);
        listContainer.style.display = 'none'; // Oculto por defecto

        header.onclick = () => {
          const isVisible = listContainer.style.display === 'block';
          listContainer.style.display = isVisible ? 'none' : 'block';
          if (!isVisible) this.renderPatioList(listContainer);
        };

        L.DomEvent.disableClickPropagation(container);
        return container;
      }
    });
    new PatioListControl().addTo(this.map);
  }

  private renderPatioList(container: HTMLElement): void {
    container.innerHTML = '';
    const equiposPatio = this.ubicaciones.filter(u => u.tipoUbicacion === TipoUbicacion.PATIO);

    if (equiposPatio.length === 0) {
      container.innerHTML = '<div style="padding:8px">No hay equipos en patio</div>';
      return;
    }

    equiposPatio.forEach(u => {
      const item = L.DomUtil.create('div', 'patio-item', container);
      item.innerHTML = `
        <span>${u.equipo?.nombre}</span>
        <small>${u.equipo?.tipo}</small>
      `;
      item.onclick = () => {
        this.zoomToLocation(u.lat, u.lng);
        // Opcional: Cerrar lista al seleccionar
        // container.style.display = 'none'; 
      };
    });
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

          item.addEventListener('mouseenter', () => item.style.backgroundColor = '#f0f0f0');
          item.addEventListener('mouseleave', () => item.style.backgroundColor = 'white');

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
        resultsDiv.style.display = 'block';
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
          ${obraId ? `
            <div class="info-row">
              <span class="icon">🏢</span>
              <span><strong>Obra:</strong> ${nombreObra}</span>
            </div>
          ` : `
            <div class="info-row">
              <span class="icon">🏭</span>
              <span><strong>Lugar:</strong> ${nombreObra}</span>
            </div>
          `}
          <div class="info-row">
            <span class="icon">📍</span>
            <span><strong>Dirección:</strong></span>
          </div>
          <div class="info-row direccion-completa">
            <span>${direccion}</span>
          </div>
          <div class="info-row">
            <span class="icon">📅</span>
            <span><strong>Inicio:</strong> ${new Date(ubicacion.fechaInicio).toLocaleDateString('es-CL')}</span>
          </div>
        </div>
        <div class="popup-actions">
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

