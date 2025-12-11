/**
 * Script para verificar usuarios en la base de datos
 */

const mysql = require('mysql2/promise');
require('dotenv').config({ path: './backend/.env' });

async function checkUsers() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'cotizaciones_gruas',
        });

        console.log('✅ Conexión exitosa\n');

        // Listar usuarios
        const [users] = await connection.query(`
            SELECT 
                id,
                nombre,
                apellido,
                email,
                nombre_usuario,
                rol,
                estado,
                ultimo_login
            FROM usuarios 
            ORDER BY id
        `);

        console.log(`📋 Total de usuarios: ${users.length}\n`);

        users.forEach(user => {
            console.log(`ID: ${user.id}`);
            console.log(`Nombre: ${user.nombre} ${user.apellido}`);
            console.log(`Email: ${user.email}`);
            console.log(`Usuario: ${user.nombre_usuario}`);
            console.log(`Rol: ${user.rol}`);
            console.log(`Estado: ${user.estado}`);
            console.log(`Último login: ${user.ultimo_login || 'Nunca'}`);
            console.log('---\n');
        });

        await connection.end();

    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
}

checkUsers();
