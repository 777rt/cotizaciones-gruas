import { Controller, Get, Query } from '@nestjs/common';
import { GeocodingService } from './geocoding.service';
import { Public } from '../../shared/common/decorators/public.decorator';

@Controller('geocoding')
export class GeocodingController {
    constructor(private readonly geocodingService: GeocodingService) { }

    @Public()
    @Get('search')
    async search(@Query('q') query: string) {
        return this.geocodingService.searchAddress(query);
    }
}
