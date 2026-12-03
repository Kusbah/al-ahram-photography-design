import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { IsEmail } from 'class-validator';
import { Repository } from 'typeorm';
import { Subscriber } from '../../entities';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

class SubscribeDto {
  @IsEmail()
  email: string;
}

@ApiTags('Subscribers')
@Controller('subscribers')
export class SubscribersController {
  constructor(@InjectRepository(Subscriber) private readonly subRepo: Repository<Subscriber>) {}

  @Post()
  async subscribe(@Body() dto: SubscribeDto) {
    const email = dto.email.trim().toLowerCase();
    const existing = await this.subRepo.findOne({ where: { email } });
    if (existing) {
      return { subscribed: true, alreadySubscribed: true, email };
    }
    const saved = await this.subRepo.save(this.subRepo.create({ email }));
    return { subscribed: true, alreadySubscribed: false, id: saved.id, email: saved.email };
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get()
  findAll() {
    return this.subRepo.find({ order: { createdAt: 'DESC' } });
  }
}
