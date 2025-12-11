const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function setupAdmin() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'cotizaciones_gruas'
    });

    try {
        console.log('🔧 Configurando Administrador para Alertas\n');
        console.log('Selecciona una opción:\n');
        console.log('1️⃣  Actualizar email del admin existente (ID 1)');
        console.log('2️⃣  Crear nuevo usuario administrador\n');

        // Opción 1: Actualizar email del admin existente
        console.log('Ejecutando Opción 1: Actualizando email del admin existente...\n');

        await connection.query(`
      UPDATE usuarios 
      SET email = 'silvacruzrenato18@gmail.com' 
      WHERE id = 1
    `);

        console.log('✅ Email actualizado para admin ID 1');
        console.log('   Nuevo email: silvacruzrenato18@gmail.com\n');

        // Verificar
        const [admins] = await connection.query(`
      SELECT id, nombre, email, rol, estado 
      FROM usuarios 
      WHERE rol = 'administrador' AND estado = 'activo'
    `);

        console.log('📧 Administradores que recibirán alertas de login:');
        admins.forEach(admin => {
            console.log(`   ✓ ${admin.nombre} (${admin.email})`);
        });

        console.log('\n🎉 ¡Configuración completada!');
        console.log('\n📝 Próximos pasos:');
        console.log('1. Reinicia el backend (Ctrl+C y npm run start:dev)');
        console.log('2. Intenta un login fallido');
        console.log('3. Revisa tu email: silvacruzrenato18@gmail.com');
        console.log('4. Verifica los logs del backend para confirmar el envío\n');

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await connection.end();
    }
}

setupAdmin();
