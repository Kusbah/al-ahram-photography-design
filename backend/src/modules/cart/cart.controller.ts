import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiHeader, ApiTags } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, Min } from 'class-validator';
import { CartService } from './cart.service';

class AddCartItemDto {
  @IsString()
  productId: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  qty?: number;

  @IsOptional()
  @IsString()
  variant?: string;
}

class UpdateCartItemDto {
  @IsOptional()
  @IsInt()
  delta?: number;

  @IsOptional()
  @IsInt()
  qty?: number;
}

@ApiTags('Cart')
@ApiHeader({ name: 'x-session-id', required: true })
@Controller('cart')
export class CartController {
  constructor(private readonly service: CartService) {}

  private requireSession(sessionId?: string): string {
    if (!sessionId || !sessionId.trim()) {
      throw new BadRequestException('Missing x-session-id header');
    }
    return sessionId.trim();
  }

  @Get()
  getCart(@Headers('x-session-id') sessionId?: string) {
    return this.service.getCart(this.requireSession(sessionId));
  }

  @Post('items')
  addItem(@Headers('x-session-id') sessionId: string, @Body() dto: AddCartItemDto) {
    return this.service.addItem(
      this.requireSession(sessionId),
      dto.productId,
      dto.qty ?? 1,
      dto.variant,
    );
  }

  @Patch('items/:id')
  updateItem(
    @Headers('x-session-id') sessionId: string,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCartItemDto,
  ) {
    return this.service.updateItemQty(this.requireSession(sessionId), id, dto.delta, dto.qty);
  }

  @Delete('items/:id')
  removeItem(@Headers('x-session-id') sessionId: string, @Param('id', ParseIntPipe) id: number) {
    return this.service.removeItem(this.requireSession(sessionId), id);
  }

  @Delete()
  clearCart(@Headers('x-session-id') sessionId?: string) {
    return this.service.clearCart(this.requireSession(sessionId));
  }
}
