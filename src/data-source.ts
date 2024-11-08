import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { Job } from './entities/Job';
import { Company } from './entities/Company';
import dotenv from 'dotenv';

dotenv.config();

export const AppDataSource = new DataSource({
    type: 'postgres',
    host: 'localhost',
    port: 5432,
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: 'indeed_jobs',
    synchronize: true,
    logging: false,
    entities: [Job, Company],
    subscribers: [],
    migrations: [],
});
