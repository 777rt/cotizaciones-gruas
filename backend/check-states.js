
const mysql = require('mysql2/promise');

async function checkStates() {
    let connection;
    try {
        connection = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: '',
            database: 'cotizaciones_gruas'
        });

        const [rows] = await connection.execute("SELECT DISTINCT estado FROM cotizaciones");
        console.log('Distinct states in cotizaciones:');
        console.log(rows);

        const [rows2] = await connection.execute("SELECT DISTINCT estado FROM equipos");
        console.log('Distinct states in equipos:');
        console.log(rows2);

    } catch (error) {
        console.error('Error:', error);
    } finally {
        if (connection) await connection.end();
    }
}

checkStates();
