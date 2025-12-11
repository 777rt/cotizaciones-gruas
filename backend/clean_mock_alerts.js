const mysql = require('mysql2/promise');

async function cleanMockAlerts() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'cotizaciones_gruas'
    });

    try {
        console.log('🧹 Limpiando alertas de prueba...\n');

        // Eliminar todas las alertas actuales
        const [result] = await connection.query('DELETE FROM system_alerts');
        console.log(`✅ ${result.affectedRows} alertas eliminadas`);

        // Eliminar mantenimientos de prueba
        const [maint] = await connection.query('DELETE FROM equipos_mantenimiento WHERE titulo LIKE "%Prueba%" OR titulo LIKE "%Vencid%"');
        console.log(`✅ ${maint.affectedRows} mantenimientos de prueba eliminados\n`);

        console.log('✨ Base de datos limpia y lista para alertas reales');

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await connection.end();
    }
}

cleanMockAlerts();
