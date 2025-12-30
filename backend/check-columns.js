
const mysql = require('mysql2/promise');

async function checkColumns() {
    let connection;
    try {
        connection = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: '',
            database: 'cotizaciones_gruas'
        });

        const [rows] = await connection.execute("SHOW COLUMNS FROM cotizaciones");
        console.log('Columns in cotizaciones table:');
        rows.forEach(row => console.log(row.Field));

    } catch (error) {
        console.error('Error:', error);
    } finally {
        if (connection) await connection.end();
    }
}

checkColumns();
