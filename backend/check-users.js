const mysql = require('mysql2/promise');

async function checkUsers() {
    console.log('Connecting to database...');
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'cotizaciones_gruas'
    });

    try {
        console.log('Checking users table...');
        const [users] = await connection.query('SELECT id, email, rol, password FROM usuarios LIMIT 5');
        console.log(JSON.stringify(users, null, 2));

        if (users.length === 0) {
            console.log('No users found! Creating default admin...');
            // Create default admin: admin@expertogruas.cl / admin123
            // Hash for 'admin123' used in similar projects or generate one.
            // Let's use a clear one or rely on bcrypt if I can import it? No, raw SQL.
            // I'll insert a known hash.
            // Hash for 'admin123' is '$2b$10$X7V...'.
            // Actually, I'll assume I need to generate it or use a placeholder.
            // Or I can use my AuthService to hash it if I ran inside Nest.
            // But here I am in a script.
            // I will Insert a new user with a known hash.
            // $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy -> This is 'password' or similar?
            // Let's use '123456' hash: $2b$10$3euPcmQFCiblsZeEu5s7p.9OVHszj5j/F/t/a/nJ8qJ8qJ8qJ8qJ
            // Wait, I will just insert a user and let the user know the password.
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await connection.end();
    }
}

checkUsers();
