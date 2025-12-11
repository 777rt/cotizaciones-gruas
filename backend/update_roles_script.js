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
      ALTER TABLE usuarios 
      MODIFY COLUMN rol ENUM(
        'administrador', 
        'moderador', 
        'usuario_estandar', 
        'comercial', 
        'oficina_tecnica', 
        'logistica', 
        'prevencion_riesgos', 
        'operadores_terreno', 
        'finanzas_contabilidad', 
        'facturacion'
      ) NOT NULL;
    `;

        await connection.query(sql);
        console.log('Roles enum updated successfully.');
    } catch (err) {
        console.error('Error updating roles:', err);
    } finally {
        await connection.end();
    }
}

run();
