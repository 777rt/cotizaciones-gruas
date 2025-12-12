const mysql = require('mysql2/promise');

async function resetTables() {
    console.log('Connecting to database...');
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'cotizaciones_gruas'
    });

    try {
        console.log('Disabling foreign key checks...');
        await connection.query('SET FOREIGN_KEY_CHECKS = 0');

        const tables = [
            'cotizacion_versiones',
            'cotizacion_documentos',
            'cotizacion_comentarios',
            'cotizacion_historial',
            'cotizacion_items',
            'cotizaciones'
        ];

        for (const table of tables) {
            console.log(`Dropping table ${table}...`);
            await connection.query(`DROP TABLE IF EXISTS ${table}`);
        }

        console.log('Enabling foreign key checks...');
        await connection.query('SET FOREIGN_KEY_CHECKS = 1');

        console.log('Successfully dropped all cotizaciones tables.');
    } catch (error) {
        console.error('Error resetting tables:', error);
    } finally {
        await connection.end();
    }
}

resetTables();
