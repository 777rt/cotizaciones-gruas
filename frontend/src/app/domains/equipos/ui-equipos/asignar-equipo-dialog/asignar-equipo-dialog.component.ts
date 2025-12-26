import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { EquiposService, Equipo, TipoUbicacion } from '../../data-access/equipos.service';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

export interface AsignarEquipoData {
  equipos: Equipo[];
}

export interface AsignarEquipoResult {
  equipoId: number;
  tipoUbicacion: TipoUbicacion;
  lat: number;
  lng: number;
  direccion: string;
  nombreObra: string;
}

interface DireccionSugerencia {
  display_name: string;
  lat: string;
  lon: string;
}


@Component({
  selector: 'app-asignar-equipo-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatAutocompleteModule,
    MatButtonToggleModule
  ],
  templateUrl: './asignar-equipo-dialog.component.html',
  styleUrls: ['./asignar-equipo-dialog.component.css']
})
export class AsignarEquipoDialogComponent implements OnInit {
  form: FormGroup;
  direccionesSugeridas: DireccionSugerencia[] = [];
  coordenadasLlenas = false;
  private searchTimeout: any;

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<AsignarEquipoDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: AsignarEquipoData
  ) {
    this.form = this.fb.group({
      equipoId: [null, Validators.required],
      tipoUbicacion: ['PATIO', Validators.required],
      nombreObra: [''],
      direccion: ['', Validators.required],
      lat: [null, [Validators.required, Validators.min(-90), Validators.max(90)]],
      lng: [null, [Validators.required, Validators.min(-180), Validators.max(180)]]
    });
  }

  ngOnInit(): void {
    // Observar cambios en el tipo de ubicación
    this.form.get('tipoUbicacion')?.valueChanges.subscribe(tipo => {
      const nombreObraControl = this.form.get('nombreObra');
      if (tipo === 'OBRA') {
        nombreObraControl?.setValidators([Validators.required]);
      } else {
        nombreObraControl?.clearValidators();
        nombreObraControl?.setValue('');
      }
      nombreObraControl?.updateValueAndValidity();
    });

    // Observar cambios en las coordenadas
    this.form.get('lat')?.valueChanges.subscribe(() => this.checkCoordenadasLlenas());
    this.form.get('lng')?.valueChanges.subscribe(() => this.checkCoordenadasLlenas());
  }

  getSelectedEquipo() {
    const id = this.form.get('equipoId')?.value;
    return this.data.equipos.find(e => e.id === id);
  }

  onDireccionInput(): void {
    clearTimeout(this.searchTimeout);
    const query = this.form.get('direccion')?.value;

    if (typeof query === 'string' && query.length >= 3) {
      this.searchTimeout = setTimeout(() => {
        this.buscarDirecciones(query);
      }, 500);
    } else {
      this.direccionesSugeridas = [];
    }
  }

  buscarDirecciones(query: string): void {
    // Usar el endpoint del backend como proxy para evitar problemas de CORS
    const url = `http://localhost:3000/api/v1/geocoding/search?q=${encodeURIComponent(query)}`;

    fetch(url)
      .then(response => response.json())
      .then((data: DireccionSugerencia[]) => {
        this.direccionesSugeridas = data;
      })
      .catch(error => {
        console.error('Error al buscar direcciones:', error);
        this.direccionesSugeridas = [];
      });
  }

  onDireccionSelected(event: any): void {
    const sugerencia: DireccionSugerencia = event.option.value;

    // Establecer la dirección y coordenadas
    this.form.patchValue({
      direccion: sugerencia.display_name,
      lat: parseFloat(sugerencia.lat),
      lng: parseFloat(sugerencia.lon)
    });

    // Limpiar sugerencias
    this.direccionesSugeridas = [];
  }

  checkCoordenadasLlenas(): void {
    const lat = this.form.get('lat')?.value;
    const lng = this.form.get('lng')?.value;
    this.coordenadasLlenas = lat !== null && lng !== null && !isNaN(lat) && !isNaN(lng);
  }

  onSubmit(): void {
    if (this.form.valid && this.coordenadasLlenas) {
      const result: AsignarEquipoResult = {
        equipoId: this.form.value.equipoId,
        tipoUbicacion: this.form.value.tipoUbicacion,
        lat: parseFloat(this.form.value.lat),
        lng: parseFloat(this.form.value.lng),
        direccion: this.form.value.direccion,
        nombreObra: this.form.value.nombreObra || 'Patio Central'
      };
      this.dialogRef.close(result);
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
