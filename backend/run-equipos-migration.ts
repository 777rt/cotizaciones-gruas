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

        // Agregar columnas faltantes a equipos
        console.log('Verificando y agregando columnas a la tabla equipos...');

        // Marca
        await AppDataSource.query(`
      ALTER TABLE equipos 
      ADD COLUMN IF NOT EXISTS marca VARCHAR(100)
    `);
        console.log('✓ Columna marca agregada/verificada');

        // Modelo
        await AppDataSource.query(`
      ALTER TABLE equipos 
      ADD COLUMN IF NOT EXISTS modelo VARCHAR(100)
    `);
        console.log('✓ Columna modelo agregada/verificada');

        // Estado Comercial
        await AppDataSource.query(`
      ALTER TABLE equipos 
      ADD COLUMN IF NOT EXISTS estadoComercial ENUM('DISPONIBLE', 'RESERVADO', 'COMPROMETIDO', 'NO_DISPONIBLE') DEFAULT 'DISPONIBLE'
    `);
        console.log('✓ Columna estadoComercial agregada/verificada');

        // Cotización Actual ID
        await AppDataSource.query(`
      ALTER TABLE equipos 
      ADD COLUMN IF NOT EXISTS cotizacion_actual_id INT
    `);
        console.log('✓ Columna cotizacion_actual_id agregada/verificada');

        // Datos Financieros (TCO)
        await AppDataSource.query(`
      ALTER TABLE equipos 
      ADD COLUMN IF NOT EXISTS valor_adquisicion DECIMAL(12, 2) DEFAULT 0
    `);
        console.log('✓ Columna valor_adquisicion agregada/verificada');

        await AppDataSource.query(`
      ALTER TABLE equipos 
      ADD COLUMN IF NOT EXISTS vida_util_anios INT DEFAULT 10
    `);
        console.log('✓ Columna vida_util_anios agregada/verificada');

        await AppDataSource.query(`
      ALTER TABLE equipos 
      ADD COLUMN IF NOT EXISTS costo_seguro_anual DECIMAL(10, 2) DEFAULT 0
    `);
        console.log('✓ Columna costo_seguro_anual agregada/verificada');

        await AppDataSource.query(`
      ALTER TABLE equipos 
      ADD COLUMN IF NOT EXISTS costo_mantenimiento_mensual DECIMAL(10, 2) DEFAULT 0
    `);
        console.log('✓ Columna costo_mantenimiento_mensual agregada/verificada');

        await AppDataSource.query(`
      ALTER TABLE equipos 
      ADD COLUMN IF NOT EXISTS costo_operador_mensual DECIMAL(10, 2) DEFAULT 0
    `);
        console.log('✓ Columna costo_operador_mensual agregada/verificada');

        console.log('\n✅ Migración de equipos completada exitosamente');

        await AppDataSource.destroy();
        process.exit(0);
    } catch (error) {
        console.error('❌ Error ejecutando migración:', error);
        process.exit(1);
    }
}

runMigration();
