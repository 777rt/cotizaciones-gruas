const mysql = require('mysql2/promise');

async function diagnosticar() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'cotizaciones_gruas'
    });

    try {
        console.log('=== DIAGNÓSTICO COMPLETO ===\n');

        // 1. Encontrar qué tabla tiene FK_b46ad7a89d8d3f5d25abca2dcbd
        console.log('1. Buscando la FK problemática...');
        const [fkInfo] = await connection.execute(`
      SELECT 
        TABLE_NAME, 
        COLUMN_NAME,
        REFERENCED_TABLE_NAME,
        REFERENCED_COLUMN_NAME
      FROM information_schema.KEY_COLUMN_USAGE
      WHERE CONSTRAINT_NAME = 'FK_b46ad7a89d8d3f5d25abca2dcbd'
      AND TABLE_SCHEMA = 'cotizaciones_gruas'
    `);

        if (fkInfo.length === 0) {
            console.log('   ⚠ FK no encontrada en el esquema actual.');
            console.log('   Esto significa que TypeORM está intentando CREARLA.');

            // Buscar en todas las tablas cuál tiene usuario_id
            console.log('\n2. Buscando tablas con columna usuario_id...');
            const [tables] = await connection.execute(`
        SELECT TABLE_NAME, COLUMN_NAME, COLUMN_TYPE, IS_NULLABLE
        FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = 'cotizaciones_gruas'
        AND COLUMN_NAME = 'usuario_id'
      `);

            console.log(`   Encontradas ${tables.length} tablas con usuario_id:`);

            for (const table of tables) {
                console.log(`\n   Tabla: ${table.TABLE_NAME}`);
                console.log(`   - Tipo: ${table.COLUMN_TYPE}`);
                console.log(`   - Nullable: ${table.IS_NULLABLE}`);

                // Verificar datos huérfanos
                const [orphans] = await connection.execute(`
          SELECT COUNT(*) as count
          FROM ${table.TABLE_NAME}
          WHERE usuario_id IS NOT NULL
          AND usuario_id NOT IN (SELECT id FROM usuarios)
        `);

                if (orphans[0].count > 0) {
                    console.log(`   ❌ PROBLEMA: ${orphans[0].count} registros huérfanos`);

                    // Mostrar los IDs huérfanos
                    const [orphanIds] = await connection.execute(`
            SELECT DISTINCT usuario_id
            FROM ${table.TABLE_NAME}
            WHERE usuario_id IS NOT NULL
            AND usuario_id NOT IN (SELECT id FROM usuarios)
            LIMIT 10
          `);
                    console.log(`   IDs huérfanos: ${orphanIds.map(r => r.usuario_id).join(', ')}`);
                } else {
                    console.log(`   ✓ Sin datos huérfanos`);
                }
            }

        } else {
            console.log(`   Tabla: ${fkInfo[0].TABLE_NAME}`);
            console.log(`   Columna: ${fkInfo[0].COLUMN_NAME}`);
            console.log(`   Referencia: ${fkInfo[0].REFERENCED_TABLE_NAME}.${fkInfo[0].REFERENCED_COLUMN_NAME}`);
        }

        // 3. Verificar estructura de usuarios
        console.log('\n3. Verificando tabla usuarios...');
        const [usersCols] = await connection.execute(`
      SELECT COLUMN_NAME, COLUMN_TYPE, COLUMN_KEY, EXTRA
      FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = 'cotizaciones_gruas'
      AND TABLE_NAME = 'usuarios'
      AND COLUMN_NAME = 'id'
    `);
        console.log('   Columna ID:', usersCols[0]);

        const [usersCount] = await connection.execute('SELECT COUNT(*) as count FROM usuarios');
        console.log(`   Total usuarios: ${usersCount[0].count}`);

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await connection.end();
    }
}

diagnosticar();
