import {
  Body,
  Controller,
  Get,
  Param,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import { ReportsService } from './reports.service.js';

type WithUser = { userId: number };

@UseGuards(AuthGuard)
@Controller('reports')
export class ReportsController {
  constructor(private readonly reports: ReportsService) {}

  @Get('overview')
  overview(@Req() req: WithUser) {
    return this.reports.overview(req.userId);
  }

  @Get('budgets')
  budgets(@Req() req: WithUser) {
    return this.reports.budgets(req.userId);
  }

  @Get('insights')
  insights(@Req() req: WithUser) {
    return this.reports.insights(req.userId);
  }

  @Put('budgets/:category')
  setLimit(
    @Req() req: WithUser,
    @Param('category') category: string,
    @Body() body: { limit: number },
  ) {
    return this.reports.setLimit(req.userId, category, Number(body.limit));
  }

  @Put('cap')
  setCap(@Req() req: WithUser, @Body() body: { cap: number }) {
    return this.reports.setCap(req.userId, Number(body.cap));
  }
}