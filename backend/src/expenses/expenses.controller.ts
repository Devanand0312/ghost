import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import { ExpensesService } from './expenses.service.js';

type WithUser = { userId: number };

@UseGuards(AuthGuard)
@Controller('expenses')
export class ExpensesController {
  constructor(private readonly expenses: ExpensesService) {}

  @Get()
  findAll(@Req() req: WithUser) {
    return this.expenses.findAll(req.userId);
  }

  @Post()
  create(
    @Req() req: WithUser,
    @Body() body: { title: string; amount: number; category: string },
  ) {
    return this.expenses.create(
      req.userId,
      body.title,
      Number(body.amount),
      body.category,
    );
  }

  @Delete(':id')
  remove(@Req() req: WithUser, @Param('id') id: string) {
    return this.expenses.remove(req.userId, Number(id));
  }
}