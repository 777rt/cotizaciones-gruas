import { Controller, Get, Query } from '@nestjs/common';
import { GeocodingService } from './geocoding.service';

@Controller('geocoding')
export class GeocodingController {
    constructor(private readonly geocodingService: GeocodingService) { }

    @Get('search')
    async search(@Query('q') query: string) {
        return this.geocodingService.searchAddress(query);
    }
}
