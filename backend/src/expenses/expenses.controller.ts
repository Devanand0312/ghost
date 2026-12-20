import { Body, Controller, Get, Post } from '@nestjs/common';
import { ExpensesService } from './expenses.service.js';

@Controller('expenses')
export class ExpensesController {
  constructor(private readonly expensesService: ExpensesService) {}

  @Get()
  findAll() {
    return this.expensesService.findAll();
  }

  @Post()
  create(@Body() body: { title: string; amount: number; category: string }) {
    return this.expensesService.create(
      body.title,
      Number(body.amount),
      body.category,
    );
  }
}