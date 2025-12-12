const mysql = require('mysql2/promise');

async function checkDatabase() {
    console.log('🔍 Iniciando diagnóstico de base de datos...');

    try {
        const connection = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: '',
            database: 'cotizaciones_gruas'
        });

        console.log('✅ Conexión exitosa a MySQL');

        // Verificar tablas
        const [rows] = await connection.execute("SHOW TABLES LIKE 'cotizaciones'");
        if (rows.length > 0) {
            console.log('✅ Tabla cotizaciones ENCONTRADA');

            // Verificar columnas
            const [cols] = await connection.execute("DESCRIBE cotizaciones");
            console.log('📊 Columnas en cotizaciones:', cols.map(c => c.Field).join(', '));

        } else {
            console.error('❌ Tabla cotizaciones NO ENCONTRADA');
        }

        const [rowsItems] = await connection.execute("SHOW TABLES LIKE 'cotizacion_items'");
        if (rowsItems.length > 0) {
            console.log('✅ Tabla cotizacion_items ENCONTRADA');
        } else {
            console.error('❌ Tabla cotizacion_items NO ENCONTRADA');
        }

        await connection.end();
    } catch (error) {
        console.error('❌ Error de conexión:', error.message);
    }
}

checkDatabase();
