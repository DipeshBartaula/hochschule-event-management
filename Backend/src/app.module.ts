import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { HomeModule } from './modules/home/home.module';
import { EventModule } from './modules/events/events.module';
@Module({
  imports: [HomeModule, EventModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
