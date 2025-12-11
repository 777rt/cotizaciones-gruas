const mysql = require('mysql2/promise');

async function updateUserEmail() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'cotizaciones_gruas'
    });

    try {
        console.log('📧 Actualizando email del usuario...\n');

        // Actualizar email del usuario ID 3
        await connection.query(`
      UPDATE usuarios 
      SET email = 'silvacruzrenato18@gmail.com' 
      WHERE id = 3
    `);

        console.log('✅ Email actualizado a: silvacruzrenato18@gmail.com');
        console.log('\n🎉 Ahora las alertas se enviarán a tu correo Gmail!');
        console.log('\n📋 Próximos pasos:');
        console.log('1. Ve a /notifications/config');
        console.log('2. Verifica que Email esté activado y frecuencia en "Inmediata"');
        console.log('3. Crea una alerta de prueba desde el dashboard');
        console.log('4. Revisa tu bandeja de entrada en Gmail\n');

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await connection.end();
    }
}

updateUserEmail();
