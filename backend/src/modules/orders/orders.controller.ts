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
import { IsArray, IsIn, IsInt, IsNumber, IsOptional, IsString, Min, ValidateNested } from 'class-validator';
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
  area?: string;

  @IsOptional()
  @IsString()
  subArea?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsNumber()
  locationLat?: number;

  @IsOptional()
  @IsNumber()
  locationLng?: number;

  @IsOptional()
  @IsString()
  locationUrl?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsString()
  deliveryMethod?: string;

  @IsOptional()
  @IsString()
  deliveryZone?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  deliveryFee?: number;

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

class AdminCreateOrderItemDto {
  @IsString()
  productId: string;

  @IsOptional()
  @IsString()
  productName?: string;

  @IsOptional()
  @IsString()
  variant?: string;

  @IsInt()
  @Min(1)
  qty: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  unitPrice?: number;
}

class AdminCreateOrderDto {
  @IsString()
  customerName: string;

  @IsOptional()
  @IsString()
  customerPhone?: string;

  @IsOptional()
  @IsString()
  city?: string;

  @IsOptional()
  @IsString()
  area?: string;

  @IsOptional()
  @IsString()
  subArea?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsString()
  deliveryMethod?: string;

  @IsOptional()
  @IsString()
  deliveryZone?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  deliveryFee?: number;

  @IsOptional()
  @IsString()
  channel?: string;

  @IsOptional()
  @IsIn(['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'])
  status?: OrderStatus;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AdminCreateOrderItemDto)
  items: AdminCreateOrderItemDto[];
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

    const subtotal = resolvedItems.reduce((sum, i) => sum + i.unitPrice * i.qty, 0);
    const deliveryMethod = dto.deliveryMethod === 'pickup' ? 'pickup' : 'delivery';
    const deliveryFee =
      deliveryMethod === 'pickup' ? 0 : Math.max(0, Math.round(Number(dto.deliveryFee) || 0));
    const total = subtotal + deliveryFee;
    const orderNumber = `AH-${Date.now().toString(36).toUpperCase()}`;

    const computedCity =
      dto.city || [dto.area, dto.subArea].filter(Boolean).join(' - ') || null;
    const computedLocationUrl =
      dto.locationUrl ||
      (dto.locationLat != null && dto.locationLng != null
        ? `https://www.google.com/maps?q=${dto.locationLat},${dto.locationLng}`
        : null);

    const order = this.orderRepo.create({
      orderNumber,
      sessionId: sessionId || null,
      customerName: dto.customerName || null,
      customerPhone: dto.customerPhone || null,
      city: computedCity,
      area: dto.area || null,
      subArea: dto.subArea || null,
      address: dto.address || null,
      locationLat: dto.locationLat ?? null,
      locationLng: dto.locationLng ?? null,
      locationUrl: computedLocationUrl,
      notes: dto.notes || null,
      deliveryMethod,
      deliveryZone: dto.deliveryZone || (deliveryMethod === 'pickup' ? 'استلام من المعرض' : null),
      deliveryFee,
      subtotal,
      channel: dto.channel || 'website',
      status: 'pending',
      total,
      items: resolvedItems.map((i) => this.orderItemRepo.create(i)),
    });

    const saved = await this.orderRepo.save(order);
    return {
      id: saved.id,
      orderNumber: saved.orderNumber,
      status: saved.status,
      subtotal: saved.subtotal,
      deliveryFee: saved.deliveryFee,
      total: saved.total,
      deliveryMethod: saved.deliveryMethod,
      deliveryZone: saved.deliveryZone,
      createdAt: saved.createdAt,
    };
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('admin')
  async createByAdmin(@Body() dto: AdminCreateOrderDto) {
    if (!dto.items || dto.items.length === 0) {
      throw new BadRequestException('Cannot create an order with no items');
    }

    const resolvedItems: Array<{
      productId: string;
      productName: string;
      variant: string | null;
      qty: number;
      unitPrice: number;
    }> = [];

    for (const reqItem of dto.items) {
      const product = await this.productRepo.findOneBy({ id: reqItem.productId });
      let unitPrice = reqItem.unitPrice ?? product?.price ?? 0;
      if (reqItem.unitPrice === undefined && reqItem.variant && product?.variants?.length) {
        const matched = product.variants.find((v) => v.label === reqItem.variant);
        if (matched) unitPrice = matched.price;
      }
      resolvedItems.push({
        productId: product ? product.id : reqItem.productId,
        productName: reqItem.productName || product?.short || reqItem.productId,
        variant: reqItem.variant || null,
        qty: reqItem.qty,
        unitPrice: Math.max(0, Number(unitPrice) || 0),
      });
    }

    const subtotal = resolvedItems.reduce((sum, i) => sum + i.unitPrice * i.qty, 0);
    const deliveryMethod = dto.deliveryMethod === 'pickup' ? 'pickup' : 'delivery';
    const deliveryFee =
      deliveryMethod === 'pickup' ? 0 : Math.max(0, Math.round(Number(dto.deliveryFee) || 0));
    const total = subtotal + deliveryFee;
    const orderNumber = `AH-${Date.now().toString(36).toUpperCase()}`;
    const computedCity =
      dto.city || [dto.area, dto.subArea].filter(Boolean).join(' - ') || null;

    const order = this.orderRepo.create({
      orderNumber,
      sessionId: null,
      customerName: dto.customerName.trim(),
      customerPhone: dto.customerPhone?.trim() || null,
      city: computedCity,
      area: dto.area || null,
      subArea: dto.subArea || null,
      address: dto.address?.trim() || null,
      locationLat: null,
      locationLng: null,
      locationUrl: null,
      notes: dto.notes?.trim() || null,
      deliveryMethod,
      deliveryZone: dto.deliveryZone || (deliveryMethod === 'pickup' ? 'استلام من المعرض' : null),
      deliveryFee,
      subtotal,
      channel: dto.channel || 'whatsapp',
      status: dto.status || 'confirmed',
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
