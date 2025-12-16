import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { PerformanceService } from './performance.service';

@Controller('performance')
export class PerformanceController {
    constructor(private readonly performanceService: PerformanceService) { }

    @Get('stats')
    getStats() {
        return this.performanceService.getSystemStats();
    }

    @Post('cache/purge')
    purgeCache(@Body('type') type: string) {
        return this.performanceService.purgeCache(type);
    }

    @Post('cache/config')
    configureCache(@Body() config: any) {
        return this.performanceService.updateCacheConfig(config);
    }

    @Get('database/indices')
    getIndices() {
        return this.performanceService.getDatabaseIndices();
    }

    @Post('database/optimize')
    optimizeDatabase(@Body('target') target: string) {
        return this.performanceService.optimizeDatabase(target);
    }
}
