const mysql = require('mysql2/promise');

async function checkUserEmail() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'cotizaciones_gruas'
    });

    try {
        const [users] = await connection.query('SELECT id, nombre, email, nombre_usuario FROM usuarios WHERE id = 3');
        console.log('Usuario actual:', users[0]);
        console.log('\n📧 Los emails de alertas se enviarán a:', users[0].email);

        // Verificar configuración de alertas
        const [configs] = await connection.query('SELECT * FROM alert_configs WHERE user_id = 3');
        console.log('\n⚙️  Configuraciones actuales:', configs.length > 0 ? configs : 'Ninguna configurada aún');

    } catch (error) {
        console.error('Error:', error.message);
    } finally {
        await connection.end();
    }
}

checkUserEmail();
