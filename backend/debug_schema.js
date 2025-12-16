const mysql = require('mysql2/promise');

async function debugSchemaRetry() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'cotizaciones_gruas'
    });

    try {
        console.log('Connected to database.');

        // 1. Inspect 'clientes' table id column
        console.log('--- Client ID ---');
        const [clientsCols] = await connection.execute(`
      SELECT COLUMN_NAME, COLUMN_TYPE
      FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = 'cotizaciones_gruas' AND TABLE_NAME = 'clientes' AND COLUMN_NAME = 'id'
    `);
        console.log(clientsCols);

        // 2. Inspect FK
        console.log('--- Constraints ---');
        const [constraints] = await connection.execute(`
      SELECT CONSTRAINT_NAME, TABLE_NAME, COLUMN_NAME, REFERENCED_TABLE_NAME, REFERENCED_COLUMN_NAME
      FROM information_schema.KEY_COLUMN_USAGE
      WHERE CONSTRAINT_NAME = 'fk_lista_cliente'
      AND TABLE_SCHEMA = 'cotizaciones_gruas'
    `);
        console.log(constraints);

        // 3. Inspect the column in the child table
        if (constraints.length > 0) {
            const colName = constraints[0].COLUMN_NAME;
            const tableName = constraints[0].TABLE_NAME;
            console.log(`--- Child Column (${tableName}.${colName}) ---`);
            const [fkCols] = await connection.execute(`
          SELECT COLUMN_NAME, COLUMN_TYPE
          FROM information_schema.COLUMNS
          WHERE TABLE_SCHEMA = 'cotizaciones_gruas' AND TABLE_NAME = ? AND COLUMN_NAME = ?
        `, [tableName, colName]);
            console.log(fkCols);
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await connection.end();
    }
}

debugSchemaRetry();
