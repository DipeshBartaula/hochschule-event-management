import { Controller, Get, Query } from "@nestjs/common";
import { FilterService } from "./filter.service";

@Controller('filter')
export class FilterController {
    constructor(private filterService: FilterService) { }

    @Get('options')
    getFilterOptions() {
        return this.filterService.getFilterOptions();
    }

    @Get('events')
    getFilteredEvents(
        @Query('categories') categories: string,
        @Query('startDate') startDate: string,
        @Query('endDate') endDate: string,
        @Query('location') location: string,
        @Query('eventType') eventType: string,
    ) {
        return this.filterService.getFilteredEvents({
            categories,
            startDate,
            endDate,
            location,
            eventType,
        })
    }
}