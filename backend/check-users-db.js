
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, '.env');
const envLines = fs.readFileSync(envPath, 'utf8').split('\n');
const env = {};
envLines.forEach(line => {
    const [key, value] = line.split('=');
    if (key && value) env[key.trim()] = value.trim();
});

async function check() {
    const connection = await mysql.createConnection({
        host: env.DB_HOST || 'localhost',
        user: env.DB_USER || 'root',
        password: env.DB_PASSWORD || '',
        database: env.DB_NAME || 'cotizaciones_gruas'
    });

    const [rows] = await connection.execute('SELECT id, email, rut FROM usuarios LIMIT 5');
    console.log(JSON.stringify(rows, null, 2));

    await connection.end();
}

check().catch(console.error);
