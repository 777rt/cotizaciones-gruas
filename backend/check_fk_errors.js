const mysql = require('mysql2/promise');

async function checkForeignKeys() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'cotizaciones_gruas'
    });

    try {
        console.log('🔍 Checking for foreign key constraint violations...\n');

        // Get all foreign keys
        const [fks] = await connection.query(`
      SELECT 
        TABLE_NAME,
        COLUMN_NAME,
        CONSTRAINT_NAME,
        REFERENCED_TABLE_NAME,
        REFERENCED_COLUMN_NAME
      FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
      WHERE TABLE_SCHEMA = 'cotizaciones_gruas'
        AND REFERENCED_TABLE_NAME IS NOT NULL
      ORDER BY TABLE_NAME, COLUMN_NAME
    `);

        console.log(`Found ${fks.length} foreign key constraints\n`);

        // Check each foreign key for orphaned records
        for (const fk of fks) {
            const [orphans] = await connection.query(`
        SELECT COUNT(*) as count
        FROM ${fk.TABLE_NAME} t
        WHERE t.${fk.COLUMN_NAME} IS NOT NULL
          AND NOT EXISTS (
            SELECT 1 FROM ${fk.REFERENCED_TABLE_NAME} r
            WHERE r.${fk.REFERENCED_COLUMN_NAME} = t.${fk.COLUMN_NAME}
          )
      `);

            if (orphans[0].count > 0) {
                console.log(`❌ ORPHANED RECORDS FOUND:`);
                console.log(`   Table: ${fk.TABLE_NAME}`);
                console.log(`   Column: ${fk.COLUMN_NAME}`);
                console.log(`   References: ${fk.REFERENCED_TABLE_NAME}.${fk.REFERENCED_COLUMN_NAME}`);
                console.log(`   Orphaned count: ${orphans[0].count}`);
                console.log(`   Constraint: ${fk.CONSTRAINT_NAME}\n`);

                // Show some examples
                const [examples] = await connection.query(`
          SELECT t.${fk.COLUMN_NAME} as orphaned_value
          FROM ${fk.TABLE_NAME} t
          WHERE t.${fk.COLUMN_NAME} IS NOT NULL
            AND NOT EXISTS (
              SELECT 1 FROM ${fk.REFERENCED_TABLE_NAME} r
              WHERE r.${fk.REFERENCED_COLUMN_NAME} = t.${fk.COLUMN_NAME}
            )
          LIMIT 5
        `);
                console.log('   Examples:', examples.map(e => e.orphaned_value).join(', '));
                console.log('');
            }
        }

        console.log('✅ Check complete!');

    } catch (error) {
        console.error('Error:', error.message);
    } finally {
        await connection.end();
    }
}

checkForeignKeys();
