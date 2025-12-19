const mysql = require('mysql2/promise');
require('dotenv').config();

async function init() {
    console.log('Verificando tablas del Chatbot...');

    // Fallback valores por defecto si no hay .env (para dev local)
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '123456',
        database: process.env.DB_NAME || 'cotizaciones_db'
    });

    try {
        await connection.execute(`
            CREATE TABLE IF NOT EXISTS chatbot_knowledge (
                id INT AUTO_INCREMENT PRIMARY KEY,
                keywords TEXT NOT NULL,
                answer TEXT NOT NULL,
                context VARCHAR(100) DEFAULT NULL,
                action_label VARCHAR(50) DEFAULT NULL,
                action_route VARCHAR(200) DEFAULT NULL,
                usage_count INT DEFAULT 0,
                is_active BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        `);
        console.log('Tabla chatbot_knowledge OK');

        await connection.execute(`
            CREATE TABLE IF NOT EXISTS chatbot_missed_questions (
                id INT AUTO_INCREMENT PRIMARY KEY,
                question TEXT NOT NULL,
                context VARCHAR(100) DEFAULT NULL,
                frequency INT DEFAULT 1,
                status ENUM('pending', 'resolved', 'ignored') DEFAULT 'pending',
                last_asked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        `);
        console.log('Tabla chatbot_missed_questions OK');

    } catch (err) {
        console.error('Error creando tablas:', err);
    } finally {
        await connection.end();
    }
}

init();
