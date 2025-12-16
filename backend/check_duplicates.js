const mysql = require('mysql2/promise');

async function check() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'cotizaciones_gruas'
    });

    try {
        console.log('Connected to database.');

        // 2. Check for empty strings in candidates
        console.log('Checking User emails...');
        const [usersEmail] = await connection.execute("SELECT id, email FROM usuarios WHERE email = ''");
        console.log(`Found ${usersEmail.length} users with empty email.`);

        console.log('Checking User rut...');
        const [usersRut] = await connection.execute("SELECT id, rut FROM usuarios WHERE rut = ''");
        console.log(`Found ${usersRut.length} users with empty rut.`);

        console.log('Checking User username...');
        const [usersUser] = await connection.execute("SELECT id, nombre_usuario FROM usuarios WHERE nombre_usuario = ''");
        console.log(`Found ${usersUser.length} users with empty username.`);

        console.log('Checking Client rut...');
        const [clientsRut] = await connection.execute("SELECT id, rut FROM clientes WHERE rut = ''");
        console.log(`Found ${clientsRut.length} clients with empty rut.`);

        console.log('Checking OrdenTrabajo codigo...');
        try {
            const [ot] = await connection.execute("SELECT id, codigo FROM ordenes_trabajo WHERE codigo = ''");
            console.log(`Found ${ot.length} OTs with empty codigo.`);
        } catch (e) {
            console.log('ordenes_trabajo check failed:', e.message);
        }

        // Check Clients email if unique (it was not unique in entity, but maybe in DB?)
        // In Client.entity.ts email is not unique. 

        // Check if there are duplicate empty strings in a unique index
        // We can list all indexes to find a matching hash if it exists partially

        const [indexes] = await connection.execute("SELECT * FROM information_schema.STATISTICS WHERE INDEX_NAME LIKE '%446adfc%'");
        if (indexes.length > 0) {
            console.log('Found suspiciously named index:', indexes);
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await connection.end();
    }
}

check();
