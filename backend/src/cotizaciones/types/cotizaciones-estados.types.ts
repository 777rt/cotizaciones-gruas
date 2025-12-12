// =====================================================
// ENUMS Y TIPOS - TypeScript
// =====================================================

import { Cotizacion } from '../entities/cotizacion.entity';

export enum EstadoCotizacion {
  DRAFT = 'draft',
  ENVIADA = 'enviada',
  REVISION_INTERNA = 'revision_interna',
  APROBACION_GERENCIAL = 'aprobacion_gerencial',
  CLIENTE_REVISANDO = 'cliente_revisando',
  ACEPTADA = 'aceptada',
  CERRADA = 'cerrada',
  PERDIDA = 'perdida'
}

export enum RolUsuario {
  ADMINISTRADOR = 'administrador',
  COMERCIAL = 'comercial',
  OFICINA_TECNICA = 'oficina_tecnica',
  FINANZAS = 'finanzas_contabilidad',
  FACTURACION = 'facturacion'
}

export enum TipoComentario {
  GENERAL = 'general',
  REVISION = 'revision',
  APROBACION = 'aprobacion',
  RECHAZO = 'rechazo',
  INTERNO = 'interno',
  CLIENTE = 'cliente'
}

export enum AccionHistorial {
  CREACION = 'creacion',
  MODIFICACION = 'modificacion',
  CAMBIO_ESTADO = 'cambio_estado',
  APROBACION = 'aprobacion',
  RECHAZO = 'rechazo',
  CONVERSION = 'conversion',
  COMENTARIO = 'comentario',
  REVISION = 'revision'
}

// =====================================================
// INTERFACES
// =====================================================

export interface TransicionEstado {
  desde: EstadoCotizacion;
  hacia: EstadoCotizacion;
  accion: string;
  rolesPermitidos: RolUsuario[];
  validaciones: ValidacionTransicion[];
  notificaciones: ConfiguracionNotificacion;
}

export interface ValidacionTransicion {
  nombre: string;
  validar: (cotizacion: Cotizacion) => Promise<boolean>;
  mensajeError: string;
}

export interface ConfiguracionNotificacion {
  destinatarios: string[];
  tipo: string;
  prioridad: 'baja' | 'media' | 'alta';
  canales: ('in-app' | 'email' | 'sms')[];
}

export interface PermisosCotizacion {
  crear: boolean;
  editar: EstadoCotizacion[];
  eliminar: EstadoCotizacion[];
  ver: 'todas' | 'propias';
  aprobar: boolean;
  rechazar: boolean;
  convertir: boolean;
}

// =====================================================
// CONFIGURACIÓN DE TRANSICIONES
// =====================================================

export const TRANSICIONES_PERMITIDAS: Map<EstadoCotizacion, EstadoCotizacion[]> = new Map([
  [EstadoCotizacion.DRAFT, [EstadoCotizacion.ENVIADA, EstadoCotizacion.REVISION_INTERNA]],
  [EstadoCotizacion.ENVIADA, [EstadoCotizacion.CLIENTE_REVISANDO, EstadoCotizacion.REVISION_INTERNA, EstadoCotizacion.PERDIDA]],
  [EstadoCotizacion.REVISION_INTERNA, [EstadoCotizacion.APROBACION_GERENCIAL, EstadoCotizacion.ENVIADA, EstadoCotizacion.DRAFT]],
  [EstadoCotizacion.APROBACION_GERENCIAL, [EstadoCotizacion.CLIENTE_REVISANDO, EstadoCotizacion.ENVIADA, EstadoCotizacion.REVISION_INTERNA, EstadoCotizacion.ACEPTADA]],
  [EstadoCotizacion.CLIENTE_REVISANDO, [EstadoCotizacion.ACEPTADA, EstadoCotizacion.PERDIDA, EstadoCotizacion.REVISION_INTERNA]],
  [EstadoCotizacion.ACEPTADA, [EstadoCotizacion.CERRADA, EstadoCotizacion.PERDIDA]],
  [EstadoCotizacion.CERRADA, []],
  [EstadoCotizacion.PERDIDA, []]
]);

