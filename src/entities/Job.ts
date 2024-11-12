import { Entity, Column, PrimaryGeneratedColumn, ManyToOne } from 'typeorm';
import { Company } from './Company';

@Entity()
export class Job {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    title: string;

    @Column()
    location: string;

    @Column()
    salary: string;

    @Column()
    jobApplyLink: string;

    @Column({ type: 'text' })
    description: string;

    @ManyToOne(() => Company, (company) => company.jobs)
    company: Company;
}
