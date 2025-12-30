
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, '.env');
const env = fs.readFileSync(envPath, 'utf8')
    .split('\n')
    .reduce((acc, line) => {
        const [key, value] = line.split('=');
        if (key && value) acc[key.trim()] = value.trim();
        return acc;
    }, {});

async function run() {
    const connection = await mysql.createConnection({
        host: env.DB_HOST || 'localhost',
        user: env.DB_USER || 'root',
        password: env.DB_PASSWORD || '',
        database: env.DB_NAME || 'cotizaciones_gruas'
    });

    console.log('🛠️  Assigning unique RUTs...');

    const [users] = await connection.execute('SELECT id, email FROM usuarios');

    for (let i = 0; i < users.length; i++) {
        const user = users[i];
        // Generate a simple unique RUT for each user
        const base = 10000000 + user.id;
        const dv = user.id % 10;
        const rut = `${base.toLocaleString('es-CL')}-${dv}`;

        await connection.execute('UPDATE usuarios SET rut = ? WHERE id = ?', [rut, user.id]);
        console.log(`Assigned RUT ${rut} to ${user.email}`);
    }

    console.log('✅ Unique RUTs assigned.');
    await connection.end();
}

run().catch(console.error);
