const mysql = require('mysql2/promise');

async function fix() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'cotizaciones_gruas'
    });

    try {
        console.log('Connected to database.');

        // Get users with empty emails
        const [users] = await connection.execute("SELECT id FROM usuarios WHERE email = ''");
        console.log(`Found ${users.length} users with empty email.`);

        for (const user of users) {
            const newEmail = `missing-email-${user.id}@tempid.com`;
            console.log(`Updating user ${user.id} to ${newEmail}`);
            await connection.execute('UPDATE usuarios SET email = ? WHERE id = ?', [newEmail, user.id]);
        }

        // Check for empty Ruts too just in case
        const [usersRut] = await connection.execute("SELECT id FROM usuarios WHERE rut = ''");
        console.log(`Found ${usersRut.length} users with empty rut.`);
        for (const user of usersRut) {
            const newRut = `NO-RUT-${user.id}`;
            console.log(`Updating user ${user.id} to ${newRut}`);
            await connection.execute('UPDATE usuarios SET rut = ? WHERE id = ?', [newRut, user.id]);
        }

        // Check for empty usernames
        const [usersName] = await connection.execute("SELECT id FROM usuarios WHERE nombre_usuario = ''");
        console.log(`Found ${usersName.length} users with empty username.`);
        for (const user of usersName) {
            const newName = `user-${user.id}`;
            console.log(`Updating user ${user.id} to ${newName}`);
            await connection.execute('UPDATE usuarios SET nombre_usuario = ? WHERE id = ?', [newName, user.id]);
        }

        console.log('Done.');

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await connection.end();
    }
}

fix();
