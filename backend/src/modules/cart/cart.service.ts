import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { CartItem, Product } from '../../entities';

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(CartItem) private readonly cartRepo: Repository<CartItem>,
    @InjectRepository(Product) private readonly productRepo: Repository<Product>,
  ) {}

  async getCart(sessionId: string) {
    const items = await this.cartRepo.find({
      where: { sessionId },
      order: { createdAt: 'ASC' },
    });
    const cartCount = items.reduce((sum, i) => sum + i.qty, 0);
    const cartTotal = items.reduce((sum, i) => sum + i.unitPrice * i.qty, 0);
    return { items, cartCount, cartTotal };
  }

  async addItem(sessionId: string, productId: string, qty = 1, variant?: string | null) {
    const product = await this.productRepo.findOneBy({ id: productId });
    if (!product) throw new NotFoundException(`Product "${productId}" not found`);

    // Always resolve unit price on the backend from product/variant
    let unitPrice = product.price ?? 0;
    const normalizedVariant = variant || null;
    if (normalizedVariant && product.variants?.length) {
      const matched = product.variants.find((v) => v.label === normalizedVariant);
      if (matched) unitPrice = matched.price;
    }

    const existing = await this.cartRepo.findOne({
      where: {
        sessionId,
        productId,
        variant: normalizedVariant === null ? IsNull() : normalizedVariant,
      },
    });

    if (existing) {
      existing.qty += qty;
      existing.unitPrice = unitPrice;
      await this.cartRepo.save(existing);
    } else {
      await this.cartRepo.save(
        this.cartRepo.create({
          sessionId,
          productId,
          qty,
          variant: normalizedVariant,
          unitPrice,
        }),
      );
    }

    return this.getCart(sessionId);
  }

  async updateItemQty(sessionId: string, itemId: number, delta?: number, qty?: number) {
    const item = await this.cartRepo.findOne({ where: { id: itemId, sessionId } });
    if (!item) throw new NotFoundException('Cart item not found');

    const nextQty = qty !== undefined ? qty : item.qty + (delta ?? 0);
    if (nextQty <= 0) {
      await this.cartRepo.delete({ id: item.id });
    } else {
      item.qty = nextQty;
      await this.cartRepo.save(item);
    }
    return this.getCart(sessionId);
  }

  async removeItem(sessionId: string, itemId: number) {
    await this.cartRepo.delete({ id: itemId, sessionId });
    return this.getCart(sessionId);
  }

  async clearCart(sessionId: string) {
    await this.cartRepo.delete({ sessionId });
    return { items: [], cartCount: 0, cartTotal: 0 };
  }
}
