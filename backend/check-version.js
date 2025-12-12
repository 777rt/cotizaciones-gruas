const mysql = require('mysql2/promise');

async function checkDatabase() {
    console.log('🔍 VERIFICANDO VERSIÓN DE TABLAS...');

    try {
        const connection = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: '',
            database: 'cotizaciones_gruas'
        });

        const [cols] = await connection.execute("SHOW COLUMNS FROM cotizaciones LIKE 'etiqueta_interna'");

        if (cols.length > 0) {
            console.log('✅ Columna etiqueta_interna ENCONTRADA (Tabla actualizada)');
        } else {
            console.error('❌ Columna etiqueta_interna NO ENCONTRADA (Tabla desactualizada)');
        }

        const [colsItems] = await connection.execute("SHOW COLUMNS FROM cotizacion_items LIKE 'precio_lista_cliente'");
        if (colsItems.length > 0) {
            console.log('✅ Columna precio_lista_cliente ENCONTRADA en items');
        } else {
            console.error('❌ Columna precio_lista_cliente NO ENCONTRADA en items');
        }

        await connection.end();
    } catch (error) {
        console.error('❌ Error:', error.message);
    }
}

checkDatabase();
