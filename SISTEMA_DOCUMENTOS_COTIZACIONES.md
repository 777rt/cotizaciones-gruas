# 📄 Sistema de Generación de Documentos - Módulo de Cotizaciones

## 🎯 Arquitectura del Sistema

```
┌─────────────────────────────────────────────────────────────┐
│              SISTEMA DE DOCUMENTOS                           │
└─────────────────────────────────────────────────────────────┘
                            │
            ┌───────────────┼───────────────┐
            ▼               ▼               ▼
    ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
    │  Plantillas  │ │  Generación  │ │   Archivos   │
    │   (Upload)   │ │   (PDF/XLS)  │ │   Adjuntos   │
    └──────────────┘ └──────────────┘ └──────────────┘
            │               │               │
            └───────────────┼───────────────┘
                            ▼
                    ┌──────────────┐
                    │  Documento   │
                    │    Final     │
                    └──────────────┘
                            │
                            ▼
                    ┌──────────────┐
                    │ Enlace para  │
                    │   Cliente    │
                    └──────────────┘
```

---

## 🗄️ Estructura de Base de Datos

### **Tabla: plantillas_documentos**

```sql
CREATE TABLE plantillas_documentos (
    id INT(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
    
    -- Información de la plantilla
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT NULL,
    tipo_documento ENUM('cotizacion', 'factura', 'orden_compra', 'contrato') NOT NULL DEFAULT 'cotizacion',
    formato ENUM('pdf', 'word', 'excel') NOT NULL,
    
    -- Archivo
    nombre_archivo VARCHAR(255) NOT NULL,
    ruta_archivo VARCHAR(500) NOT NULL,
    tamanio_bytes BIGINT NOT NULL,
    
    -- Configuración
    es_predeterminada BOOLEAN NOT NULL DEFAULT false,
    activa BOOLEAN NOT NULL DEFAULT true,
    
    -- Variables disponibles (JSON)
    variables_disponibles JSON NULL COMMENT 'Lista de variables que acepta la plantilla',
    
    -- Auditoría
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    creado_por INT(11) NOT NULL,
    
    -- Constraints
    CONSTRAINT fk_plantilla_creador FOREIGN KEY (creado_por) 
        REFERENCES usuarios(id) ON DELETE RESTRICT ON UPDATE CASCADE,
    
    -- Índices
    INDEX idx_tipo_formato (tipo_documento, formato),
    INDEX idx_predeterminada (es_predeterminada),
    INDEX idx_activa (activa)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### **Tabla: documentos_generados**

```sql
CREATE TABLE documentos_generados (
    id INT(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
    
    -- Relación
    cotizacion_id INT(11) NOT NULL,
    plantilla_id INT(11) NULL,
    
    -- Información del documento
    tipo_documento ENUM('cotizacion', 'factura', 'orden_compra', 'contrato') NOT NULL,
    formato ENUM('pdf', 'excel', 'word') NOT NULL,
    nombre_archivo VARCHAR(255) NOT NULL,
    ruta_archivo VARCHAR(500) NOT NULL,
    tamanio_bytes BIGINT NOT NULL,
    
    -- Hash para verificación
    hash_archivo VARCHAR(64) NULL COMMENT 'SHA256 del archivo',
    
    -- Enlace público
    token_publico VARCHAR(100) UNIQUE NULL COMMENT 'Token para acceso público',
    url_publica VARCHAR(500) NULL,
    fecha_expiracion_enlace TIMESTAMP NULL,
    
    -- Estadísticas
    veces_descargado INT NOT NULL DEFAULT 0,
    fecha_ultima_descarga TIMESTAMP NULL,
    visto_por_cliente BOOLEAN NOT NULL DEFAULT false,
    fecha_visto TIMESTAMP NULL,
    
    -- Auditoría
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    generado_por INT(11) NOT NULL,
    
    -- Constraints
    CONSTRAINT fk_doc_cotizacion FOREIGN KEY (cotizacion_id) 
        REFERENCES cotizaciones(id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_doc_plantilla FOREIGN KEY (plantilla_id) 
        REFERENCES plantillas_documentos(id) ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT fk_doc_generador FOREIGN KEY (generado_por) 
        REFERENCES usuarios(id) ON DELETE RESTRICT ON UPDATE CASCADE,
    
    -- Índices
    INDEX idx_cotizacion (cotizacion_id),
    INDEX idx_token (token_publico),
    INDEX idx_tipo_formato (tipo_documento, formato),
    INDEX idx_fecha_expiracion (fecha_expiracion_enlace)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### **Actualización: cotizacion_documentos**

```sql
-- Agregar campos para documentos generados
ALTER TABLE cotizacion_documentos
ADD COLUMN es_generado BOOLEAN NOT NULL DEFAULT false COMMENT 'Si fue generado automáticamente' AFTER tipo_documento,
ADD COLUMN documento_generado_id INT(11) NULL COMMENT 'Referencia al documento generado' AFTER es_generado,
ADD CONSTRAINT fk_doc_generado FOREIGN KEY (documento_generado_id) 
    REFERENCES documentos_generados(id) ON DELETE SET NULL ON UPDATE CASCADE;

CREATE INDEX idx_es_generado ON cotizacion_documentos(es_generado);
```

---

## 📋 Plantilla PDF Sugerida

### **Estructura Visual**

```
┌─────────────────────────────────────────────────────────────┐
│                                                              │
│  [LOGO EMPRESA]                    COTIZACIÓN #COT-2025-0001│
│  Nombre Empresa                    Fecha: 12/12/2025        │
│  Dirección                         Válida hasta: 12/01/2026 │
│  Teléfono | Email                                           │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  DATOS DEL CLIENTE                                          │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│  Razón Social: Constructora ABC S.A.                        │
│  RUT: 12.345.678-9                                          │
│  Contacto: Juan Pérez                                       │
│  Email: juan@constructora.cl                                │
│  Teléfono: +56 9 1234 5678                                  │
│  Dirección: Av. Principal 123, Santiago                     │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  DETALLE DE SERVICIOS/EQUIPOS                               │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│                                                              │
│  ┌────┬──────────────────┬────┬──────┬──────────┬─────────┐│
│  │ #  │ Descripción      │Cant│Unidad│ P.Unit   │Subtotal ││
│  ├────┼──────────────────┼────┼──────┼──────────┼─────────┤│
│  │ 1  │ Grúa Torre XYZ   │ 3  │ mes  │3,000,000 │9,000,000││
│  │    │ Altura: 40m      │    │      │          │         ││
│  │    │ Capacidad: 8 ton │    │      │          │         ││
│  ├────┼──────────────────┼────┼──────┼──────────┼─────────┤│
│  │ 2  │ Operador         │ 90 │ día  │  50,000  │4,500,000││
│  │    │ Especializado    │    │      │          │         ││
│  ├────┼──────────────────┼────┼──────┼──────────┼─────────┤│
│  │ 3  │ Transporte       │ 2  │viaje │ 150,000  │ 300,000 ││
│  └────┴──────────────────┴────┴──────┴──────────┴─────────┘│
│                                                              │
│                                         Subtotal: 13,800,000│
│                                         IVA (19%): 2,622,000│
│                                         ━━━━━━━━━━━━━━━━━━━│
│                                         TOTAL:    16,422,000│
│                                                              │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  TÉRMINOS Y CONDICIONES                                     │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│  • Validez de la oferta: 30 días                           │
│  • Forma de pago: 50% anticipo, 50% contra entrega         │
│  • Plazo de entrega: 5 días hábiles                        │
│  • Garantía: 12 meses                                       │
│  • Los precios incluyen IVA                                 │
│                                                              │
│  OBSERVACIONES                                              │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│  Equipo sujeto a disponibilidad. Se requiere certificación │
│  de operador vigente.                                       │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ___________________________    ___________________________│
│  Firma Vendedor                 Firma Cliente              │
│  Nombre: María González         Nombre: _______________    │
│  RUT: 11.222.333-4              RUT: _______________       │
│  Fecha: 12/12/2025              Fecha: _______________     │
│                                                              │
│                                                              │
│  Página 1 de 1                  Generado: 12/12/2025 10:30 │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎨 Variables de Plantilla

### **Variables Globales**

```typescript
interface VariablesPlantilla {
  // Empresa
  empresa: {
    nombre: string;
    rut: string;
    direccion: string;
    telefono: string;
    email: string;
    logo_url: string;
    sitio_web: string;
  };
  
  // Cotización
  cotizacion: {
    codigo: string;
    numero: number;
    fecha_emision: string;
    fecha_vigencia: string;
    estado: string;
    vendedor: {
      nombre: string;
      email: string;
      telefono: string;
      cargo: string;
    };
  };
  
  // Cliente
  cliente: {
    razon_social: string;
    nombre_fantasia: string;
    rut: string;
    giro: string;
    direccion: string;
    comuna: string;
    ciudad: string;
    region: string;
    contacto: {
      nombre: string;
      email: string;
      telefono: string;
      cargo: string;
    };
  };
  
  // Ítems
  items: Array<{
    numero: number;
    descripcion: string;
    especificaciones: string;
    cantidad: number;
    unidad: string;
    precio_unitario: number;
    descuento: number;
    subtotal: number;
  }>;
  
  // Totales
  totales: {
    subtotal: number;
    descuento_total: number;
    subtotal_con_descuento: number;
    iva_porcentaje: number;
    iva_monto: number;
    total: number;
    total_en_palabras: string;
  };
  
  // Términos
  terminos: {
    validez_dias: number;
    forma_pago: string;
    plazo_entrega: string;
    garantia: string;
    observaciones: string;
    condiciones_adicionales: string[];
  };
  
  // Metadata
  metadata: {
    fecha_generacion: string;
    hora_generacion: string;
    generado_por: string;
    version_documento: string;
    pagina_actual: number;
    total_paginas: number;
  };
}
```

---

## 💻 Implementación Backend (NestJS)

### **Servicio de Generación de PDF**

```typescript
// documentos.service.ts

import * as PDFDocument from 'pdfkit';
import * as ExcelJS from 'exceljs';
import { createReadStream } from 'fs';
import { join } from 'path';

@Injectable()
export class DocumentosService {
  constructor(
    private readonly cotizacionesService: CotizacionesService,
    private readonly plantillasService: PlantillasService,
    private readonly storageService: StorageService
  ) {}
  
  /**
   * Genera PDF de cotización
   */
  async generarPdfCotizacion(
    cotizacionId: number,
    plantillaId?: number
  ): Promise<DocumentoGenerado> {
    
    // 1. Obtener datos de la cotización
    const cotizacion = await this.cotizacionesService.findOneCompleto(cotizacionId);
    
    // 2. Obtener plantilla (o usar predeterminada)
    const plantilla = plantillaId 
      ? await this.plantillasService.findOne(plantillaId)
      : await this.plantillasService.findPredeterminada('cotizacion', 'pdf');
    
    // 3. Preparar variables
    const variables = this.prepararVariables(cotizacion);
    
    // 4. Generar PDF
    let pdfBuffer: Buffer;
    
    if (plantilla) {
      // Usar plantilla personalizada
      pdfBuffer = await this.generarPdfConPlantilla(plantilla, variables);
    } else {
      // Usar generación por defecto
      pdfBuffer = await this.generarPdfPorDefecto(variables);
    }
    
    // 5. Guardar archivo
    const nombreArchivo = `COT-${cotizacion.codigo}-${Date.now()}.pdf`;
    const rutaArchivo = await this.storageService.guardarArchivo(
      pdfBuffer,
      'cotizaciones/pdf',
      nombreArchivo
    );
    
    // 6. Generar token público
    const tokenPublico = this.generarTokenPublico();
    const urlPublica = this.generarUrlPublica(tokenPublico);
    
    // 7. Registrar documento generado
    const documento = await this.prisma.documentosGenerados.create({
      data: {
        cotizacion_id: cotizacionId,
        plantilla_id: plantilla?.id,
        tipo_documento: 'cotizacion',
        formato: 'pdf',
        nombre_archivo: nombreArchivo,
        ruta_archivo: rutaArchivo,
        tamanio_bytes: pdfBuffer.length,
        hash_archivo: this.calcularHash(pdfBuffer),
        token_publico: tokenPublico,
        url_publica: urlPublica,
        fecha_expiracion_enlace: this.calcularFechaExpiracion(30), // 30 días
        generado_por: cotizacion.creado_por_id
      }
    });
    
    // 8. Vincular con cotizacion_documentos
    await this.prisma.cotizacionDocumentos.create({
      data: {
        cotizacion_id: cotizacionId,
        nombre_original: nombreArchivo,
        nombre_almacenado: nombreArchivo,
        extension: 'pdf',
        mime_type: 'application/pdf',
        tamanio_bytes: pdfBuffer.length,
        ruta_almacenamiento: rutaArchivo,
        url_publica: urlPublica,
        tipo_documento: 'cotizacion_pdf',
        es_publico: true,
        requiere_autenticacion: false,
        subido_por_id: cotizacion.creado_por_id,
        es_generado: true,
        documento_generado_id: documento.id
      }
    });
    
    return documento;
  }
  
  /**
   * Genera PDF por defecto (sin plantilla)
   */
  private async generarPdfPorDefecto(
    variables: VariablesPlantilla
  ): Promise<Buffer> {
    
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({
        size: 'LETTER',
        margins: { top: 50, bottom: 50, left: 50, right: 50 }
      });
      
      const chunks: Buffer[] = [];
      
      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);
      
      // Header
      this.agregarHeader(doc, variables);
      
      // Datos del cliente
      this.agregarDatosCliente(doc, variables);
      
      // Tabla de ítems
      this.agregarTablaItems(doc, variables);
      
      // Totales
      this.agregarTotales(doc, variables);
      
      // Términos y condiciones
      this.agregarTerminos(doc, variables);
      
      // Footer
      this.agregarFooter(doc, variables);
      
      doc.end();
    });
  }
  
  /**
   * Agrega header al PDF
   */
  private agregarHeader(doc: PDFKit.PDFDocument, variables: VariablesPlantilla) {
    const { empresa, cotizacion } = variables;
    
    // Logo (si existe)
    if (empresa.logo_url) {
      try {
        doc.image(empresa.logo_url, 50, 50, { width: 100 });
      } catch (error) {
        console.error('Error al cargar logo:', error);
      }
    }
    
    // Información de la empresa (izquierda)
    doc.fontSize(10)
       .text(empresa.nombre, 50, 160)
       .text(empresa.direccion)
       .text(`${empresa.telefono} | ${empresa.email}`);
    
    // Información de la cotización (derecha)
    doc.fontSize(16)
       .text(`COTIZACIÓN #${cotizacion.codigo}`, 350, 50, { align: 'right' });
    
    doc.fontSize(10)
       .text(`Fecha: ${cotizacion.fecha_emision}`, 350, 80, { align: 'right' })
       .text(`Válida hasta: ${cotizacion.fecha_vigencia}`, { align: 'right' });
    
    // Línea separadora
    doc.moveTo(50, 220)
       .lineTo(562, 220)
       .stroke();
  }
  
  /**
   * Agrega datos del cliente
   */
  private agregarDatosCliente(doc: PDFKit.PDFDocument, variables: VariablesPlantilla) {
    const { cliente } = variables;
    
    doc.fontSize(12)
       .font('Helvetica-Bold')
       .text('DATOS DEL CLIENTE', 50, 240);
    
    doc.fontSize(10)
       .font('Helvetica')
       .text(`Razón Social: ${cliente.razon_social}`, 50, 265)
       .text(`RUT: ${cliente.rut}`)
       .text(`Contacto: ${cliente.contacto.nombre}`)
       .text(`Email: ${cliente.contacto.email}`)
       .text(`Teléfono: ${cliente.contacto.telefono}`)
       .text(`Dirección: ${cliente.direccion}, ${cliente.comuna}`);
  }
  
  /**
   * Agrega tabla de ítems
   */
  private agregarTablaItems(doc: PDFKit.PDFDocument, variables: VariablesPlantilla) {
    const { items } = variables;
    
    let y = 380;
    
    doc.fontSize(12)
       .font('Helvetica-Bold')
       .text('DETALLE DE SERVICIOS/EQUIPOS', 50, y);
    
    y += 30;
    
    // Headers de tabla
    doc.fontSize(9)
       .font('Helvetica-Bold')
       .text('#', 50, y, { width: 30 })
       .text('Descripción', 80, y, { width: 200 })
       .text('Cant.', 280, y, { width: 40 })
       .text('Unidad', 320, y, { width: 50 })
       .text('P.Unit', 370, y, { width: 80, align: 'right' })
       .text('Subtotal', 450, y, { width: 100, align: 'right' });
    
    y += 20;
    
    // Línea separadora
    doc.moveTo(50, y)
       .lineTo(562, y)
       .stroke();
    
    y += 10;
    
    // Ítems
    doc.font('Helvetica');
    
    items.forEach((item, index) => {
      doc.fontSize(9)
         .text(item.numero.toString(), 50, y, { width: 30 })
         .text(item.descripcion, 80, y, { width: 200 })
         .text(item.cantidad.toString(), 280, y, { width: 40 })
         .text(item.unidad, 320, y, { width: 50 })
         .text(this.formatearMoneda(item.precio_unitario), 370, y, { width: 80, align: 'right' })
         .text(this.formatearMoneda(item.subtotal), 450, y, { width: 100, align: 'right' });
      
      // Especificaciones (si existen)
      if (item.especificaciones) {
        y += 15;
        doc.fontSize(8)
           .fillColor('#666666')
           .text(item.especificaciones, 80, y, { width: 200 })
           .fillColor('#000000');
      }
      
      y += 25;
      
      // Nueva página si es necesario
      if (y > 700) {
        doc.addPage();
        y = 50;
      }
    });
  }
  
  /**
   * Agrega totales
   */
  private agregarTotales(doc: PDFKit.PDFDocument, variables: VariablesPlantilla) {
    const { totales } = variables;
    
    let y = doc.y + 20;
    
    // Línea separadora
    doc.moveTo(350, y)
       .lineTo(562, y)
       .stroke();
    
    y += 15;
    
    doc.fontSize(10)
       .font('Helvetica')
       .text('Subtotal:', 400, y)
       .text(this.formatearMoneda(totales.subtotal), 450, y, { width: 100, align: 'right' });
    
    y += 20;
    
    doc.text(`IVA (${totales.iva_porcentaje}%):`, 400, y)
       .text(this.formatearMoneda(totales.iva_monto), 450, y, { width: 100, align: 'right' });
    
    y += 20;
    
    // Línea separadora
    doc.moveTo(350, y)
       .lineTo(562, y)
       .stroke();
    
    y += 15;
    
    doc.fontSize(12)
       .font('Helvetica-Bold')
       .text('TOTAL:', 400, y)
       .text(this.formatearMoneda(totales.total), 450, y, { width: 100, align: 'right' });
    
    y += 25;
    
    doc.fontSize(9)
       .font('Helvetica-Oblique')
       .text(`Son: ${totales.total_en_palabras}`, 50, y, { width: 512, align: 'right' });
  }
  
  /**
   * Agrega términos y condiciones
   */
  private agregarTerminos(doc: PDFKit.PDFDocument, variables: VariablesPlantilla) {
    const { terminos } = variables;
    
    let y = doc.y + 40;
    
    doc.fontSize(12)
       .font('Helvetica-Bold')
       .text('TÉRMINOS Y CONDICIONES', 50, y);
    
    y += 25;
    
    doc.fontSize(9)
       .font('Helvetica')
       .text(`• Validez de la oferta: ${terminos.validez_dias} días`, 50, y)
       .text(`• Forma de pago: ${terminos.forma_pago}`)
       .text(`• Plazo de entrega: ${terminos.plazo_entrega}`)
       .text(`• Garantía: ${terminos.garantia}`);
    
    if (terminos.observaciones) {
      y = doc.y + 20;
      
      doc.fontSize(12)
         .font('Helvetica-Bold')
         .text('OBSERVACIONES', 50, y);
      
      y += 20;
      
      doc.fontSize(9)
         .font('Helvetica')
         .text(terminos.observaciones, 50, y, { width: 512 });
    }
  }
  
  /**
   * Agrega footer
   */
  private agregarFooter(doc: PDFKit.PDFDocument, variables: VariablesPlantilla) {
    const { metadata } = variables;
    
    doc.fontSize(8)
       .fillColor('#666666')
       .text(
         `Página ${metadata.pagina_actual} de ${metadata.total_paginas}`,
         50,
         750,
         { align: 'left' }
       )
       .text(
         `Generado: ${metadata.fecha_generacion} ${metadata.hora_generacion}`,
         0,
         750,
         { align: 'right', width: 562 }
       )
       .fillColor('#000000');
  }
  
  /**
   * Formatea número como moneda
   */
  private formatearMoneda(valor: number): string {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP'
    }).format(valor);
  }
  
  /**
   * Genera Excel de cotización
   */
  async generarExcelCotizacion(
    cotizacionId: number
  ): Promise<DocumentoGenerado> {
    
    const cotizacion = await this.cotizacionesService.findOneCompleto(cotizacionId);
    const variables = this.prepararVariables(cotizacion);
    
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Cotización');
    
    // Configurar columnas
    worksheet.columns = [
      { header: '#', key: 'numero', width: 5 },
      { header: 'Descripción', key: 'descripcion', width: 40 },
      { header: 'Cantidad', key: 'cantidad', width: 10 },
      { header: 'Unidad', key: 'unidad', width: 10 },
      { header: 'Precio Unitario', key: 'precio_unitario', width: 15 },
      { header: 'Descuento %', key: 'descuento', width: 12 },
      { header: 'Subtotal', key: 'subtotal', width: 15 }
    ];
    
    // Header
    worksheet.mergeCells('A1:G1');
    worksheet.getCell('A1').value = `COTIZACIÓN #${variables.cotizacion.codigo}`;
    worksheet.getCell('A1').font = { size: 16, bold: true };
    worksheet.getCell('A1').alignment = { horizontal: 'center' };
    
    // Datos del cliente
    worksheet.getCell('A3').value = 'Cliente:';
    worksheet.getCell('B3').value = variables.cliente.razon_social;
    worksheet.getCell('A4').value = 'RUT:';
    worksheet.getCell('B4').value = variables.cliente.rut;
    
    // Agregar ítems
    let row = 7;
    variables.items.forEach(item => {
      worksheet.addRow({
        numero: item.numero,
        descripcion: item.descripcion,
        cantidad: item.cantidad,
        unidad: item.unidad,
        precio_unitario: item.precio_unitario,
        descuento: item.descuento,
        subtotal: item.subtotal
      });
    });
    
    // Totales
    row = worksheet.lastRow.number + 2;
    worksheet.getCell(`F${row}`).value = 'Subtotal:';
    worksheet.getCell(`G${row}`).value = variables.totales.subtotal;
    
    row++;
    worksheet.getCell(`F${row}`).value = `IVA (${variables.totales.iva_porcentaje}%):`;
    worksheet.getCell(`G${row}`).value = variables.totales.iva_monto;
    
    row++;
    worksheet.getCell(`F${row}`).value = 'TOTAL:';
    worksheet.getCell(`G${row}`).value = variables.totales.total;
    worksheet.getCell(`F${row}`).font = { bold: true };
    worksheet.getCell(`G${row}`).font = { bold: true };
    
    // Guardar
    const buffer = await workbook.xlsx.writeBuffer();
    const nombreArchivo = `COT-${cotizacion.codigo}-${Date.now()}.xlsx`;
    const rutaArchivo = await this.storageService.guardarArchivo(
      buffer,
      'cotizaciones/excel',
      nombreArchivo
    );
    
    // Registrar documento
    const documento = await this.prisma.documentosGenerados.create({
      data: {
        cotizacion_id: cotizacionId,
        tipo_documento: 'cotizacion',
        formato: 'excel',
        nombre_archivo: nombreArchivo,
        ruta_archivo: rutaArchivo,
        tamanio_bytes: buffer.length,
        hash_archivo: this.calcularHash(buffer),
        generado_por: cotizacion.creado_por_id
      }
    });
    
    return documento;
  }
  
  /**
   * Genera token público único
   */
  private generarTokenPublico(): string {
    return crypto.randomBytes(32).toString('hex');
  }
  
  /**
   * Genera URL pública
   */
  private generarUrlPublica(token: string): string {
    const baseUrl = process.env.APP_URL || 'http://localhost:3000';
    return `${baseUrl}/cotizaciones/publico/${token}`;
  }
  
  /**
   * Calcula hash SHA256
   */
  private calcularHash(buffer: Buffer): string {
    return crypto.createHash('sha256').update(buffer).digest('hex');
  }
  
  /**
   * Calcula fecha de expiración
   */
  private calcularFechaExpiracion(dias: number): Date {
    const fecha = new Date();
    fecha.setDate(fecha.getDate() + dias);
    return fecha;
  }
}
```

---

## 🔗 Sistema de Enlaces Públicos

### **Controlador de Acceso Público**

```typescript
// cotizaciones-publico.controller.ts

