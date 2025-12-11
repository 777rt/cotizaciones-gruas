const mysql = require('mysql2/promise');

async function createTables() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'cotizaciones_gruas',
        multipleStatements: true
    });

    const sql = `
    CREATE TABLE IF NOT EXISTS system_alerts (
      id INT AUTO_INCREMENT PRIMARY KEY,
      type ENUM('critical', 'warning', 'info') DEFAULT 'info',
      title VARCHAR(255) NOT NULL,
      message TEXT NOT NULL,
      is_read BOOLEAN DEFAULT FALSE,
      trigger_source ENUM('license', 'security', 'system', 'transaction', 'login') DEFAULT 'system',
      created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6)
    );

    CREATE TABLE IF NOT EXISTS alert_configs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      trigger_source ENUM('license', 'security', 'system', 'transaction', 'login') NOT NULL,
      email_enabled BOOLEAN DEFAULT TRUE,
      sms_enabled BOOLEAN DEFAULT FALSE,
      in_app_enabled BOOLEAN DEFAULT TRUE,
      frequency VARCHAR(50) DEFAULT 'daily',
      CONSTRAINT FK_config_user FOREIGN KEY (user_id) REFERENCES usuarios(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS equipos_mantenimiento (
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
      CONSTRAINT FK_mantenimiento_equipo FOREIGN KEY (equipo_id) REFERENCES equipos(id) ON DELETE CASCADE
    );
  `;

    try {
        await connection.query(sql);
        console.log('Tables created successfully.');
    } catch (error) {
        console.error('Error creating tables:', error);
    } finally {
        await connection.end();
    }
}

createTables();
