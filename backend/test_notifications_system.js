const mysql = require('mysql2/promise');

async function testNotificationSystem() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'cotizaciones_gruas'
    });

    try {
        console.log('=== PRUEBA DEL SISTEMA DE NOTIFICACIONES ===\n');

        // 1. Crear alertas de prueba
        console.log('1. Creando alertas de prueba...');
        await connection.query(`
      INSERT INTO system_alerts (type, title, message, trigger_source, is_read)
      VALUES 
      ('critical', 'Alerta Crítica de Prueba', 'Esta es una alerta crítica para verificar el sistema', 'security', 0),
      ('warning', 'Advertencia de Mantenimiento', 'Hay equipos con mantenimiento vencido', 'license', 0),
      ('info', 'Información del Sistema', 'El sistema está funcionando correctamente', 'system', 0)
    `);
        console.log('✓ 3 alertas creadas\n');

        // 2. Verificar configuraciones guardadas
        console.log('2. Verificando configuraciones de alertas...');
        const [configs] = await connection.query('SELECT * FROM alert_configs');
        console.log(`✓ Configuraciones guardadas: ${configs.length}`);
        configs.forEach(config => {
            console.log(`  - User ${config.user_id}: ${config.trigger_source}`);
            console.log(`    Email: ${config.email_enabled ? '✓' : '✗'} | SMS: ${config.sms_enabled ? '✓' : '✗'} | In-App: ${config.in_app_enabled ? '✓' : '✗'}`);
        });
        console.log('');

        // 3. Simular mantenimiento vencido
        console.log('3. Creando mantenimiento vencido para trigger automático...');

        // Primero verificar si hay equipos
        const [equipos] = await connection.query('SELECT id, nombre FROM equipos LIMIT 1');

        if (equipos.length > 0) {
            const equipoId = equipos[0].id;
            const fechaVencida = new Date();
            fechaVencida.setDate(fechaVencida.getDate() - 5); // 5 días atrás

            await connection.query(`
        INSERT INTO equipos_mantenimiento (equipo_id, titulo, tipo, estado, fecha_programada)
        VALUES (?, 'Mantenimiento Preventivo Vencido', 'PREVENTIVO', 'PENDIENTE', ?)
      `, [equipoId, fechaVencida.toISOString().split('T')[0]]);

            console.log(`✓ Mantenimiento vencido creado para equipo: ${equipos[0].nombre}\n`);
        } else {
            console.log('⚠ No hay equipos en la BD. Saltando esta prueba.\n');
        }

        // 4. Mostrar resumen
        console.log('4. Resumen del sistema:');
        const [alertCount] = await connection.query('SELECT COUNT(*) as total FROM system_alerts WHERE is_read = 0');
        console.log(`✓ Alertas sin leer: ${alertCount[0].total}`);

        console.log('\n=== INSTRUCCIONES DE PRUEBA ===');
        console.log('1. Ve al Dashboard Admin (/admin/home)');
        console.log('2. Deberías ver el "Centro de Alertas" con las 3 alertas de prueba');
        console.log('3. Haz clic en el botón de configuración (⚙️) para ver tus preferencias');
        console.log('4. Activa/desactiva opciones y verifica que se guarden');
        console.log('5. Haz clic en "Actualizar" (🔄) para ejecutar el check de triggers');
        console.log('6. Marca alertas como leídas con el botón (✓)\n');

        console.log('=== ENDPOINTS DISPONIBLES ===');
        console.log('GET  /api/v1/notifications/alerts - Ver alertas');
        console.log('PUT  /api/v1/notifications/alerts/:id/read - Marcar como leída');
        console.log('GET  /api/v1/notifications/config - Ver configuración');
        console.log('PUT  /api/v1/notifications/config - Actualizar configuración');
        console.log('POST /api/v1/notifications/check-triggers - Ejecutar verificación manual\n');

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await connection.end();
    }
}

testNotificationSystem();
