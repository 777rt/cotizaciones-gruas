import { IsNotEmpty, IsNumber, IsString, IsOptional, IsBoolean, Min, Max } from 'class-validator';
import { Type, Transform } from 'class-transformer';

// Helper to transform empty strings to undefined
const TransformEmptyToUndefined = () => Transform(({ value }) => value === '' ? undefined : value);

export class CreateCotizacionDto {
    @IsNotEmpty({ message: 'El cliente es obligatorio' })
    @IsNumber()
    cliente_id: number;

    @IsOptional()
    @TransformEmptyToUndefined()
    @IsNumber()
    obra_id?: number;

    @IsOptional()
    @IsString()
    direccion_obra?: string;

    @IsOptional()
    @IsString()
    contacto_nombre?: string;

    @IsOptional()
    @IsString()
    contacto_fono?: string;

    @IsOptional()
    @IsString()
    contacto_email?: string;

    @IsOptional()
    @IsString()
    tiempo_estimado_arriendo?: string;

    @IsNotEmpty({ message: 'La fecha de emisión es obligatoria' })
    @IsString()
    fecha_emision: string;

    @IsNotEmpty({ message: 'La fecha de vigencia es obligatoria' })
    @IsString()
    fecha_vigencia: string;

    @IsOptional()
    @IsBoolean()
    requiere_factura?: boolean;

    @IsOptional()
    @TransformEmptyToUndefined()
    @IsNumber()
    @Min(0)
    @Max(100)
    iva?: number;

    @IsOptional()
    @IsString()
    etiqueta_interna?: string;

    @IsOptional()
    @IsString()
    responsable_firma?: string;

    @IsOptional()
    @IsString()
    notas?: string;

    // Términos y condiciones
    @IsOptional()
    @TransformEmptyToUndefined()
    @IsNumber()
    validez_dias?: number;

    @IsOptional()
    @IsString()
    forma_pago?: string;

    @IsOptional()
    @IsString()
    plazo_entrega?: string;

    @IsOptional()
    @IsString()
    garantia?: string;

    @IsOptional()
    @IsString()
    condiciones_adicionales?: string;

    @IsOptional()
    @IsString()
    observaciones?: string;

    // Campos legales y normativos
    @IsOptional()
    @IsString()
    moneda?: string;

    @IsOptional()
    @IsBoolean()
    revision_precios?: boolean;

    @IsOptional()
    @IsString()
    clausula_responsabilidad?: string;

    @IsOptional()
    @IsString()
    clausula_penalizaciones?: string;

    @IsOptional()
    @IsString()
    clausula_sustitucion?: string;

    @IsOptional()
    @IsString()
    requerimientos?: string;

    // --- CAMPOS TÉCNICOS DEL EQUIPO COTIZADO ---
    @IsOptional()
    @IsString()
    tipo_grua?: string;

    @IsOptional()
    @IsString()
    modelo_grua?: string;

    @IsOptional()
    @TransformEmptyToUndefined()
    @IsNumber()
    capacidad_grua?: number;

    @IsOptional()
    @TransformEmptyToUndefined()
    @IsNumber()
    altura_maxima?: number;

    @IsOptional()
    @TransformEmptyToUndefined()
    @IsNumber()
    alcance_maximo?: number;

    @IsOptional()
    @IsString()
    alimentacion?: string;

    @IsOptional()
    @IsString()
    tipo_combustible?: string;

    @IsOptional()
    @TransformEmptyToUndefined()
    @IsNumber()
    potencia_nominal?: number;

    @IsOptional()
    @IsString()
    espacio_montaje?: string;

    @IsOptional()
    @TransformEmptyToUndefined()
    @IsNumber()
    anio_fabricacion?: number;

    @IsOptional()
    @TransformEmptyToUndefined()
    @IsNumber()
    antiguedad_equipo?: number;

    @IsOptional()
    @IsString()
    implementos_adicionales?: string;

    @IsOptional()
    @IsString()
    certificados_tecnicos?: string;

    // --- INFORMACIÓN LOGÍSTICA Y OPERATIVA ---
    @IsOptional()
    @TransformEmptyToUndefined()
    @IsNumber()
    transporte_costo?: number;

    @IsOptional()
    @IsString()
    transporte_plazo?: string;

