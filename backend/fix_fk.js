const mysql = require('mysql2/promise');

async function fixFK() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'cotizaciones_gruas'
    });

    try {
        console.log('Connected to database.');

        // Drop the problematic foreign key
        // TypeORM will presumably recreate it or we can manually recreate if needed.
        // If TypeORM is trying to change the column type, it needs the FK gone first.

        console.log("Dropping constraint 'fk_lista_cliente' on 'clientes_listas_precios'...");

        try {
            await connection.execute('ALTER TABLE clientes_listas_precios DROP FOREIGN KEY fk_lista_cliente');
            console.log("Dropped Foreign Key.");
        } catch (e) {
            console.log("Could not drop foreign key (maybe it doesn't exist?):", e.message);
        }

        // Also drop the index usually created for it if it blocks things, though usually FK is enough.
        // Sometimes the index has the same name.

        try {
            await connection.execute('DROP INDEX fk_lista_cliente ON clientes_listas_precios');
            console.log("Dropped Index if it existed.");
        } catch (e) {
            // Ignore, index might be named differently or not exist
        }

        console.log('Done. Restart the backend to let TypeORM handle migration.');

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await connection.end();
    }
}

fixFK();
