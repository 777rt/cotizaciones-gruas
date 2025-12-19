const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

// Parser manual de .env
function loadEnv() {
    try {
        const envPath = path.join(__dirname, '.env');
        const data = fs.readFileSync(envPath, 'utf8');
        const env = {};
        data.split('\n').forEach(line => {
            const [key, value] = line.split('=');
            if (key && value) {
                env[key.trim()] = value.trim();
            }
        });
        return env;
    } catch (e) {
        console.error('No se pudo leer .env', e);
        return {};
    }
}

async function fixTables() {
    const env = loadEnv();

    // Fallbacks inteligentes
    const config = {
        host: env.DB_HOST || 'localhost',
        user: env.DB_USER || 'root',
        password: env.DB_PASSWORD || '123456', // Password común
        database: env.DB_NAME || 'cotizaciones_db'
    };

    console.log('Intentando conectar con:', { ...config, password: '****' });

    let connection;
    try {
        connection = await mysql.createConnection(config);

        console.log('✅ Conexión exitosa. Creando tablas...');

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
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        `);
        console.log('Tabla chatbot_knowledge: OK');

        await connection.execute(`
            CREATE TABLE IF NOT EXISTS chatbot_missed_questions (
                id INT AUTO_INCREMENT PRIMARY KEY,
                question TEXT NOT NULL,
                context VARCHAR(100) DEFAULT NULL,
                frequency INT DEFAULT 1,
                status ENUM('pending', 'resolved', 'ignored') DEFAULT 'pending',
                last_asked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        `);
        console.log('Tabla chatbot_missed_questions: OK');

    } catch (err) {
        console.error('❌ Error fatal:', err.message);
    } finally {
        if (connection) await connection.end();
    }
}

fixTables();
