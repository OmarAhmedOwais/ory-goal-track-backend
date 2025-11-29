import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';

@Entity('goals')
export class Goal {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column('text')
  description: string;

  @Column()
  deadline: string; // ISO Date

  @Column({ default: false })
  isPublic: boolean;

  @ManyToOne(() => Goal, (goal) => goal.id, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'parentId' })
  parent?: Goal;

  @Column({ nullable: true })
  parentId: string | null;

  @OneToMany(() => Goal, (goal) => goal.parent)
  children: Goal[];

  @Column({ type: 'int', default: 0 })
  order: number;

  @Column({ nullable: true })
  publicId?: string;

  @Column()
  ownerId: string;
}
