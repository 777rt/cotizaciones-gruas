-- =====================================================
-- 📄 Tabla: usuarios
-- 📍 Módulo: Seguridad / Gestión de Identidad (Auth)
-- 📝 Descripción: Centraliza la información de acceso de todos 
--    los colaboradores del sistema. Incluye robustas medidas 
--    de seguridad como control de intentos fallidos, 2FA, 
--    sales, y tokens de refresco enmascarados.
-- =====================================================

CREATE TABLE IF NOT EXISTS `usuarios` (
    -- 🆔 Identificación Básica
    `id` int(11) NOT NULL AUTO_INCREMENT,
    `rut` varchar(255) DEFAULT NULL COMMENT 'Documento de identidad fiscal',
    `nombre` varchar(255) NOT NULL,
    `apellido` varchar(255) NOT NULL,
    `nombre_usuario` varchar(100) NOT NULL COMMENT 'Slug legible para el login',
    `email` varchar(255) NOT NULL,
    
    -- 🔑 Seguridad y Autenticación
    `password` varchar(255) NOT NULL,
    `salt` varchar(255) DEFAULT NULL COMMENT 'Salting para mejorar el hash de la contraseña',
    `current_hashed_refresh_token` varchar(255) DEFAULT NULL COMMENT 'Token persistido para sesiones persistentes',
    
    -- 🚦 Control de Acceso y Estados
    `rol` varchar(50) DEFAULT 'USER' COMMENT 'ADMIN, COMERCIAL, OPERADOR, etc.',
    `estado` varchar(50) DEFAULT 'inactivo' COMMENT 'activo, inactivo, pendiente_aprobacion',
    `activo` tinyint(4) DEFAULT 1,
    
    -- 🛡️ Medidas de Seguridad Antibloqueo/Hacking
    `intentos_fallidos` int(11) DEFAULT 0,
    `bloqueado_hasta` datetime DEFAULT NULL,
    `ultimo_login` datetime DEFAULT NULL,
    
    -- ⚙️ Gestión de Contraseñas
    `debe_cambiar_password` tinyint(4) DEFAULT 0,
    `es_password_temporal` tinyint(4) DEFAULT 0,
    `ultimo_cambio_password` timestamp NULL DEFAULT NULL,
    `password_reset_token` varchar(255) DEFAULT NULL,
    `password_reset_expires` timestamp NULL DEFAULT NULL,
    
    -- 👤 Perfil y Comunicación
    `telefono` varchar(20) DEFAULT NULL,
    `foto_perfil` varchar(255) DEFAULT NULL COMMENT 'URL o ruta a la imagen de avatar',
    
    -- 🛠️ Auditoría (System)
    `creado_en` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `actualizado_en` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    
    PRIMARY KEY (`id`),
    -- Unicidad de credenciales
    UNIQUE KEY `uq_usuario_email` (`email`),
    UNIQUE KEY `uq_usuario_username` (`nombre_usuario`),
    -- Índice para búsquedas por RUT
    KEY `idx_usuario_rut` (`rut`),
    -- Índice para filtros de gestión rápida
    KEY `idx_usuario_rol_estado` (`rol`, `estado`),
    -- Índice para auditoría cronológica
    KEY `idx_usuario_creacion` (`creado_en`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
