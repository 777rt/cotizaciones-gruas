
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

        const [rows] = await connection.execute("SHOW COLUMNS FROM immutable_audit_logs");
        console.log('Columns in immutable_audit_logs table:');
        rows.forEach(row => console.log(row.Field));

    } catch (error) {
        console.error('Error:', error.message);
    } finally {
        if (connection) await connection.end();
    }
}

checkColumns();
