import { Controller, Get } from '@nestjs/common';
import { ReportsService } from './reports.service.js';

@Controller('reports')
export class ReportsController {
  constructor(private readonly reports: ReportsService) {}

  @Get('overview')
  overview() {
    return this.reports.overview();
  }

  @Get('budgets')
  budgets() {
    return this.reports.budgets();
  }

  @Get('insights')
  insights() {
    return this.reports.insights();
  }
}