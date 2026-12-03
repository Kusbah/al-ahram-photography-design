import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { AdminUser, Brand, Category, Product, StoreConfig } from '../entities';
import { SEED_BRANDS, SEED_CATEGORIES, SEED_PRODUCTS, SEED_STORE_CONFIG } from './seed-data';

@Injectable()
export class SeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    private readonly config: ConfigService,
    @InjectRepository(StoreConfig) private readonly storeConfigRepo: Repository<StoreConfig>,
    @InjectRepository(Brand) private readonly brandRepo: Repository<Brand>,
    @InjectRepository(Category) private readonly categoryRepo: Repository<Category>,
    @InjectRepository(Product) private readonly productRepo: Repository<Product>,
    @InjectRepository(AdminUser) private readonly adminRepo: Repository<AdminUser>,
  ) {}

  async onApplicationBootstrap() {
    await this.seedAll();
  }

  async seedAll() {
    // 1. Admin User
    const adminEmail = this.config.get<string>('ADMIN_EMAIL', 'admin');
    const adminPassword = this.config.get<string>('ADMIN_PASSWORD', 'admin');
    const existingAdmin = await this.adminRepo.findOne({ where: { email: adminEmail } });
    if (!existingAdmin) {
      const passwordHash = await bcrypt.hash(adminPassword, 10);
      await this.adminRepo.save(
        this.adminRepo.create({
          email: adminEmail,
          passwordHash,
          name: 'Al Ahram Admin',
        }),
      );
      this.logger.log(`Seeded admin account: ${adminEmail}`);
    }

    // 2. Store Config
    const configCount = await this.storeConfigRepo.count();
    if (configCount === 0) {
      await this.storeConfigRepo.save(this.storeConfigRepo.create(SEED_STORE_CONFIG));
      this.logger.log('Seeded store_config');
    }

    // 3. Brands
    const brandCount = await this.brandRepo.count();
    if (brandCount === 0) {
      const brands = SEED_BRANDS.map((name, idx) =>
        this.brandRepo.create({
          name,
          slug: name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, ''),
          sortOrder: idx + 1,
          isActive: true,
        }),
      );
      await this.brandRepo.save(brands);
      this.logger.log(`Seeded ${brands.length} brands`);
    }

    // 4. Categories
    const categoryCount = await this.categoryRepo.count();
    if (categoryCount === 0) {
      const categories = SEED_CATEGORIES.map(({ productIds: _omit, ...cat }) =>
        this.categoryRepo.create(cat),
      );
      await this.categoryRepo.save(categories);
      this.logger.log(`Seeded ${categories.length} categories`);
    }

    // 5. Products & Category Relations
    const productCount = await this.productRepo.count();
    if (productCount === 0) {
      const allCategories = await this.categoryRepo.find();
      const categoryByKey = new Map(allCategories.map((c) => [c.key, c]));

      const productCategoryMap = new Map<string, Category[]>();
      for (const catDef of SEED_CATEGORIES) {
        const catEntity = categoryByKey.get(catDef.key);
        if (!catEntity) continue;
        for (const pid of catDef.productIds) {
          const list = productCategoryMap.get(pid) || [];
          list.push(catEntity);
          productCategoryMap.set(pid, list);
        }
      }

      for (const p of SEED_PRODUCTS) {
        const entity = this.productRepo.create({
          ...p,
          categories: productCategoryMap.get(p.id) || [],
        });
        await this.productRepo.save(entity);
      }
      this.logger.log(`Seeded ${SEED_PRODUCTS.length} products with category mappings`);
    }
  }
}
