const mysql = require('mysql2/promise');

async function generateTestAlerts() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'cotizaciones_gruas'
    });

    try {
        console.log('🚀 Generador de Alertas Automáticas\n');

        // 1. Crear mantenimiento vencido (genera alerta WARNING)
        console.log('1️⃣  Creando mantenimiento vencido...');
        const [equipos] = await connection.query('SELECT id, nombre FROM equipos LIMIT 1');

        if (equipos.length > 0) {
            const fechaVencida = new Date();
            fechaVencida.setDate(fechaVencida.getDate() - 7); // 7 días atrás

            await connection.query(`
        INSERT INTO equipos_mantenimiento (equipo_id, titulo, descripcion, tipo, estado, fecha_programada)
        VALUES (?, 'Inspección Anual Vencida', 'Requiere inspección técnica urgente', 'INSPECCION', 'PENDIENTE', ?)
      `, [equipos[0].id, fechaVencida.toISOString().split('T')[0]]);

            console.log(`   ✓ Mantenimiento vencido creado para: ${equipos[0].nombre}`);
            console.log(`   ⏰ Ejecuta el trigger para generar la alerta automática\n`);
        }

        // 2. Crear alerta crítica manual
        console.log('2️⃣  Creando alerta CRÍTICA...');
        await connection.query(`
      INSERT INTO system_alerts (type, title, message, trigger_source, is_read)
      VALUES ('critical', '🚨 Falla en Sistema de Seguridad', 'Se detectó un intento de acceso no autorizado al sistema', 'security', 0)
    `);
        console.log('   ✓ Alerta crítica creada\n');

        // 3. Crear alerta de advertencia
        console.log('3️⃣  Creando alerta de ADVERTENCIA...');
        await connection.query(`
      INSERT INTO system_alerts (type, title, message, trigger_source, is_read)
      VALUES ('warning', '⚠️ Licencia Próxima a Vencer', 'La licencia del equipo GR-001 vence en 15 días', 'license', 0)
    `);
        console.log('   ✓ Alerta de advertencia creada\n');

        // 4. Crear alerta informativa
        console.log('4️⃣  Creando alerta INFORMATIVA...');
        await connection.query(`
      INSERT INTO system_alerts (type, title, message, trigger_source, is_read)
      VALUES ('info', 'ℹ️ Actualización del Sistema', 'Nueva versión disponible con mejoras de rendimiento', 'system', 0)
    `);
        console.log('   ✓ Alerta informativa creada\n');

        // 5. Mostrar resumen
        const [total] = await connection.query('SELECT COUNT(*) as count FROM system_alerts WHERE is_read = 0');
        console.log('📊 RESUMEN:');
        console.log(`   Total de alertas sin leer: ${total[0].count}`);

        console.log('\n✅ ALERTAS GENERADAS EXITOSAMENTE');
        console.log('\n📝 PRÓXIMOS PASOS:');
        console.log('1. Ve al Dashboard Admin (/admin/home)');
        console.log('2. Verifica que aparezcan las 3 nuevas alertas en el Centro de Alertas');
        console.log('3. Para generar la alerta de mantenimiento vencido, ejecuta:');
        console.log('   curl -X POST http://localhost:3000/api/v1/notifications/check-triggers \\');
        console.log('        -H "Authorization: Bearer TU_TOKEN"');
        console.log('\n4. Para probar el envío de emails:');
        console.log('   - Configura EMAIL_USER y EMAIL_PASSWORD en .env');
        console.log('   - Ve a /notifications/config');
        console.log('   - Activa "Notificaciones por Email"');
        console.log('   - Cambia frecuencia a "Inmediata"');
        console.log('   - Crea una nueva alerta y recibirás un email\n');

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await connection.end();
    }
}

generateTestAlerts();
