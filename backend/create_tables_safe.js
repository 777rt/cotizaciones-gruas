const mysql = require('mysql2/promise');

async function run() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'cotizaciones_gruas',
        multipleStatements: true
    });

    try {
        // Check if system_alerts exists
        try {
            await connection.query('SELECT 1 FROM system_alerts LIMIT 1');
            console.log('system_alerts exists');
        } catch (e) {
            console.log('Creating system_alerts...');
            await connection.query(`
        CREATE TABLE system_alerts (
          id INT AUTO_INCREMENT PRIMARY KEY,
          type ENUM('critical', 'warning', 'info') DEFAULT 'info',
          title VARCHAR(255) NOT NULL,
          message TEXT NOT NULL,
          is_read BOOLEAN DEFAULT FALSE,
          trigger_source ENUM('license', 'security', 'system', 'transaction', 'login') DEFAULT 'system',
          created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6)
        )
      `);
        }

        // Check if alert_configs exists
        try {
            await connection.query('SELECT 1 FROM alert_configs LIMIT 1');
            console.log('alert_configs exists');
        } catch (e) {
            console.log('Creating alert_configs...');
            await connection.query(`
        CREATE TABLE alert_configs (
          id INT AUTO_INCREMENT PRIMARY KEY,
          user_id INT NOT NULL,
          trigger_source ENUM('license', 'security', 'system', 'transaction', 'login') NOT NULL,
          email_enabled BOOLEAN DEFAULT TRUE,
          sms_enabled BOOLEAN DEFAULT FALSE,
          in_app_enabled BOOLEAN DEFAULT TRUE,
          frequency VARCHAR(50) DEFAULT 'daily',
          CONSTRAINT FK_config_user_new FOREIGN KEY (user_id) REFERENCES usuarios(id) ON DELETE CASCADE
        )
      `);
        }

        // Check if equipos_mantenimiento exists
        try {
            await connection.query('SELECT 1 FROM equipos_mantenimiento LIMIT 1');
            console.log('equipos_mantenimiento exists');
        } catch (e) {
            console.log('Creating equipos_mantenimiento...');
            await connection.query(`
        CREATE TABLE equipos_mantenimiento (
          id INT AUTO_INCREMENT PRIMARY KEY,
          equipo_id INT NOT NULL,
          titulo VARCHAR(200) NOT NULL,
          descripcion TEXT,
          tipo ENUM('PREVENTIVO', 'CORRECTIVO', 'PREDICTIVO', 'INSPECCION') NOT NULL,
          estado ENUM('PENDIENTE', 'EN_CURSO', 'COMPLETADO', 'VENCIDO') DEFAULT 'PENDIENTE',
          observaciones TEXT,
          fecha_programada DATE,
          fecha_realizada DATE,
          adjunto VARCHAR(255),
          created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
          updated_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
          CONSTRAINT FK_mantenimiento_equipo_fix FOREIGN KEY (equipo_id) REFERENCES equipos(id) ON DELETE CASCADE
        )
      `);
        }

        // Insert a test alert so the user sees something
        await connection.query(`
      INSERT INTO system_alerts (type, title, message, trigger_source)
      VALUES 
      ('info', 'Sistema de Alertas Iniciado', 'El centro de notificaciones está activo y monitoreando.', 'system')
    `);
        console.log('Test alert inserted.');

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await connection.end();
    }
}

run();
