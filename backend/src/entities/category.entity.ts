import { Column, Entity, ManyToMany, PrimaryColumn } from 'typeorm';
import { Product } from './product.entity';

@Entity('categories')
export class Category {
  @PrimaryColumn()
  key: string;

  @Column()
  name: string;

  @Column({ default: '' })
  sub: string;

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

  @Column()
  titlePrefix: string;

  @Column()
  titleAccent: string;

  @Column({ type: 'text', default: '' })
  desc: string;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  chips: string[];

  @ManyToMany(() => Product, (product) => product.categories)
  products: Product[];
}
