import {
  Column,
  CreateDateColumn,
  Entity,
  JoinTable,
  ManyToMany,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Category } from './category.entity';

export type BadgeTone = 'brand' | 'dark' | 'green';
export type ProductCat = 'camera' | 'lens' | 'audio' | 'lighting' | 'support';

export interface ProductVariant {
  label: string;
  labelEn?: string;
  price: number;
}

export interface ProductHighlight {
  icon: string;
  title: string;
  titleEn?: string;
  desc: string;
  descEn?: string;
}

export interface ProductSpec {
  label: string;
  labelEn?: string;
  value: string;
  valueEn?: string;
  isLatin?: boolean;
  isNum?: boolean;
}

export interface ProductBoxItem {
  icon: string;
  label: string;
  labelEn?: string;
}

@Entity('products')
export class Product {
  @PrimaryColumn()
  id: string;

  @Column()
  brand: string;

  @Column()
  name: string;

  @Column({ type: 'varchar', nullable: true })
  nameEn: string | null;

  @Column()
  short: string;

  @Column({ type: 'varchar', nullable: true })
  shortEn: string | null;

  @Column({ type: 'int', nullable: true })
  price: number | null;

  @Column({ type: 'int', nullable: true })
  old: number | null;

  @Column({ type: 'varchar', length: 32 })
  cat: ProductCat;

  @Column({ type: 'varchar', length: 64, nullable: true })
  badge: string | null;

  @Column({ type: 'varchar', length: 64, nullable: true })
  badgeEn: string | null;

  @Column({ type: 'varchar', length: 16, nullable: true })
  badgeTone: BadgeTone | null;

  @Column({ type: 'float', default: 4.8 })
  rating: number;

  @Column({ type: 'int', default: 24 })
  reviewsCount: number;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  tags: string[];

  @Column({ type: 'jsonb', default: () => "'[]'" })
  tagsEn: string[];

  @Column({ type: 'jsonb', default: () => "'[]'" })
  subCategories: string[];

  @Column({ type: 'text' })
  img: string;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  gallery: string[];

  @Column({ type: 'varchar', length: 16, nullable: true })
  fit: 'contain' | 'cover' | null;

  @Column({ default: true })
  inStock: boolean;

  @Column({ default: true })
  inShowroom: boolean;

  @Column({ default: false })
  isBestSeller: boolean;

  @Column({ type: 'int', default: 100 })
  bestSellerOrder: number;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  variants: ProductVariant[];

  @Column({ type: 'jsonb', default: () => "'[]'" })
  highlights: ProductHighlight[];

  @Column({ type: 'jsonb', default: () => "'[]'" })
  specs: ProductSpec[];

  @Column({ type: 'jsonb', default: () => "'[]'" })
  boxItems: ProductBoxItem[];

  @Column({ type: 'text', nullable: true })
  shippingText: string | null;

  @Column({ type: 'text', nullable: true })
  shippingTextEn: string | null;

  @Column({ type: 'text', nullable: true })
  warrantyText: string | null;

  @Column({ type: 'text', nullable: true })
  warrantyTextEn: string | null;

  @ManyToMany(() => Category, (category) => category.products, { cascade: false })
  @JoinTable({
    name: 'product_categories',
    joinColumn: { name: 'product_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'category_key', referencedColumnName: 'key' },
  })
  categories: Category[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
