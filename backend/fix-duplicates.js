const mysql = require('mysql2/promise');

async function fixDuplicates() {
    console.log('🧹 Limpiando tablas duplicadas...');

    try {
        const connection = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: '',
            database: 'cotizaciones_gruas'
        });

        // Desactivar checks de FK temporalmente
        await connection.query('SET FOREIGN_KEY_CHECKS = 0');

        // Tablas sospechosas
        const tablas = [
            'proyectos',
            'proyecto_historial',
            'plantillas_documentos'
        ];

        for (const tabla of tablas) {
            console.log(`🗑️ Eliminando tabla: ${tabla}`);
            try {
                await connection.query(`DROP TABLE IF EXISTS ${tabla}`);
                console.log(`✅ ${tabla} eliminada correctamente`);
            } catch (e) {
                console.error(`⚠️ Error al eliminar ${tabla}: ${e.message}`);
            }
        }

        // Reactivar checks
        await connection.query('SET FOREIGN_KEY_CHECKS = 1');
        console.log('✅ Limpieza completada. Ahora ejecuta los scripts SQL para recrearlas.');

        await connection.end();
    } catch (error) {
        console.error('❌ Error general:', error.message);
    }
}

fixDuplicates();
