const mysql = require('mysql2/promise');

async function check() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'cotizaciones_gruas'
    });

    try {
        console.log('Connected to database.');

        // Simpler query to avoid column errors if versions differ or schemas are weird
        const [rows] = await connection.execute(`
      SELECT TABLE_NAME, COLUMN_NAME, INDEX_NAME
      FROM information_schema.STATISTICS
      WHERE INDEX_NAME = 'IDX_1a7a36f3dffef210b4c0ba5c6c'
    `);

        if (rows.length > 0) {
            console.log('Found index:', rows);
        } else {
            console.log('Index not found via exact match.');

            // Try to list all unique indexes to see which one might be it (maybe the hash is slightly off or dynamic)
            // Or just list tables and check 'unique' constraints.
            // But since the error IS giving that ID, it MUST exist in the DB or is being created.

            // If it's being created, it might fail because of data. 
            // We need to guess the column.
            // Common unique columns: email, rut, username, sku, code.

            console.log('Checking for duplicates in likely tables...');

            const tables = ['clientes', 'usuarios', 'equipos', 'cotizaciones'];
            const columns = ['rut', 'email', 'nombre_usuario', 'codigo', 'sku', 'patente'];

            for (const t of tables) {
                for (const c of columns) {
                    try {
                        const [res] = await connection.execute(`SELECT count(*) as count, ${c} FROM ${t} WHERE ${c} = '' GROUP BY ${c}`);
                        if (res.length > 0 && res[0].count > 1) {
                            console.log(`POTENTIAL CULPRIT: Table '${t}' Column '${c}' has ${res[0].count} empty strings.`);
                        }
                    } catch (e) {
                        // ignore if column doesn't exist
                    }
                }
            }
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await connection.end();
    }
}

check();
