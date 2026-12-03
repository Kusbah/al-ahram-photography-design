import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SeedService } from './database/seed.service';
import {
  AdminUser,
  Brand,
  CartItem,
  Category,
  Favorite,
  Order,
  OrderItem,
  Product,
  StoreConfig,
  Subscriber,
} from './entities';
import { AuthModule } from './modules/auth/auth.module';
import { BrandsModule } from './modules/brands/brands.module';
import { CartModule } from './modules/cart/cart.module';
import { CategoriesModule } from './modules/categories/categories.module';
import { FavoritesModule } from './modules/favorites/favorites.module';
import { OrdersModule } from './modules/orders/orders.module';
import { ProductsModule } from './modules/products/products.module';
import { StoreConfigModule } from './modules/store-config/store-config.module';
import { SubscribersModule } from './modules/subscribers/subscribers.module';
import { UploadsModule } from './modules/uploads/uploads.module';

const ENTITIES = [
  StoreConfig,
  Brand,
  Category,
  Product,
  CartItem,
  Favorite,
  Order,
  OrderItem,
  Subscriber,
  AdminUser,
];

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST', 'localhost'),
        port: Number(config.get<string>('DB_PORT', '5432')),
        username: config.get<string>('DB_USER', 'alahram'),
        password: config.get<string>('DB_PASSWORD', 'alahram_secret'),
        database: config.get<string>('DB_NAME', 'alahram_db'),
        entities: ENTITIES,
        synchronize: true,
      }),
    }),
    TypeOrmModule.forFeature(ENTITIES),
    AuthModule,
    StoreConfigModule,
    BrandsModule,
    CategoriesModule,
    ProductsModule,
    CartModule,
    FavoritesModule,
    OrdersModule,
    SubscribersModule,
    UploadsModule,
  ],
  providers: [SeedService],
})
export class AppModule {}
