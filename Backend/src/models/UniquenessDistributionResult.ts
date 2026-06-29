import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { DataQualityConfig } from "./dataQualityConfig";

@Entity({ name: "uniqueness_distribution_result" })
export class UniquenessDistributionResult {
  @PrimaryGeneratedColumn()
  id: number | undefined;

  @Column({ name: "DataQualityConfigId", type: "int" })
  dataQualityConfigId: number | undefined;

  @Column({ name: "value", type: "varchar", length: 255 })
  value: string | undefined;

  @Column({ name: "count", type: "int" })
  count: number | undefined;

  @Column({ name: "percentage", type: "decimal", precision: 5, scale: 2 })
  percentage: string | undefined; // Use string because decimal is mapped to string to avoid precision issues

  @Column({ name: "ranTime", type: "datetime" })
  ranTime: Date | undefined;

  // Relation with DataQualityConfig
  @ManyToOne(
    () => DataQualityConfig,
    (dqc) => dqc.uniquenessDistributionResults
  )
  @JoinColumn({ name: "DataQualityConfigId" })
  dataQualityConfig: DataQualityConfig | undefined;
}
