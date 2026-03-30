import { Entity, PrimaryColumn, Column } from 'typeorm';

@Entity('integrations')
export class Integration {
  @PrimaryColumn()
  name: string;

  @Column({ type: 'text' })
  value: string;
}
