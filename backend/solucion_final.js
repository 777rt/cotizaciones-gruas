const mysql = require('mysql2/promise');

async function solucionFinal() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'cotizaciones_gruas'
    });

    try {
        console.log('=== SOLUCIÓN DEFINITIVA ===\n');

        // Buscar TODAS las tablas con usuario_id
        const [tables] = await connection.execute(`
      SELECT TABLE_NAME
      FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = 'cotizaciones_gruas'
      AND COLUMN_NAME = 'usuario_id'
    `);

        console.log(`Encontradas ${tables.length} tablas con usuario_id\n`);

        let totalFixed = 0;

        for (const table of tables) {
            const tableName = table.TABLE_NAME;

            // Contar huérfanos
            const [orphans] = await connection.execute(`
        SELECT COUNT(*) as count
        FROM ${tableName}
        WHERE usuario_id IS NOT NULL
        AND usuario_id NOT IN (SELECT id FROM usuarios)
      `);

            if (orphans[0].count > 0) {
                console.log(`❌ ${tableName}: ${orphans[0].count} huérfanos`);

                // SOLUCIÓN: Poner NULL en los huérfanos
                try {
                    await connection.execute(`
            UPDATE ${tableName}
            SET usuario_id = NULL
            WHERE usuario_id IS NOT NULL
            AND usuario_id NOT IN (SELECT id FROM usuarios)
          `);
                    console.log(`   ✓ Limpiados ${orphans[0].count} registros\n`);
                    totalFixed += orphans[0].count;
                } catch (e) {
                    console.log(`   ⚠ Error al limpiar: ${e.message}\n`);
                }
            } else {
                console.log(`✓ ${tableName}: OK`);
            }
        }

        console.log(`\n=== RESUMEN ===`);
        console.log(`Total registros limpiados: ${totalFixed}`);
        console.log(`\n✅ Ahora ejecuta: npm start`);

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await connection.end();
    }
}

solucionFinal();