@Controller('cotizaciones/publico')
export class CotizacionesPublicoController {
  
  constructor(
    private readonly documentosService: DocumentosService
  ) {}
  
  /**
   * Ver cotización pública
   */
  @Get(':token')
  async verCotizacionPublica(@Param('token') token: string) {
    const documento = await this.documentosService.findByToken(token);
    
    if (!documento) {
      throw new NotFoundException('Cotización no encontrada');
    }
    
    // Verificar expiración
    if (documento.fecha_expiracion_enlace && 
        new Date() > documento.fecha_expiracion_enlace) {
      throw new BadRequestException('El enlace ha expirado');
    }
    
    // Marcar como visto
    await this.documentosService.marcarComoVisto(documento.id);
    
    // Retornar vista HTML o redirigir a descarga
    return {
      cotizacion: documento.cotizacion,
      url_descarga: `/cotizaciones/publico/${token}/descargar`
    };
  }
  
  /**
   * Descargar documento
   */
  @Get(':token/descargar')
  async descargarDocumento(
    @Param('token') token: string,
    @Res() res: Response
  ) {
    const documento = await this.documentosService.findByToken(token);
    
    if (!documento) {
      throw new NotFoundException('Documento no encontrado');
    }
    
    // Incrementar contador
    await this.documentosService.incrementarDescargas(documento.id);
    
    // Enviar archivo
    const archivo = await this.documentosService.leerArchivo(documento.ruta_archivo);
    
    res.setHeader('Content-Type', this.obtenerMimeType(documento.formato));
    res.setHeader('Content-Disposition', `attachment; filename="${documento.nombre_archivo}"`);
    res.send(archivo);
  }
  
