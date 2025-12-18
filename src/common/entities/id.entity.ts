import { BaseEntity, PrimaryGeneratedColumn } from 'typeorm';

export abstract class IdEntity extends BaseEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;
}
