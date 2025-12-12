const mysql = require('mysql2/promise');

async function checkClient() {
    try {
        const connection = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: '',
            database: 'cotizaciones_gruas'
        });

        const [rows] = await connection.execute('SELECT * FROM clientes');
        console.log('Clientes encontrados:', rows);

        await connection.end();
    } catch (error) {
        console.error('Error:', error);
    }
}

checkClient();
