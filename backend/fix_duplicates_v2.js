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

        // We identified 'ordenes_trabajo' might be the issue based on previous experience, 
        // BUT the output said: POTENTIAL CULPRIT: Table 'usuarios' Column 'nombre_usuario' has 9 empty strings.
        // So we must fix that.

        // Get users with empty username
        const [users] = await connection.execute("SELECT id FROM usuarios WHERE nombre_usuario = ''");
        console.log(`Found ${users.length} users with empty nombre_usuario.`);

        for (const user of users) {
            const newName = `user_renamed_${user.id}`;
            console.log(`Updating user ${user.id} username to ${newName}`);
            await connection.execute('UPDATE usuarios SET nombre_usuario = ? WHERE id = ?', [newName, user.id]);
        }

        // Just to be safe, check if there are other unique constraints failing.
        // Client RUT is another common one.
        const [clients] = await connection.execute("SELECT id FROM clientes WHERE rut = ''");
        if (clients.length > 1) {
            console.log(`Found ${clients.length} clients with empty rut. Fixing...`);
            for (const c of clients) {
                const newRut = `NO-RUT-${c.id}`;
                await connection.execute('UPDATE clientes SET rut = ? WHERE id = ?', [newRut, c.id]);
            }
        }

        console.log('Done.');

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await connection.end();
    }
}

fix();
