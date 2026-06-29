import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class UniqueCounts {
  @PrimaryGeneratedColumn()
  id: number | undefined;

  @Column({ name: "DataQualityConfigId", type: "int" })
  DataQualityConfigId: number | undefined;

  @Column({ name: "UniqueCount", type: "int" })
  UniqueCount: number | undefined;
}
