import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { OrderItem } from './order-item.entity';

export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  orderNumber: string;

  @Column({ type: 'varchar', length: 120, nullable: true })
  sessionId: string | null;

  @Column({ type: 'varchar', length: 120, nullable: true })
  customerName: string | null;

  @Column({ type: 'varchar', length: 40, nullable: true })
  customerPhone: string | null;

  @Column({ type: 'varchar', length: 200, nullable: true })
  city: string | null;

  @Column({ type: 'varchar', length: 120, nullable: true })
  area: string | null;

  @Column({ type: 'varchar', length: 120, nullable: true })
  subArea: string | null;

  @Column({ type: 'text', nullable: true })
  address: string | null;

  @Column({ type: 'double precision', nullable: true })
  locationLat: number | null;

  @Column({ type: 'double precision', nullable: true })
  locationLng: number | null;

  @Column({ type: 'text', nullable: true })
  locationUrl: string | null;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @Column({ type: 'varchar', length: 32, default: 'whatsapp' })
  channel: string;

  @Column({ type: 'varchar', length: 32, default: 'pending' })
  status: OrderStatus;

  @Column({ type: 'varchar', length: 32, default: 'delivery' })
  deliveryMethod: string;

  @Column({ type: 'varchar', length: 120, nullable: true })
  deliveryZone: string | null;

  @Column({ type: 'int', default: 0 })
  deliveryFee: number;

  @Column({ type: 'int', default: 0 })
  subtotal: number;

  @Column({ type: 'int', default: 0 })
  total: number;

  @OneToMany(() => OrderItem, (item) => item.order, { cascade: true, eager: true })
  items: OrderItem[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
