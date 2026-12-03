import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Order } from './order.entity';

@Entity('order_items')
export class OrderItem {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Order, (order) => order.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'orderId' })
  order: Order;

  @Column()
  orderId: number;

  @Column()
  productId: string;

  @Column()
  productName: string;

  @Column({ type: 'varchar', length: 120, nullable: true })
  variant: string | null;

  @Column({ type: 'int' })
  qty: number;

  @Column({ type: 'int' })
  unitPrice: number;
}
