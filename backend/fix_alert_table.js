const mysql = require('mysql2/promise');

async function fixTable() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'cotizaciones_gruas',
        multipleStatements: true
    });

    try {
        console.log('Dropping bad table...');
        await connection.query('DROP TABLE IF EXISTS alert_configs');

        console.log('Recreating table with matching ID type...');
        // Explicitly matching int(11) as seen in usuarios
        await connection.query(`
      CREATE TABLE alert_configs (
        id INT(11) AUTO_INCREMENT PRIMARY KEY,
        user_id INT(11) NOT NULL, 
        trigger_source VARCHAR(50) NOT NULL,
        email_enabled TINYINT(1) DEFAULT 1,
        sms_enabled TINYINT(1) DEFAULT 0,
        in_app_enabled TINYINT(1) DEFAULT 1,
        frequency VARCHAR(50) DEFAULT 'daily',
        CONSTRAINT FK_alert_config_user FOREIGN KEY (user_id) REFERENCES usuarios(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

        console.log('Table recreated successfully.');

    } catch (error) {
        console.error('Error fixing table:', error);
    } finally {
        await connection.end();
    }
}

fixTable();