  /**
   * Aceptar cotización (opcional)
   */
  @Post(':token/aceptar')
  async aceptarCotizacion(
    @Param('token') token: string,
    @Body() dto: AceptarCotizacionDto
  ) {
    const documento = await this.documentosService.findByToken(token);
    
    if (!documento) {
      throw new NotFoundException('Cotización no encontrada');
    }
    
    // Registrar aceptación
    await this.cotizacionesService.registrarAceptacion(
      documento.cotizacion_id,
      dto
    );
    
    return {
      mensaje: 'Cotización aceptada exitosamente',
      cotizacion_id: documento.cotizacion_id
    };
  }
  
  private obtenerMimeType(formato: string): string {
    const mimeTypes = {
      pdf: 'application/pdf',
      excel: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      word: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    };
    
    return mimeTypes[formato] || 'application/octet-stream';
  }
}
```

---

## 📎 Sistema de Archivos Adjuntos

### **Servicio de Adjuntos**

```typescript
// adjuntos.service.ts

@Injectable()
export class AdjuntosService {
  
  /**
   * Subir archivo adjunto
   */
  async subirAdjunto(
    cotizacionId: number,
    archivo: Express.Multer.File,
    usuarioId: number,
    descripcion?: string
  ): Promise<CotizacionDocumento> {
    
    // Validar tamaño (máx 50MB)
    if (archivo.size > 52428800) {
      throw new BadRequestException('El archivo excede el tamaño máximo de 50MB');
    }
    
    // Validar tipo
    const tiposPermitidos = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'image/jpeg',
      'image/png'
    ];
    
