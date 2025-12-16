const mysql = require('mysql2/promise');

async function findFKs() {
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

        console.log('Foreign Keys referencing clientes.id:');
        constraints.forEach(c => {
            console.log(`ALTER TABLE ${c.TABLE_NAME} DROP FOREIGN KEY ${c.CONSTRAINT_NAME};`);
        });

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await connection.end();
    }
}

findFKs();
