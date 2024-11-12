import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from "typeorm";
import { InternalCompany } from "./InternalCompany";

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  name!: string;

  @Column({ unique: true })
  email!: string;

  @Column()
  password!: string;

  @Column()
  role!: string;

  @ManyToOne(() => InternalCompany, (company) => company.users)
  company!: InternalCompany;
}
