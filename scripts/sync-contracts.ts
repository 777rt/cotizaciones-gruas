import * as fs from 'fs';
import * as path from 'path';

/**
 * Script de Sincronización de Contratos
 * 
 * Copia los archivos .contract.ts del backend al frontend
 * para mantener type-safety entre ambos proyectos
 * 
 * Uso:
 *   npm run sync-contracts
 *   o
 *   ts-node scripts/sync-contracts.ts
 */

const BACKEND_CONTRACTS = path.join(__dirname, '../backend/src/shared/contracts');
const FRONTEND_CONTRACTS = path.join(__dirname, '../frontend/src/app/shared/contracts');

interface SyncStats {
    copied: string[];
    skipped: string[];
    errors: string[];
}

function syncContracts(): SyncStats {
    const stats: SyncStats = {
        copied: [],
        skipped: [],
        errors: [],
    };

    console.log('🔄 Sincronizando contratos Backend → Frontend...');
    console.log(`📂 Origen: ${BACKEND_CONTRACTS}`);
    console.log(`📂 Destino: ${FRONTEND_CONTRACTS}`);
    console.log('');

    try {
        // Verificar que existan los directorios
        if (!fs.existsSync(BACKEND_CONTRACTS)) {
            throw new Error(`Directorio de contratos backend no encontrado: ${BACKEND_CONTRACTS}`);
        }

        // Crear directorio de destino si no existe
        if (!fs.existsSync(FRONTEND_CONTRACTS)) {
            fs.mkdirSync(FRONTEND_CONTRACTS, { recursive: true });
            console.log(`✅ Creado directorio: ${FRONTEND_CONTRACTS}`);
        }

        // Función recursiva para copiar archivos
        function copyRecursive(source: string, dest: string) {
            const entries = fs.readdirSync(source, { withFileTypes: true });

            for (const entry of entries) {
                const sourcePath = path.join(source, entry.name);
                const destPath = path.join(dest, entry.name);

                if (entry.isDirectory()) {
                    // Crear subdirectorio si no existe
                    if (!fs.existsSync(destPath)) {
                        fs.mkdirSync(destPath, { recursive: true });
                    }
                    copyRecursive(sourcePath, destPath);
                } else if (entry.name.endsWith('.contract.ts') || entry.name === 'index.ts') {
                    try {
                        // Copiar archivo
                        fs.copyFileSync(sourcePath, destPath);
                        stats.copied.push(path.relative(BACKEND_CONTRACTS, sourcePath));
                    } catch (error) {
                        stats.errors.push(`${entry.name}: ${error.message}`);
                    }
                } else {
                    stats.skipped.push(path.relative(BACKEND_CONTRACTS, sourcePath));
                }
            }
        }

        // Ejecutar copia recursiva
        copyRecursive(BACKEND_CONTRACTS, FRONTEND_CONTRACTS);

        // Mostrar resultados
        console.log('📊 Resultados de la sincronización:');
        console.log('');

        if (stats.copied.length > 0) {
            console.log(`✅ Archivos copiados (${stats.copied.length}):`);
            stats.copied.forEach(file => console.log(`   - ${file}`));
            console.log('');
        }

        if (stats.skipped.length > 0) {
            console.log(`⏭️  Archivos omitidos (${stats.skipped.length}):`);
            stats.skipped.forEach(file => console.log(`   - ${file}`));
            console.log('');
        }

        if (stats.errors.length > 0) {
            console.log(`❌ Errores (${stats.errors.length}):`);
            stats.errors.forEach(error => console.log(`   - ${error}`));
            console.log('');
        }

        console.log('✅ Sincronización completada');

    } catch (error) {
        console.error('❌ Error durante la sincronización:', error.message);
        stats.errors.push(error.message);
    }

    return stats;
}

// Ejecutar si se llama directamente
if (require.main === module) {
    const stats = syncContracts();
    process.exit(stats.errors.length > 0 ? 1 : 0);
}

export { syncContracts };
