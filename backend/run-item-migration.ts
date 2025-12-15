import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';

dotenv.config();

const AppDataSource = new DataSource({
    type: 'mysql',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306'),
    username: process.env.DB_USERNAME || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_DATABASE || 'cotizaciones_gruas',
});

async function runMigration() {
    try {
        await AppDataSource.initialize();
        console.log('Conexión establecida con la base de datos');

        // Agregar columnas faltantes a cotizacion_items
        await AppDataSource.query(`
      ALTER TABLE cotizacion_items 
      ADD COLUMN IF NOT EXISTS es_mensual TINYINT(1) DEFAULT 0
    `);
        console.log('✓ Columna es_mensual agregada');

        await AppDataSource.query(`
      ALTER TABLE cotizacion_items 
      ADD COLUMN IF NOT EXISTS detalle_rentabilidad TEXT
    `);
        console.log('✓ Columna detalle_rentabilidad agregada');

        console.log('\n✅ Migración completada exitosamente');

        await AppDataSource.destroy();
        process.exit(0);
    } catch (error) {
        console.error('❌ Error ejecutando migración:', error);
        process.exit(1);
    }
}

runMigration();
