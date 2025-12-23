
const mysql = require('mysql2/promise');

async function fixDatabase() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '', // Empty password as per config
        database: 'cotizaciones_gruas'
    });

    try {
        console.log('Connected to database.');

        // 1. Add UUID column if not exists
        try {
            await connection.query("ALTER TABLE `equipos` ADD COLUMN `uuid` varchar(36) NULL");
            console.log('Column uuid added.');
        } catch (e) {
            if (e.code === 'ER_DUP_FIELDNAME') console.log('Column uuid already exists.');
            else console.error('Error adding uuid:', e.message);
        }

        // Populate UUID
        await connection.query("UPDATE `equipos` SET `uuid` = UUID() WHERE `uuid` IS NULL");
        console.log('UUIDs populated.');

        // 2. Add other columns
        const columns = [
            "ALTER TABLE `equipos` ADD COLUMN `numero_serie` varchar(50) NULL",
            "ALTER TABLE `equipos` ADD COLUMN `id_tecnico` varchar(50) NULL",
            "ALTER TABLE `equipos` ADD COLUMN `equipo_padre_id` int NULL",
            "ALTER TABLE `equipos` ADD COLUMN `centro_id` int NULL",
            "ALTER TABLE `equipos` ADD COLUMN `almacen_id` int NULL",
            "ALTER TABLE `equipos` ADD COLUMN `centro_costo` varchar(20) NULL",
            "ALTER TABLE `equipos` ADD COLUMN `fecha_arranque` date NULL"
        ];

        for (const sql of columns) {
            try {
                await connection.query(sql);
                console.log(`Executed: ${sql}`);
            } catch (e) {
                if (e.code !== 'ER_DUP_FIELDNAME') console.error(`Error: ${e.message}`);
            }
        }

        console.log('Database fix completed.');

    } catch (err) {
        console.error('Fatal error:', err);
    } finally {
        await connection.end();
    }
}

fixDatabase();
