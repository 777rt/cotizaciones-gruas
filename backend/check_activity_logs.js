/**
 * Script de diagnóstico para verificar logs en la base de datos
 */

const mysql = require('mysql2/promise');
require('dotenv').config({ path: './backend/.env' });

async function checkLogs() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'cotizaciones_gruas',
        });

        console.log('✅ Conexión a base de datos exitosa\n');

        // 1. Contar total de logs
        const [countResult] = await connection.query('SELECT COUNT(*) as total FROM activity_logs');
        console.log(`📊 Total de logs en la base de datos: ${countResult[0].total}\n`);

        // 2. Obtener los 10 logs más recientes
        const [recentLogs] = await connection.query(`
            SELECT 
                id,
                usuario_id,
                tipo_accion,
                accion,
                modulo,
                ip_address,
                exitoso,
                fecha
            FROM activity_logs 
            ORDER BY fecha DESC 
            LIMIT 10
        `);

        console.log('📋 Últimos 10 logs:\n');
        if (recentLogs.length === 0) {
            console.log('⚠️  No hay logs en la base de datos');
        } else {
            recentLogs.forEach((log, index) => {
                console.log(`${index + 1}. [${log.fecha}] ${log.tipo_accion} - ${log.accion}`);
                console.log(`   Usuario ID: ${log.usuario_id}, Módulo: ${log.modulo}, IP: ${log.ip_address}`);
                console.log(`   Exitoso: ${log.exitoso ? '✅' : '❌'}\n`);
            });
        }

        // 3. Verificar estructura de la tabla
        const [columns] = await connection.query('SHOW COLUMNS FROM activity_logs');
        console.log('\n📐 Estructura de la tabla activity_logs:\n');
        columns.forEach(col => {
            console.log(`  - ${col.Field} (${col.Type}) ${col.Null === 'YES' ? 'NULL' : 'NOT NULL'} ${col.Key ? `[${col.Key}]` : ''}`);
        });

        // 4. Verificar logs de login recientes
        const [loginLogs] = await connection.query(`
            SELECT COUNT(*) as total 
            FROM activity_logs 
            WHERE tipo_accion = 'login' 
            AND fecha >= DATE_SUB(NOW(), INTERVAL 1 HOUR)
        `);
        console.log(`\n🔐 Logins en la última hora: ${loginLogs[0].total}`);

        await connection.end();
        console.log('\n✅ Diagnóstico completado');

    } catch (error) {
        console.error('❌ Error durante el diagnóstico:', error.message);
        console.error('Stack:', error.stack);
        process.exit(1);
    }
}

checkLogs();
