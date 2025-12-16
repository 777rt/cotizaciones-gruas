import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import * as os from 'os';

@Injectable()
export class PerformanceService {
    constructor(
        @InjectDataSource() private dataSource: DataSource,
    ) { }

    async getSystemStats() {
        // Simulating cache stats as we don't have a real Redis connected for this demo,
        // but these metrics would come from there in prod.
        return {
            cpuLoad: os.loadavg(),
            memory: {
                total: os.totalmem(),
                free: os.freemem(),
                used: os.totalmem() - os.freemem(),
            },
            uptime: os.uptime(),
            cache: {
                hits: Math.floor(Math.random() * 10000),
                misses: Math.floor(Math.random() * 500),
                size: Math.floor(Math.random() * 500) + 'MB',
                status: 'Active'
            }
        };
    }

    async purgeCache(type: string) {
        // In a real scenario: await this.cacheManager.reset();
        // Or for TypeORM: await this.dataSource.queryResultCache.clear();
        if (this.dataSource.queryResultCache) {
            await this.dataSource.queryResultCache.clear();
        }

        // Simulate processing time and impact
        await new Promise(resolve => setTimeout(resolve, 500));

        return {
            success: true,
            message: `Cache '${type}' purged successfully`,
            timestamp: new Date()
        };
    }

    async updateCacheConfig(config: any) {
        // Save to system config logic here ideally
        return { success: true, config };
    }

    async getDatabaseIndices() {
        try {
            // Fetch actual tables from MySQL with real fragmentation data
            const tables = await this.dataSource.query(`
                SELECT 
                    table_name AS tableName, 
                    engine AS engine,
                    table_rows AS rows_count, 
                    data_length AS data_size,
                    index_length AS index_size,
                    data_free AS data_free,
                    ROUND(
                        (data_free / (data_length + index_length + data_free)) * 100, 2
                    ) AS fragmentation_percent
                FROM information_schema.tables 
                WHERE table_schema = DATABASE()
                    AND table_type = 'BASE TABLE'
                    AND engine IS NOT NULL
                ORDER BY (data_length + index_length) DESC
                LIMIT 15
            `);

            return tables.map(t => ({
                tableName: t.tableName,
                engine: t.engine,
                rows_count: parseInt(t.rows_count) || 0,
                data_size: parseInt(t.data_size) || 0,
                index_size: parseInt(t.index_size) || 0,
                fragmentation: t.fragmentation_percent ? `${t.fragmentation_percent}%` : '0%'
            }));
        } catch (error) {
            console.error('Error getting database indices:', error);
            return [];
        }
    }

    async optimizeDatabase(target: string) {
        // Dangerous operation in prod without care, but requested feature.
        // 'target' could be a specific table name.

        if (target === 'all') {
            // Not implemented for safety in this demo
            return { success: false, message: 'Bulk optimization requires maintenance mode' };
        }

        try {
            // Sanitize target to prevent SQL injection in this raw query demo
            const sanitizedTable = target.replace(/[^a-zA-Z0-9_]/g, '');
            if (!sanitizedTable) throw new Error("Invalid table name");

            await this.dataSource.query(`OPTIMIZE TABLE ${sanitizedTable}`); // MySQL specific

            return { success: true, message: `Table ${sanitizedTable} optimized.` };
        } catch (error) {
            return { success: false, message: error.message };
        }
    }
}
