const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function fixAdmin() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'cotizaciones_gruas'
    });

    try {
        const email = 'admin@expertogruas.cl';
        const password = 'admin123';
        const hash = await bcrypt.hash(password, 10);

        console.log(`Updating admin (ID 1) with Email: ${email}`);
        console.log(`New Hash: ${hash}`);

        const [result] = await connection.execute(
            'UPDATE usuarios SET email = ?, password = ? WHERE id = 1',
            [email, hash]
        );

        console.log('Update result:', result);
        console.log('DONE. Try logging in with:');
        console.log(`User: ${email}`);
        console.log(`Pass: ${password}`);

    } catch (e) {
        console.error(e);
    } finally {
        await connection.end();
    }
}
fixAdmin();
