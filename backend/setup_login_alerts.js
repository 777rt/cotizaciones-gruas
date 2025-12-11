const mysql = require('mysql2/promise');

async function setupLoginAlerts() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'cotizaciones_gruas'
    });

    try {
        console.log('🔧 Configuración de Alertas de Login para Administradores\n');

        // 1. Listar todos los administradores
        const [admins] = await connection.query(`
      SELECT id, nombre, email, nombre_usuario, estado 
      FROM usuarios 
      WHERE rol = 'administrador'
      ORDER BY id
    `);

        console.log('👥 Administradores en el sistema:');
        admins.forEach(admin => {
            const statusIcon = admin.estado === 'activo' ? '✅' : '❌';
            console.log(`${statusIcon} ID ${admin.id}: ${admin.nombre} (${admin.email || 'SIN EMAIL'})`);
        });
        console.log('');

        // 2. Verificar configuraciones existentes
        const [configs] = await connection.query(`
      SELECT ac.*, u.nombre, u.email 
      FROM alert_configs ac
      JOIN usuarios u ON ac.user_id = u.id
      WHERE ac.trigger_source = 'login' AND u.rol = 'administrador'
    `);

        if (configs.length > 0) {
            console.log('⚙️  Configuraciones actuales para LOGIN:');
            configs.forEach(cfg => {
                const emailIcon = cfg.email_enabled ? '✅' : '❌';
                console.log(`${emailIcon} ${cfg.nombre} (${cfg.email})`);
                console.log(`   Email: ${cfg.email_enabled ? 'Activado' : 'Desactivado'}`);
                console.log(`   Frecuencia: ${cfg.frequency}`);
            });
        } else {
            console.log('⚠️  No hay configuraciones para LOGIN aún');
        }
        console.log('');

        // 3. Crear configuraciones por defecto para admins sin config
        console.log('🔨 Creando configuraciones por defecto...\n');

        for (const admin of admins) {
            if (admin.estado !== 'activo') continue;

            // Verificar si ya tiene config
            const [existing] = await connection.query(`
        SELECT id FROM alert_configs 
        WHERE user_id = ? AND trigger_source = 'login'
      `, [admin.id]);

            if (existing.length === 0) {
                await connection.query(`
          INSERT INTO alert_configs (user_id, trigger_source, email_enabled, sms_enabled, in_app_enabled, frequency)
          VALUES (?, 'login', 1, 0, 1, 'immediate')
        `, [admin.id]);
                console.log(`✅ Configuración creada para: ${admin.nombre} (${admin.email})`);
            } else {
                console.log(`ℹ️  ${admin.nombre} ya tiene configuración`);
            }
        }

        console.log('\n📊 Resumen Final:');
        const [finalConfigs] = await connection.query(`
      SELECT u.nombre, u.email, ac.email_enabled, ac.frequency
      FROM alert_configs ac
      JOIN usuarios u ON ac.user_id = u.id
      WHERE ac.trigger_source = 'login' 
        AND u.rol = 'administrador' 
        AND u.estado = 'activo'
        AND ac.email_enabled = 1
        AND ac.frequency = 'immediate'
    `);

        console.log(`\n📧 Administradores que recibirán emails de alertas de login:`);
        if (finalConfigs.length === 0) {
            console.log('   ⚠️  Ninguno (todos tienen email desactivado)');
        } else {
            finalConfigs.forEach(cfg => {
                console.log(`   ✓ ${cfg.nombre} → ${cfg.email}`);
            });
        }

        console.log('\n✨ ¡Configuración completada!');
        console.log('\n📝 Próximos pasos:');
        console.log('1. Reinicia el backend');
        console.log('2. Ve a /notifications/config para ajustar preferencias');
        console.log('3. Intenta un login fallido para probar');
        console.log('4. Los admins con email activado recibirán la alerta\n');

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await connection.end();
    }
}

setupLoginAlerts();
