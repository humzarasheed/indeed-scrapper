import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity()
export class JobLink {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ unique: true })
    link: string;

    @Column({ type: 'boolean', default: false, nullable: true })
    isFetched: boolean;

    @CreateDateColumn()
    created_at: Date;
}