// =====================================================
// CONFIGURACIÓN DE PERMISOS POR ROL
// =====================================================

export const PERMISOS_POR_ROL: Map<RolUsuario, PermisosCotizacion> = new Map([
  [RolUsuario.COMERCIAL, {
    crear: true,
    editar: [EstadoCotizacion.DRAFT, EstadoCotizacion.REVISION_INTERNA],
    eliminar: [EstadoCotizacion.DRAFT],
    ver: 'propias',
    aprobar: false,
    rechazar: false,
    convertir: false
  }],

  [RolUsuario.FINANZAS, {
    crear: false,
    editar: [],
    eliminar: [],
    ver: 'todas',
    aprobar: true,
    rechazar: true,
    convertir: false
  }],

  [RolUsuario.OFICINA_TECNICA, {
    crear: true,
    editar: [EstadoCotizacion.DRAFT, EstadoCotizacion.REVISION_INTERNA, EstadoCotizacion.ENVIADA],
    eliminar: [EstadoCotizacion.DRAFT],
    ver: 'todas',
    aprobar: true,
    rechazar: true,
    convertir: true
  }],

  [RolUsuario.ADMINISTRADOR, {
    crear: true,
    editar: Object.values(EstadoCotizacion),
    eliminar: Object.values(EstadoCotizacion),
    ver: 'todas',
    aprobar: true,
    rechazar: true,
    convertir: true
  }]
]);

// =====================================================
// CONFIGURACIÓN DE COLORES E ICONOS
// =====================================================

export const ESTADO_UI_CONFIG = {
  [EstadoCotizacion.DRAFT]: {
    color: '#6c757d',
    bgColor: '#f8f9fa',
    icon: '📝',
    label: 'Borrador'
  },
  [EstadoCotizacion.ENVIADA]: {
    color: '#bbdefb',
    bgColor: '#e3f2fd',
    icon: '📤',
    label: 'Enviada'
  },
  [EstadoCotizacion.REVISION_INTERNA]: {
    color: '#fd7e14',
    bgColor: '#ffe5d0',
    icon: '🔄',
    label: 'Rev. Interna'
  },
  [EstadoCotizacion.APROBACION_GERENCIAL]: {
    color: '#ffc107',
    bgColor: '#fff3cd',
    icon: '⏳',
    label: 'Aprob. Gerencial'
  },
  [EstadoCotizacion.CLIENTE_REVISANDO]: {
    color: '#673ab7',
    bgColor: '#ede7f6',
    icon: '👀',
    label: 'Cliente Rev.'
  },
  [EstadoCotizacion.ACEPTADA]: {
    color: '#28a745',
    bgColor: '#d4edda',
    icon: '✅',
    label: 'Aceptada'
  },
  [EstadoCotizacion.CERRADA]: {
    color: '#007bff',
    bgColor: '#cfe2ff',
    icon: '🔒',
    label: 'Cerrada'
  },
  [EstadoCotizacion.PERDIDA]: {
    color: '#dc3545',
    bgColor: '#f8d7da',
    icon: '❌',
    label: 'Perdida'
  }
};

// =====================================================
// HELPER FUNCTIONS
// =====================================================

export function puedeTransicionar(
  estadoActual: EstadoCotizacion,
  estadoNuevo: EstadoCotizacion
): boolean {
  const transicionesPermitidas = TRANSICIONES_PERMITIDAS.get(estadoActual) || [];
  return transicionesPermitidas.includes(estadoNuevo);
}

export function tienePermiso(
  rol: RolUsuario,
  accion: keyof PermisosCotizacion,
  estado?: EstadoCotizacion
): boolean {
  const permisos = PERMISOS_POR_ROL.get(rol);
  if (!permisos) return false;

  const permiso = permisos[accion];

  if (typeof permiso === 'boolean') {
    return permiso;
  }

  if (Array.isArray(permiso) && estado) {
    return permiso.includes(estado);
  }

  return false;
}

export function obtenerEstadoConfig(estado: EstadoCotizacion) {
  return ESTADO_UI_CONFIG[estado];
}
