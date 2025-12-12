const mysql = require('mysql2/promise');

async function checkDatabase() {
    console.log('🔍 REVISIÓN EXHAUSTIVA DE BD...');

    try {
        const connection = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: '',
            database: 'cotizaciones_gruas'
        });

        // 1. Verificar Tablas Críticas
        const tablasRequeridas = [
            'cotizaciones',
            'cotizacion_items',
            'cotizacion_comentarios',
            'cotizacion_historial',
            'cotizacion_versiones',
            'cotizacion_documentos',
            'proyectos',
            'proyecto_historial'
        ];

        console.log('\n📋 VERIFICANDO TABLAS:');
        for (const tabla of tablasRequeridas) {
            const [rows] = await connection.execute(`SHOW TABLES LIKE '${tabla}'`);
            if (rows.length > 0) {
                console.log(`✅ [OK] ${tabla}`);
            } else {
                console.error(`❌ [FALTA] ${tabla}`);
            }
        }

        // 2. Verificar Columnas de Cotizaciones
        console.log('\n📊 COLUMNAS DE COTIZACIONES:');
        const [cols] = await connection.execute("SHOW COLUMNS FROM cotizaciones");
        const colNombres = cols.map(c => c.Field);
        console.log(JSON.stringify(colNombres));

        // 3. Verificar si existe creado_por_id
        if (colNombres.includes('creado_por_id')) {
            console.log('✅ Column creado_por_id existe');
        } else {
            console.error('❌ COLUMN creado_por_id FALSO POSITIVO');
        }

        await connection.end();
    } catch (error) {
        console.error('❌ Error:', error.message);
    }
}

checkDatabase();
