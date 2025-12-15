const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function runSqlFile(filePath) {
    console.log(`📜 Ejecutando ${filePath}...`);

    try {
        const connection = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: '',
            database: 'cotizaciones_gruas',
            multipleStatements: true
        });

        const sql = fs.readFileSync(filePath, 'utf8');

        // Eliminar comentarios y lineas vacias simple
        const statements = sql
            .replace(/--.*$/gm, '') // Remover comentarios de linea
            .split(';') // Separar por ;
            .map(s => s.trim())
            .filter(s => s.length > 0);

        for (const statement of statements) {
            if (!statement) continue;
            // Skip USE statement as we are already connected to the DB, or let it run
            if (statement.toUpperCase().startsWith('USE')) continue;

            try {
                await connection.query(statement);
                console.log(`✅ Statement executed.`);
            } catch (err) {
                // Ignore "duplicate column" errors if we re-run
                if (err.code === 'ER_DUP_FIELDNAME') {
                    console.log(`⚠️ Column already exists, skipping.`);
                } else {
                    console.error(`⚠️ Error en statement: ${statement.substring(0, 50)}...`);
                    console.error(`   ${err.message}`);
                }
            }
        }

        console.log('✅ Archivo SQL procesado.');
        await connection.end();
    } catch (error) {
        console.error('❌ Error general:', error.message);
    }
}

// Ejecutar migration
const migrationPath = path.resolve(__dirname, './migrations/add-formalization-fields.sql');
runSqlFile(migrationPath);






