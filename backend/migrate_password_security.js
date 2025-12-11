/**
 * Script de migración para agregar columnas de seguridad de contraseña
 * a la tabla usuarios
 * 
 * Ejecutar con: node backend/migrate_password_security.js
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

    console.log('🔄 Iniciando migración de seguridad de contraseñas...');

    try {
        // Obtener columnas actuales
        const [columns] = await connection.query(
            "SHOW COLUMNS FROM usuarios"
        );
        const existingColumns = columns.map(col => col.Field);

        // Agregar password_reset_token
        if (!existingColumns.includes('password_reset_token')) {
            console.log('  ➕ Agregando columna password_reset_token...');
            await connection.query(`
                ALTER TABLE usuarios 
                ADD COLUMN password_reset_token VARCHAR(255) NULL AFTER ultimo_login
            `);
        }

        // Agregar password_reset_expires
        if (!existingColumns.includes('password_reset_expires')) {
            console.log('  ➕ Agregando columna password_reset_expires...');
            await connection.query(`
                ALTER TABLE usuarios 
                ADD COLUMN password_reset_expires TIMESTAMP NULL AFTER password_reset_token
            `);
        }

        // Agregar debe_cambiar_password
        if (!existingColumns.includes('debe_cambiar_password')) {
            console.log('  ➕ Agregando columna debe_cambiar_password...');
            await connection.query(`
                ALTER TABLE usuarios 
                ADD COLUMN debe_cambiar_password BOOLEAN DEFAULT FALSE AFTER password_reset_expires
            `);
        }

        // Agregar es_password_temporal
        if (!existingColumns.includes('es_password_temporal')) {
            console.log('  ➕ Agregando columna es_password_temporal...');
            await connection.query(`
                ALTER TABLE usuarios 
                ADD COLUMN es_password_temporal BOOLEAN DEFAULT FALSE AFTER debe_cambiar_password
            `);
        }

        // Agregar ultimo_cambio_password
        if (!existingColumns.includes('ultimo_cambio_password')) {
            console.log('  ➕ Agregando columna ultimo_cambio_password...');
            await connection.query(`
                ALTER TABLE usuarios 
                ADD COLUMN ultimo_cambio_password TIMESTAMP NULL AFTER es_password_temporal
            `);
        }

        // Agregar intentos_fallidos
        if (!existingColumns.includes('intentos_fallidos')) {
            console.log('  ➕ Agregando columna intentos_fallidos...');
            await connection.query(`
                ALTER TABLE usuarios 
                ADD COLUMN intentos_fallidos INT DEFAULT 0 AFTER ultimo_cambio_password
            `);
        }

        // Agregar bloqueado_hasta
        if (!existingColumns.includes('bloqueado_hasta')) {
            console.log('  ➕ Agregando columna bloqueado_hasta...');
            await connection.query(`
                ALTER TABLE usuarios 
                ADD COLUMN bloqueado_hasta TIMESTAMP NULL AFTER intentos_fallidos
            `);
        }

        console.log('✅ Columnas de seguridad agregadas exitosamente');

        // Crear índices si no existen
        console.log('📊 Verificando índices...');

        const [indexes] = await connection.query(
            "SHOW INDEX FROM usuarios"
        );
        const existingIndexes = indexes.map(idx => idx.Key_name);

        if (!existingIndexes.includes('idx_password_reset_token')) {
            console.log('  ➕ Creando índice idx_password_reset_token...');
            await connection.query(`
                CREATE INDEX idx_password_reset_token ON usuarios(password_reset_token)
            `);
        }

        if (!existingIndexes.includes('idx_bloqueado_hasta')) {
            console.log('  ➕ Creando índice idx_bloqueado_hasta...');
            await connection.query(`
                CREATE INDEX idx_bloqueado_hasta ON usuarios(bloqueado_hasta)
            `);
        }

        console.log('✅ Índices verificados/creados');

        console.log('\n✨ Migración completada exitosamente');
        console.log('\n📋 Nuevas funcionalidades disponibles:');
        console.log('  ✓ Reset de contraseña con tokens seguros');
        console.log('  ✓ Contraseñas temporales');
        console.log('  ✓ Forzar cambio de contraseña');
        console.log('  ✓ Protección contra fuerza bruta');
        console.log('  ✓ Bloqueo automático de cuentas');
        console.log('  ✓ Tracking de cambios de contraseña');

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