    @IsOptional()
    @IsString()
    transporte_detalle?: string;

    @IsOptional()
    @IsBoolean()
    transporte_regreso_incluido?: boolean;

    @IsOptional()
    @TransformEmptyToUndefined()
    @IsNumber()
    transporte_recargo_finde?: number;

    @IsOptional()
    @TransformEmptyToUndefined()
    @IsNumber()
    montaje_costo?: number;

    @IsOptional()
    @TransformEmptyToUndefined()
    @IsNumber()
    desmontaje_costo?: number;

    @IsOptional()
    @IsString()
    montaje_tiempo_estimado?: string;

    @IsOptional()
    @TransformEmptyToUndefined()
    @IsNumber()
    montaje_altura_base?: number;

    @IsOptional()
    @TransformEmptyToUndefined()
    @IsNumber()
    montaje_recargo_altura?: number;

    @IsOptional()
    @TransformEmptyToUndefined()
    @IsNumber()
    montaje_recargo_finde?: number;

    @IsOptional()
    @TransformEmptyToUndefined()
    @IsNumber()
    viaticos_cuadrilla?: number;

    @IsOptional()
    @TransformEmptyToUndefined()
    @IsNumber()
    viaticos_dias?: number;

    // Operador
    @IsOptional()
    @IsBoolean()
    incluye_operador?: boolean;

    @IsOptional()
    @TransformEmptyToUndefined()
    @IsNumber()
    operador_tarifa_diaria?: number;

    @IsOptional()
    @TransformEmptyToUndefined()
    @IsNumber()
    operador_tarifa_mensual?: number;

    @IsOptional()
    @TransformEmptyToUndefined()
    @IsNumber()
    operador_hora_extra_lv?: number;

    @IsOptional()
    @TransformEmptyToUndefined()
    @IsNumber()
    operador_hora_extra_finde?: number;

    @IsOptional()
    @IsString()
    operador_observaciones?: string;

    // Combustible y energía
    @IsOptional()
    @IsBoolean()
    combustible_incluido?: boolean;

    @IsOptional()
    @IsString()
    combustible_observaciones?: string;

    @IsOptional()
    @IsBoolean()
    energia_incluida?: boolean;

    // Desglose de Costos - Tarifas
    @IsOptional()
    @TransformEmptyToUndefined()
    @IsNumber()
    tarifa_diaria?: number;

    @IsOptional()
    @TransformEmptyToUndefined()
    @IsNumber()
    tarifa_semanal?: number;

    @IsOptional()
    @TransformEmptyToUndefined()
    @IsNumber()
    tarifa_mensual?: number;

    @IsOptional()
    @TransformEmptyToUndefined()
    @IsNumber()
    descuento_semanal?: number;

    @IsOptional()
    @TransformEmptyToUndefined()
    @IsNumber()
    descuento_mensual?: number;

    @IsOptional()
    @TransformEmptyToUndefined()
    @IsNumber()
    hora_extra_lv?: number;

    @IsOptional()
    @TransformEmptyToUndefined()
    @IsNumber()
    hora_extra_sabado?: number;

    @IsOptional()
    @TransformEmptyToUndefined()
    @IsNumber()
    hora_extra_domingo_festivo?: number;

    @IsOptional()
    @TransformEmptyToUndefined()
    @IsNumber()
    tarifa_sabado_manana?: number;

    @IsOptional()
    @TransformEmptyToUndefined()
    @IsNumber()
    recargo_nocturno?: number;

    @IsOptional()
    @TransformEmptyToUndefined()
    @IsNumber()
    recargo_festivo?: number;

    // Seguros
    @IsOptional()
    @IsBoolean()
    seguro_equipo_incluido?: boolean;

    @IsOptional()
    @IsBoolean()
    seguro_operador_incluido?: boolean;

    @IsOptional()
    @TransformEmptyToUndefined()
    @IsNumber()
    seguro_responsabilidad_civil?: number;

    @IsOptional()
    @IsString()
    seguro_observaciones?: string;

    // Extras
    @IsOptional()
    @TransformEmptyToUndefined()
    @IsNumber()
    combustible_costo_estimado?: number;

    @IsOptional()
    @TransformEmptyToUndefined()
    @IsNumber()
    combustible_consumo_diario?: number;

