import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository, SelectQueryBuilder } from 'typeorm';
import { Category, Product, ProductCat } from '../../entities';

export interface ProductQuery {
  collection?: string;
  cat?: ProductCat | 'all';
  chip?: string;
  brands?: string;
  maxPrice?: number;
  minRating?: number;
  inShowroom?: boolean;
  search?: string;
  sort?: 'pop' | 'asc' | 'desc' | 'rate';
  page?: number;
  limit?: number;
}

const CHIP_SYNONYMS: Record<string, string[]> = {
  'إضاءة LED': ['led'],
  'إضاءة RGB': ['rgb'],
  'رينج لايت': ['رينج لايت', 'ring light', 'ring'],
  'سوفت بوكس': ['سوفت بوكس', 'softbox'],
  'ترايبود': ['ترايبود', 'tripod'],
  'مونوبود': ['مونوبود', 'monopod'],
  'جيمبل': ['جيمبل', 'gimbal'],
  'شوتجان': ['شوتجان', 'shotgun'],
  'بودكاست': ['بودكاست', 'podcast'],
  'مايكات لاسلكية': ['لاسلكي', 'wireless', '2.4ghz', 'lark', 'movelink', 'mic'],
  'مايكات للموبايل': ['للموبايل', 'موبايل', 'iphone', 'android', 'lightning'],
  'حوامل': ['حامل', 'حوامل', 'tripod', 'stand', 'holder'],
  'فلاتر وعدسات': ['فلتر', 'فلاتر', 'عدسة', 'عدسات', 'filter', 'lens'],
  'إكسسوارات الكاميرا': ['إكسسوار', 'للكاميرات', 'accessory'],
  'باقات': ['باقة', 'باقات', 'هدية', 'bundle', 'kit'],
  'أسعار مميزة': ['سعر مميز', 'أسعار مميزة'],
};

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product) private readonly productRepo: Repository<Product>,
    @InjectRepository(Category) private readonly categoryRepo: Repository<Category>,
  ) {}

  async findAll(query: ProductQuery) {
    const baseQb = this.productRepo.createQueryBuilder('p');

    if (query.collection) {
      baseQb.innerJoin('p.categories', 'c', 'c.key = :collection', {
        collection: query.collection,
      });
    }

    if (query.cat && query.cat !== 'all') {
      baseQb.andWhere('p.cat = :cat', { cat: query.cat });
    }

    // Fetch all items in this collection/cat first to compute brand facets & totalInCollection
    const collectionItems = await baseQb.clone().getMany();
    const brandCountsMap = new Map<string, number>();
    for (const item of collectionItems) {
      brandCountsMap.set(item.brand, (brandCountsMap.get(item.brand) || 0) + 1);
    }
    const availableBrands = Array.from(brandCountsMap.entries()).map(([name, count]) => ({
      name,
      count,
    }));

    const qb = baseQb.clone();

    if (query.brands) {
      const brandList = query.brands
        .split(',')
        .map((b) => b.trim())
        .filter(Boolean);
      if (brandList.length > 0) {
        qb.andWhere('p.brand IN (:...brandList)', { brandList });
      }
    }

    if (query.maxPrice !== undefined && !Number.isNaN(query.maxPrice)) {
      qb.andWhere('(p.price IS NULL OR p.price <= :maxPrice)', { maxPrice: query.maxPrice });
    }

    if (query.minRating !== undefined && !Number.isNaN(query.minRating) && query.minRating > 0) {
      qb.andWhere('p.rating >= :minRating', { minRating: query.minRating });
    }

    if (query.inShowroom === true) {
      qb.andWhere('p.inShowroom = true');
    }

    if (query.chip && query.chip.trim() && query.chip.trim() !== 'الكل') {
      this.applyChipFilter(qb, query.chip.trim());
    }

    if (query.search && query.search.trim()) {
      const s = `%${query.search.trim().toLowerCase()}%`;
      qb.andWhere(
        `(LOWER(p.name) LIKE :s OR LOWER(COALESCE(p."nameEn", '')) LIKE :s OR LOWER(p.short) LIKE :s OR LOWER(COALESCE(p."shortEn", '')) LIKE :s OR LOWER(p.brand) LIKE :s OR LOWER(CAST(p.tags AS TEXT)) LIKE :s OR LOWER(CAST(p."tagsEn" AS TEXT)) LIKE :s)`,
        { s },
      );
    }

    switch (query.sort) {
      case 'asc':
        qb.orderBy('p.price', 'ASC', 'NULLS LAST');
        break;
      case 'desc':
        qb.orderBy('p.price', 'DESC', 'NULLS LAST');
        break;
      case 'rate':
        qb.orderBy('p.rating', 'DESC').addOrderBy('p.reviewsCount', 'DESC');
        break;
      default:
        qb.orderBy('p.isBestSeller', 'DESC')
          .addOrderBy('p.bestSellerOrder', 'ASC')
          .addOrderBy('p.rating', 'DESC');
        break;
    }

    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 24));
    qb.leftJoinAndSelect('p.categories', 'prodCat');
    qb.skip((page - 1) * limit).take(limit);

    const [items, total] = await qb.getManyAndCount();

    return {
      items,
      total,
      totalInCollection: collectionItems.length,
      availableBrands,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    };
  }

  private applyChipFilter(qb: SelectQueryBuilder<Product>, rawChip: string) {
    const terms = Array.from(
      new Set([rawChip.toLowerCase(), ...(CHIP_SYNONYMS[rawChip] || []).map((t) => t.toLowerCase())]),
    );

    const fallbackConditions: string[] = [];
    const params: Record<string, string> = {
      chipJson: JSON.stringify([rawChip]),
    };

    terms.forEach((term, idx) => {
      const key = `chipTerm${idx}`;
      params[key] = `%${term}%`;
      fallbackConditions.push(
        `LOWER(p.name) LIKE :${key} OR LOWER(p.short) LIKE :${key} OR LOWER(p.brand) LIKE :${key} OR LOWER(COALESCE(p.badge, '')) LIKE :${key} OR LOWER(CAST(p.tags AS TEXT)) LIKE :${key} OR LOWER(CAST(p.specs AS TEXT)) LIKE :${key}`,
      );
    });

    if (rawChip === 'كاميرات ميرورليس') {
      fallbackConditions.push(`p.cat = 'camera'`);
    } else if (rawChip === 'عدسات زووم') {
      fallbackConditions.push(
        `(p.cat = 'lens' AND (p.name LIKE '%-%' OR LOWER(p.name) LIKE '%zoom%' OR LOWER(p.name) LIKE '%زووم%'))`,
      );
    } else if (rawChip === 'عدسات ثابتة') {
      fallbackConditions.push(`(p.cat = 'lens' AND p.name NOT LIKE '%-%')`);
    } else if (rawChip === 'خصومات') {
      fallbackConditions.push(`p.old IS NOT NULL`);
    }

    qb.andWhere(
      `(p."subCategories" @> CAST(:chipJson AS jsonb) OR (jsonb_array_length(p."subCategories") = 0 AND (${fallbackConditions.join(' OR ')})))`,
      params,
    );
  }

  async findBestSellers(cat?: string) {
    if (!cat || cat === 'all') {
      return this.productRepo.find({
        where: { isBestSeller: true },
        order: { bestSellerOrder: 'ASC' },
      });
    }
    return this.productRepo.find({
      where: { cat: cat as ProductCat },
      order: { isBestSeller: 'DESC', bestSellerOrder: 'ASC', rating: 'DESC' },
    });
  }

  async findOne(id: string) {
    const product = await this.productRepo.findOne({
      where: { id },
      relations: ['categories'],
    });
    if (!product) {
      throw new NotFoundException(`Product "${id}" not found`);
    }
    const related = await this.productRepo
      .createQueryBuilder('p')
      .where('p.cat = :cat AND p.id != :id', { cat: product.cat, id: product.id })
      .orderBy('p.isBestSeller', 'DESC')
      .addOrderBy('p.rating', 'DESC')
      .take(6)
      .getMany();

    return { ...product, related };
  }

  async create(dto: Partial<Product> & { categoryKeys?: string[] }) {
    const { categoryKeys, ...fields } = dto;
    const product = this.productRepo.create(fields);
    if (categoryKeys?.length) {
      product.categories = await this.categoryRepo.findBy({ key: In(categoryKeys) });
    }
    return this.productRepo.save(product);
  }

  async update(id: string, dto: Partial<Product> & { categoryKeys?: string[] }) {
    const product = await this.productRepo.findOne({ where: { id }, relations: ['categories'] });
    if (!product) throw new NotFoundException(`Product "${id}" not found`);
    const { categoryKeys, id: _ignore, ...fields } = dto;
    Object.assign(product, fields);
    if (categoryKeys !== undefined) {
      product.categories = categoryKeys.length
        ? await this.categoryRepo.findBy({ key: In(categoryKeys) })
        : [];
    }
    return this.productRepo.save(product);
  }

  async remove(id: string) {
    const res = await this.productRepo.delete({ id });
    if (!res.affected) throw new NotFoundException(`Product "${id}" not found`);
    return { deleted: true };
  }
}
