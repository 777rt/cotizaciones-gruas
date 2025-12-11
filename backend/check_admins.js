const mysql = require('mysql2/promise');

async function checkAdmins() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'cotizaciones_gruas'
    });

    try {
        console.log('👥 Usuarios Administradores en el Sistema:\n');

        const [admins] = await connection.query(`
      SELECT id, nombre, email, nombre_usuario, estado, rol 
      FROM usuarios 
      WHERE rol = 'administrador'
      ORDER BY id
    `);

        if (admins.length === 0) {
            console.log('❌ No hay administradores en el sistema');
        } else {
            admins.forEach(admin => {
                const statusIcon = admin.estado === 'activo' ? '✅' : '❌';
                const emailIcon = admin.email ? '📧' : '⚠️';
                console.log(`${statusIcon} ID ${admin.id}: ${admin.nombre}`);
                console.log(`   Usuario: ${admin.nombre_usuario}`);
                console.log(`   ${emailIcon} Email: ${admin.email || 'SIN EMAIL'}`);
                console.log(`   Estado: ${admin.estado}`);
                console.log('');
            });

            const activeWithEmail = admins.filter(a => a.estado === 'activo' && a.email);
            console.log(`📊 Resumen:`);
            console.log(`   Total administradores: ${admins.length}`);
            console.log(`   Activos con email: ${activeWithEmail.length}`);
            console.log(`\n📧 Emails que recibirán alertas de login:`);
            activeWithEmail.forEach(a => console.log(`   - ${a.email}`));
        }

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await connection.end();
    }
}

checkAdmins();
