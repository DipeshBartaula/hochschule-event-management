import { Controller, Get } from "@nestjs/common";
import { HomeService } from "./home.service";

@Controller('home') 
export class HomeController {
    constructor(private readonly homeService: HomeService) {}

    @Get('banner-events') 
    async getBannerEvents() {
        return this.homeService.getBannerEvents();
    }

    @Get('categories')
    async getCategories() {
        return this.homeService.getCategories();
    }

    @Get('upcoming-events') 
    async getUpcomingEvents() {
        return this.homeService.getUpcomingEvents();
    }

}