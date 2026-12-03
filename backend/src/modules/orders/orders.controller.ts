import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Headers,
  NotFoundException,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { IsArray, IsIn, IsInt, IsOptional, IsString, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { Repository } from 'typeorm';
import { CartItem, Order, OrderItem, OrderStatus, Product } from '../../entities';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

class CreateOrderItemDto {
  @IsString()
  productId: string;

  @IsOptional()
  @IsString()
  variant?: string;

  @IsInt()
  @Min(1)
  qty: number;
}

class CreateOrderDto {
  @IsOptional()
  @IsString()
  customerName?: string;

  @IsOptional()
  @IsString()
  customerPhone?: string;

  @IsOptional()
  @IsString()
  city?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsString()
  channel?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items?: CreateOrderItemDto[];
}

class UpdateOrderStatusDto {
  @IsIn(['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'])
  status: OrderStatus;
}

@ApiTags('Orders')
@Controller('orders')
export class OrdersController {
  constructor(
    @InjectRepository(Order) private readonly orderRepo: Repository<Order>,
    @InjectRepository(OrderItem) private readonly orderItemRepo: Repository<OrderItem>,
    @InjectRepository(CartItem) private readonly cartRepo: Repository<CartItem>,
    @InjectRepository(Product) private readonly productRepo: Repository<Product>,
  ) {}

  @Post()
  async create(@Headers('x-session-id') sessionId: string | undefined, @Body() dto: CreateOrderDto) {
    let resolvedItems: Array<{
      productId: string;
      productName: string;
      variant: string | null;
      qty: number;
      unitPrice: number;
    }> = [];

    if (dto.items && dto.items.length > 0) {
      for (const reqItem of dto.items) {
        const product = await this.productRepo.findOneBy({ id: reqItem.productId });
        if (!product) throw new BadRequestException(`Product "${reqItem.productId}" not found`);
        let unitPrice = product.price ?? 0;
        if (reqItem.variant && product.variants?.length) {
          const matched = product.variants.find((v) => v.label === reqItem.variant);
          if (matched) unitPrice = matched.price;
        }
        resolvedItems.push({
          productId: product.id,
          productName: product.short,
          variant: reqItem.variant || null,
          qty: reqItem.qty,
          unitPrice,
        });
      }
    } else if (sessionId) {
      const cartItems = await this.cartRepo.find({ where: { sessionId } });
      resolvedItems = cartItems.map((c) => ({
        productId: c.productId,
        productName: c.product.short,
        variant: c.variant,
        qty: c.qty,
        unitPrice: c.unitPrice,
      }));
    }

    if (resolvedItems.length === 0) {
      throw new BadRequestException('Cannot create an order with no items');
    }

    const total = resolvedItems.reduce((sum, i) => sum + i.unitPrice * i.qty, 0);
    const orderNumber = `AH-${Date.now().toString(36).toUpperCase()}`;

    const order = this.orderRepo.create({
      orderNumber,
      sessionId: sessionId || null,
      customerName: dto.customerName || null,
      customerPhone: dto.customerPhone || null,
      city: dto.city || null,
      notes: dto.notes || null,
      channel: dto.channel || 'whatsapp',
      status: 'pending',
      total,
      items: resolvedItems.map((i) => this.orderItemRepo.create(i)),
    });

    return this.orderRepo.save(order);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get()
  findAll() {
    return this.orderRepo.find({ order: { createdAt: 'DESC' } });
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Patch(':id/status')
  async updateStatus(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateOrderStatusDto) {
    const order = await this.orderRepo.findOneBy({ id });
    if (!order) throw new NotFoundException('Order not found');
    order.status = dto.status;
    return this.orderRepo.save(order);
  }
}
