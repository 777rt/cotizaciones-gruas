import { Component, OnInit, OnDestroy, AfterViewInit, Input, Output, EventEmitter, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import * as L from 'leaflet';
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
    // Usar el endpoint del backend como proxy para evitar problemas de CORS
    const url = `http://localhost:3000/api/v1/geocoding/search?q=${encodeURIComponent(query)}`;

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

