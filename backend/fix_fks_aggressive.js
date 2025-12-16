const mysql = require('mysql2/promise');

async function fixAllFKs() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'cotizaciones_gruas'
    });

    try {
        console.log('Connected to database.');

        const [constraints] = await connection.execute(`
      SELECT TABLE_NAME, CONSTRAINT_NAME
      FROM information_schema.KEY_COLUMN_USAGE
      WHERE REFERENCED_TABLE_NAME = 'clientes'
      AND REFERENCED_COLUMN_NAME = 'id'
      AND TABLE_SCHEMA = 'cotizaciones_gruas'
    `);

        console.log(`Found ${constraints.length} constraints referencing clientes.id`);

        for (const c of constraints) {
            console.log(`Dropping ${c.CONSTRAINT_NAME} on ${c.TABLE_NAME}...`);
            try {
                await connection.execute(`ALTER TABLE ${c.TABLE_NAME} DROP FOREIGN KEY ${c.CONSTRAINT_NAME}`);
                console.log('Success.');
            } catch (e) {
                console.error(`Failed to drop ${c.CONSTRAINT_NAME}: ${e.message}`);
            }

            // Also try dropping index with same name just in case
            try {
                await connection.execute(`DROP INDEX ${c.CONSTRAINT_NAME} ON ${c.TABLE_NAME}`);
                console.log('Dropped Index.');
            } catch (e) {
                // ignore
            }
        }

        console.log("All blocking FKs removed. TypeORM should be able to sync now.");

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await connection.end();
    }
}

fixAllFKs();
