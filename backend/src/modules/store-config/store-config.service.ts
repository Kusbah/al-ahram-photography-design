import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Brand, Category, Product, StoreConfig } from '../../entities';

@Injectable()
export class StoreConfigService {
  constructor(
    @InjectRepository(StoreConfig) private readonly configRepo: Repository<StoreConfig>,
    @InjectRepository(Brand) private readonly brandRepo: Repository<Brand>,
    @InjectRepository(Category) private readonly categoryRepo: Repository<Category>,
    @InjectRepository(Product) private readonly productRepo: Repository<Product>,
  ) {}

  async getConfig(): Promise<StoreConfig> {
    const config = await this.configRepo.findOne({ where: {}, order: { id: 'ASC' } });
    if (!config) {
      throw new NotFoundException('Store config not initialized');
    }
    return config;
  }

  async getBootstrap() {
    const [config, brands, categories, bestSellers] = await Promise.all([
      this.getConfig(),
      this.brandRepo.find({ where: { isActive: true }, order: { sortOrder: 'ASC', name: 'ASC' } }),
      this.categoryRepo.find({ order: { sortOrder: 'ASC' } }),
      this.productRepo.find({
        where: { isBestSeller: true },
        order: { bestSellerOrder: 'ASC' },
      }),
    ]);

    return {
      config,
      brands: brands.map((b) => b.name),
      categories: categories.filter((c) => c.showOnHome),
      collections: categories.reduce<Record<string, Category>>((acc, c) => {
        acc[c.key] = c;
        return acc;
      }, {}),
      bestSellers,
    };
  }

  async updateConfig(patch: Partial<StoreConfig>): Promise<StoreConfig> {
    const config = await this.getConfig();
    const { id: _ignore, updatedAt: _ignoreDate, ...safePatch } = patch;
    Object.assign(config, safePatch);
    return this.configRepo.save(config);
  }
}
