/**
 * Script de migración para actualizar la tabla activity_logs
 * con las nuevas columnas de auditoría
 * 
 * Ejecutar con: node backend/migrate_activity_logs.js
 */

const mysql = require('mysql2/promise');
require('dotenv').config({ path: './backend/.env' });

async function migrate() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'cotizaciones_gruas',
    });

    console.log('🔄 Iniciando migración de activity_logs...');

    try {
        // Verificar si la tabla existe
        const [tables] = await connection.query(
            "SHOW TABLES LIKE 'activity_logs'"
        );

        if (tables.length === 0) {
            console.log('⚠️  La tabla activity_logs no existe. Creándola...');

            await connection.query(`
                CREATE TABLE activity_logs (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    usuario_id INT NULL,
                    tipo_accion ENUM(
                        'login', 'logout', 'crear', 'actualizar', 'eliminar', 
                        'leer', 'cambio_rol', 'cambio_estado', 'reset_password', 
                        'cambio_perfil', 'acceso_denegado', 'error'
                    ) DEFAULT 'leer',
                    accion VARCHAR(255) NOT NULL,
                    modulo ENUM(
                        'usuarios', 'clientes', 'equipos', 'cotizaciones', 
                        'proyectos', 'notificaciones', 'autenticacion', 'sistema'
                    ) NULL,
                    detalles TEXT NULL,
                    recurso_id INT NULL,
                    recurso_tipo VARCHAR(100) NULL,
                    datos_anteriores JSON NULL,
                    datos_nuevos JSON NULL,
                    ip_address VARCHAR(45) NULL,
                    user_agent TEXT NULL,
                    metadata JSON NULL,
                    exitoso BOOLEAN DEFAULT TRUE,
                    mensaje_error TEXT NULL,
                    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    INDEX idx_usuario_fecha (usuario_id, fecha),
                    INDEX idx_tipo_fecha (tipo_accion, fecha),
                    INDEX idx_modulo_fecha (modulo, fecha),
                    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
            `);

            console.log('✅ Tabla activity_logs creada exitosamente');
        } else {
            console.log('📋 Tabla activity_logs existe. Verificando columnas...');

            // Obtener columnas actuales
            const [columns] = await connection.query(
                "SHOW COLUMNS FROM activity_logs"
            );
            const existingColumns = columns.map(col => col.Field);

            // Agregar columna tipo_accion si no existe
            if (!existingColumns.includes('tipo_accion')) {
                console.log('  ➕ Agregando columna tipo_accion...');
                await connection.query(`
                    ALTER TABLE activity_logs 
                    ADD COLUMN tipo_accion ENUM(
                        'login', 'logout', 'crear', 'actualizar', 'eliminar', 
                        'leer', 'cambio_rol', 'cambio_estado', 'reset_password', 
                        'cambio_perfil', 'acceso_denegado', 'error'
                    ) DEFAULT 'leer' AFTER usuario_id
                `);
            }

            // Agregar columna modulo si no existe
            if (!existingColumns.includes('modulo')) {
                console.log('  ➕ Agregando columna modulo...');
                await connection.query(`
                    ALTER TABLE activity_logs 
                    ADD COLUMN modulo ENUM(
                        'usuarios', 'clientes', 'equipos', 'cotizaciones', 
                        'proyectos', 'notificaciones', 'autenticacion', 'sistema'
                    ) NULL AFTER accion
                `);
            }

            // Agregar columna recurso_id si no existe
            if (!existingColumns.includes('recurso_id')) {
                console.log('  ➕ Agregando columna recurso_id...');
                await connection.query(`
                    ALTER TABLE activity_logs 
                    ADD COLUMN recurso_id INT NULL AFTER detalles
                `);
            }

            // Agregar columna recurso_tipo si no existe
            if (!existingColumns.includes('recurso_tipo')) {
                console.log('  ➕ Agregando columna recurso_tipo...');
                await connection.query(`
                    ALTER TABLE activity_logs 
                    ADD COLUMN recurso_tipo VARCHAR(100) NULL AFTER recurso_id
                `);
            }

            // Agregar columna datos_anteriores si no existe
            if (!existingColumns.includes('datos_anteriores')) {
                console.log('  ➕ Agregando columna datos_anteriores...');
                await connection.query(`
                    ALTER TABLE activity_logs 
                    ADD COLUMN datos_anteriores JSON NULL AFTER recurso_tipo
                `);
            }

            // Agregar columna datos_nuevos si no existe
            if (!existingColumns.includes('datos_nuevos')) {
                console.log('  ➕ Agregando columna datos_nuevos...');
                await connection.query(`
                    ALTER TABLE activity_logs 
                    ADD COLUMN datos_nuevos JSON NULL AFTER datos_anteriores
                `);
            }

            // Agregar columna ip_address si no existe
            if (!existingColumns.includes('ip_address')) {
                console.log('  ➕ Agregando columna ip_address...');
                await connection.query(`
                    ALTER TABLE activity_logs 
                    ADD COLUMN ip_address VARCHAR(45) NULL AFTER datos_nuevos
                `);
            }

            // Agregar columna user_agent si no existe
            if (!existingColumns.includes('user_agent')) {
                console.log('  ➕ Agregando columna user_agent...');
                await connection.query(`
                    ALTER TABLE activity_logs 
                    ADD COLUMN user_agent TEXT NULL AFTER ip_address
                `);
            }

            // Agregar columna metadata si no existe
            if (!existingColumns.includes('metadata')) {
                console.log('  ➕ Agregando columna metadata...');
                await connection.query(`
                    ALTER TABLE activity_logs 
                    ADD COLUMN metadata JSON NULL AFTER user_agent
                `);
            }

            // Agregar columna exitoso si no existe
            if (!existingColumns.includes('exitoso')) {
                console.log('  ➕ Agregando columna exitoso...');
                await connection.query(`
                    ALTER TABLE activity_logs 
                    ADD COLUMN exitoso BOOLEAN DEFAULT TRUE AFTER metadata
                `);
            }

            // Agregar columna mensaje_error si no existe
            if (!existingColumns.includes('mensaje_error')) {
                console.log('  ➕ Agregando columna mensaje_error...');
                await connection.query(`
                    ALTER TABLE activity_logs 
                    ADD COLUMN mensaje_error TEXT NULL AFTER exitoso
                `);
            }

            console.log('✅ Columnas verificadas/actualizadas');

            // Crear índices si no existen
            console.log('📊 Verificando índices...');

            const [indexes] = await connection.query(
                "SHOW INDEX FROM activity_logs"
            );
            const existingIndexes = indexes.map(idx => idx.Key_name);

            if (!existingIndexes.includes('idx_usuario_fecha')) {
                console.log('  ➕ Creando índice idx_usuario_fecha...');
                await connection.query(`
                    CREATE INDEX idx_usuario_fecha ON activity_logs(usuario_id, fecha)
                `);
            }

            if (!existingIndexes.includes('idx_tipo_fecha')) {
                console.log('  ➕ Creando índice idx_tipo_fecha...');
                await connection.query(`
                    CREATE INDEX idx_tipo_fecha ON activity_logs(tipo_accion, fecha)
                `);
            }

            if (!existingIndexes.includes('idx_modulo_fecha')) {
                console.log('  ➕ Creando índice idx_modulo_fecha...');
                await connection.query(`
                    CREATE INDEX idx_modulo_fecha ON activity_logs(modulo, fecha)
                `);
            }

            console.log('✅ Índices verificados/creados');
        }

        console.log('\n✨ Migración completada exitosamente');

    } catch (error) {
        console.error('❌ Error durante la migración:', error);
        throw error;
    } finally {
        await connection.end();
    }
}

// Ejecutar migración
migrate()
    .then(() => {
        console.log('\n🎉 Proceso completado');
        process.exit(0);
    })
    .catch((error) => {
        console.error('\n💥 Error fatal:', error);
        process.exit(1);
    });
