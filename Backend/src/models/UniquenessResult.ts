import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";

@Entity("uniqueness_result")
export class UniquenessResult {
  @PrimaryGeneratedColumn()
  id: number | undefined;

  @Column({ name: "dataqualityconfig_id", type: "int" })
  dataQualityConfigId: number | undefined;

  @Column({ name: "UniqueCount", type: "bigint" })
  uniqueCount: number | undefined;

  @Column({ name: "totalCount", type: "bigint", nullable: true })
  totalCount: number | undefined;

  @Column({ name: "ranTime", type: "datetime", nullable: true })
  ranTime: Date | undefined;
}
