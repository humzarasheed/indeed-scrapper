import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, OneToMany } from 'typeorm';
import { Company } from './Company';
import { JobKeyword } from './JobKeyword';

@Entity()
export class Job {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    title: string;

    @Column()
    location: string;

    @Column()
    jobMeta: string;

    @Column()
    jobLink: string;

    @Column()
    jobApplyLink: string;

    @Column({ type: 'text' })
    description: string;

    @ManyToOne(() => Company, (company) => company.jobs)
    company: Company;

    @OneToMany(() => JobKeyword, (keyword) => keyword.job)
    keywords: JobKeyword[];
}