    @IsOptional()
    @TransformEmptyToUndefined()
    @IsNumber()
    generador_electrico_costo?: number;

    // Imprevistos
    @IsOptional()
    @IsBoolean()
    permite_reajuste_tarifa?: boolean;

    @IsOptional()
    @TransformEmptyToUndefined()
    @IsNumber()
    recargo_altura_extra?: number;

    @IsOptional()
    @TransformEmptyToUndefined()
    @IsNumber()
    metros_altura_extra?: number;

    @IsOptional()
    @IsString()
    clausula_reajuste?: string;

    @IsOptional()
    @IsString()
    otros_cargos?: string;

    // Datos Facturación y Legales - Proveedor
    @IsOptional()
    @IsString()
    proveedor_razon_social?: string;

    @IsOptional()
    @IsString()
    proveedor_rut?: string;

    @IsOptional()
    @IsString()
    proveedor_giro?: string;

    @IsOptional()
    @IsString()
    proveedor_direccion?: string;

    @IsOptional()
    @IsString()
    proveedor_telefono?: string;

    @IsOptional()
    @IsString()
    proveedor_email?: string;

    // Cliente Snapshot
    @IsOptional()
    @IsString()
    cliente_rut?: string;

    @IsOptional()
    @IsString()
    cliente_razon_social?: string;

    @IsOptional()
    @IsString()
    cliente_giro?: string;

    @IsOptional()
    @IsString()
    cliente_direccion?: string;

    @IsOptional()
    @IsString()
    cliente_contacto_nombre?: string;

    @IsOptional()
    @IsString()
    cliente_contacto_email?: string;

    @IsOptional()
    @IsString()
    cliente_contacto_fono?: string;

    // Comercial y Legal
    @IsOptional()
    @IsBoolean()
    valores_incluyen_iva?: boolean;

    @IsOptional()
    @IsString()
    cuenta_bancaria_datos?: string;

    @IsOptional()
    @IsString()
    condiciones_pago_detalle?: string;

    @IsOptional()
    @IsString()
    orden_compra_cliente?: string;

    @IsOptional()
    @IsString()
    clausula_arbitraje?: string;

    @IsOptional()
    @IsString()
    clausula_fuerza_mayor?: string;

    @IsOptional()
    @IsString()
    vigencia_texto?: string;

    // Seguridad y Responsabilidades
    @IsOptional()
    @IsBoolean()
    certificacion_maquina_vigente?: boolean;

    @IsOptional()
    @IsBoolean()
    plan_montaje_incluido?: boolean;

    @IsOptional()
    @IsBoolean()
    revision_estructural_terreno?: boolean;

    @IsOptional()
    @IsString()
    certificaciones_adicionales?: string;

    // Responsabilidades
    @IsOptional()
    @IsBoolean()
    resp_mantencion_preventiva?: boolean;

    @IsOptional()
    @IsBoolean()
    resp_repuestos_desgaste?: boolean;

    @IsOptional()
    @IsBoolean()
    resp_operador_haberes?: boolean;

    @IsOptional()
    @IsBoolean()
    resp_combustible_abastecimiento?: boolean;

    @IsOptional()
    @IsBoolean()
    resp_permisos_obra?: boolean;

    @IsOptional()
    @IsBoolean()
    resp_entrega_epp?: boolean;

    @IsOptional()
    @IsBoolean()
    resp_examenes_induccion?: boolean;

    @IsOptional()
    @IsString()
    exigencias_prevencion_riesgos?: string;

    @IsOptional()
    @IsString()
    condiciones_entrega_segura?: string;

    // Formalización
    @IsOptional()
    @IsString()
    lugar_emision?: string;

    @IsOptional()
    @IsString()
    firma_cliente_nombre?: string;

    @IsOptional()
    @IsString()
    firma_cliente_cargo?: string;

    @IsOptional()
    @IsString()
    firma_cliente_fecha?: string;

    @IsOptional()
    @IsString()
    firma_cliente_rut?: string;

    @IsOptional()
    @IsString()
    firma_cliente_comentario?: string;

    @IsOptional()
    @IsString()
    firma_proveedor_nombre?: string;

    @IsOptional()
    @IsString()
    firma_proveedor_cargo?: string;

    @IsOptional()
    @IsString()
    firma_proveedor_imagen_url?: string;
}
