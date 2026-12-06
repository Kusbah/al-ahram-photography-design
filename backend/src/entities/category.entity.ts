import { Column, Entity, ManyToMany, PrimaryColumn } from 'typeorm';
import { Product } from './product.entity';

@Entity('categories')
export class Category {
  @PrimaryColumn()
  key: string;

  @Column()
  name: string;

  @Column({ type: 'varchar', nullable: true })
  nameEn: string | null;

  @Column({ default: '' })
  sub: string;

  @Column({ type: 'varchar', nullable: true })
  subEn: string | null;

  @Column({ default: 'category' })
  icon: string;

  @Column({ type: 'int', default: 0 })
  displayCount: number;

  @Column({ default: true })
  showOnHome: boolean;

  @Column({ type: 'int', default: 0 })
  sortOrder: number;

  @Column()
  crumb: string;

  @Column({ type: 'varchar', nullable: true })
  crumbEn: string | null;

  @Column()
  titlePrefix: string;

  @Column({ type: 'varchar', nullable: true })
  titlePrefixEn: string | null;

  @Column()
  titleAccent: string;

  @Column({ type: 'varchar', nullable: true })
  titleAccentEn: string | null;

  @Column({ type: 'text', default: '' })
  desc: string;

  @Column({ type: 'text', nullable: true })
  descEn: string | null;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  chips: string[];

  @Column({ type: 'jsonb', default: () => "'[]'" })
  chipsEn: string[];

  @ManyToMany(() => Product, (product) => product.categories)
  products: Product[];
}
