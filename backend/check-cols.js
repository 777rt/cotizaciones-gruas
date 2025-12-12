const mysql = require('mysql2/promise');

async function checkDatabase() {
    console.log('🔍 Verificando columnas...');

    try {
        const connection = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: '',
            database: 'cotizaciones_gruas'
        });

        const [cols] = await connection.execute("SHOW COLUMNS FROM cotizaciones");
        console.log('📊 Columnas en cotizaciones:');
        cols.forEach(c => console.log(` - ${c.Field} (${c.Type})`));

        const [fks] = await connection.execute(`
      SELECT 
        COLUMN_NAME, 
        CONSTRAINT_NAME, 
        REFERENCED_TABLE_NAME, 
        REFERENCED_COLUMN_NAME
      FROM
        information_schema.KEY_COLUMN_USAGE
      WHERE
        REFERENCED_TABLE_SCHEMA = 'cotizaciones_gruas'
        AND TABLE_NAME = 'cotizaciones';
    `);

        console.log('\n🔗 Foreign Keys:');
        fks.forEach(fk => console.log(` - ${fk.COLUMN_NAME} -> ${fk.REFERENCED_TABLE_NAME}.${fk.REFERENCED_COLUMN_NAME}`));

        await connection.end();
    } catch (error) {
        console.error('❌ Error:', error.message);
    }
}

checkDatabase();
