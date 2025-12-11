const mysql = require('mysql2/promise');

async function checkSchema() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'cotizaciones_gruas'
    });

    const [users] = await connection.query('DESCRIBE usuarios');
    console.log('Usuarios Schema:', users);

    const [configs] = await connection.query('DESCRIBE alert_configs');
    console.log('AlertConfigs Schema:', configs);

    await connection.end();
}

checkSchema();
