import { BadRequestException, Controller, Get, Headers, Param, Post } from '@nestjs/common';
import { ApiHeader, ApiTags } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Favorite } from '../../entities';

@ApiTags('Favorites')
@ApiHeader({ name: 'x-session-id', required: true })
@Controller('favorites')
export class FavoritesController {
  constructor(@InjectRepository(Favorite) private readonly favRepo: Repository<Favorite>) {}

  private requireSession(sessionId?: string): string {
    if (!sessionId || !sessionId.trim()) {
      throw new BadRequestException('Missing x-session-id header');
    }
    return sessionId.trim();
  }

  @Get()
  async getFavorites(@Headers('x-session-id') sessionId?: string) {
    const rows = await this.favRepo.find({ where: { sessionId: this.requireSession(sessionId) } });
    return { productIds: rows.map((r) => r.productId) };
  }

  @Post(':productId/toggle')
  async toggle(@Headers('x-session-id') sessionId: string, @Param('productId') productId: string) {
    const sid = this.requireSession(sessionId);
    const existing = await this.favRepo.findOne({ where: { sessionId: sid, productId } });
    if (existing) {
      await this.favRepo.delete({ id: existing.id });
    } else {
      await this.favRepo.save(this.favRepo.create({ sessionId: sid, productId }));
    }
    const rows = await this.favRepo.find({ where: { sessionId: sid } });
    return { productIds: rows.map((r) => r.productId) };
  }
}
