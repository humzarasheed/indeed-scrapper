import { Entity, Column, PrimaryGeneratedColumn, ManyToOne } from 'typeorm';
import { Job } from './Job';

@Entity()
export class JobKeyword {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    keyword: string;

    @Column()
    count: number;

    @ManyToOne(() => Job, (job) => job.keywords)
    job: Job;
}