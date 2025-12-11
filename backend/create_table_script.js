const mysql = require('mysql2/promise');

async function run() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'cotizaciones_gruas'
    });

    try {
        const sql = `
      CREATE TABLE IF NOT EXISTS activity_logs (
          id INT AUTO_INCREMENT PRIMARY KEY,
          usuario_id INT NULL,
          accion VARCHAR(255) NOT NULL,
          detalles TEXT NULL,
          fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
          CONSTRAINT fk_activity_logs_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL
      );
    `;

        await connection.execute(sql);
        console.log('Table activity_logs created successfully.');
    } catch (err) {
        console.error('Error creating table:', err);
    } finally {
        await connection.end();
    }
}

run();