    if (!tiposPermitidos.includes(archivo.mimetype)) {
      throw new BadRequestException('Tipo de archivo no permitido');
    }
    
    // Guardar archivo
    const nombreAlmacenado = `${Date.now()}-${archivo.originalname}`;
    const rutaArchivo = await this.storageService.guardarArchivo(
      archivo.buffer,
      `cotizaciones/${cotizacionId}/adjuntos`,
      nombreAlmacenado
    );
    
    // Registrar en BD
    const documento = await this.prisma.cotizacionDocumentos.create({
      data: {
        cotizacion_id: cotizacionId,
        nombre_original: archivo.originalname,
        nombre_almacenado: nombreAlmacenado,
        extension: path.extname(archivo.originalname).substring(1),
        mime_type: archivo.mimetype,
        tamanio_bytes: archivo.size,
        ruta_almacenamiento: rutaArchivo,
        tipo_documento: 'adjunto',
        descripcion: descripcion,
        es_publico: false,
        requiere_autenticacion: true,
        subido_por_id: usuarioId
      }
    });
    
    return documento;
  }
  
  /**
   * Listar adjuntos de una cotización
   */
  async listarAdjuntos(cotizacionId: number): Promise<CotizacionDocumento[]> {
    return this.prisma.cotizacionDocumentos.findMany({
      where: {
        cotizacion_id: cotizacionId,
        deleted_at: null
      },
      orderBy: {
        fecha_subida: 'desc'
      }
    });
  }
  
  /**
   * Eliminar adjunto
   */
  async eliminarAdjunto(documentoId: number): Promise<void> {
    const documento = await this.prisma.cotizacionDocumentos.findUnique({
      where: { id: documentoId }
    });
    
    if (!documento) {
      throw new NotFoundException('Documento no encontrado');
    }
    
    // Soft delete
    await this.prisma.cotizacionDocumentos.update({
      where: { id: documentoId },
      data: { deleted_at: new Date() }
    });
    
    // Opcional: eliminar archivo físico
    // await this.storageService.eliminarArchivo(documento.ruta_almacenamiento);
  }
}
```

---

## ✅ Checklist de Implementación

### **Backend**
- [ ] Servicio de generación de PDF
- [ ] Servicio de generación de Excel
- [ ] Sistema de plantillas
- [ ] Sistema de enlaces públicos
- [ ] Sistema de adjuntos
- [ ] Validación de archivos
- [ ] Almacenamiento seguro

### **Frontend**
- [ ] Botón "Generar PDF"
- [ ] Botón "Generar Excel"
- [ ] Selector de plantillas
- [ ] Upload de adjuntos
- [ ] Vista previa de documentos
- [ ] Compartir enlace público
- [ ] Gestión de plantillas

### **Base de Datos**
- [ ] Tabla plantillas_documentos
- [ ] Tabla documentos_generados
- [ ] Actualización cotizacion_documentos
- [ ] Índices optimizados

---

**Última actualización**: 12/12/2025  
**Versión**: 1.0  
**Autor**: Sistema ERP Grúas
