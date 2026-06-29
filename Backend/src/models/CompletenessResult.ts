import { Entity, Column, PrimaryColumn, ManyToOne, JoinColumn } from "typeorm";
import { DataQualityConfig } from "./dataQualityConfig";

@Entity({ name: "completeness_result" })
export class CompletenessResult {
  @PrimaryColumn({ name: "dataqualityconfig_id", type: "int" })
  dataqualityconfig_id: number | undefined;

  @Column({ name: "min_date", type: "date" })
  min_date: string | undefined;

  @Column({ name: "max_date", type: "date" })
  max_date: string | undefined;

  @Column({ name: "expected_days", type: "int" })
  expected_days: number | undefined;

  @Column({ name: "actual_days", type: "int" })
  actual_days: number | undefined;

  @Column({ name: "missing_days", type: "int" })
  missing_days: number | undefined;
  @Column({ name: "invalid_count", type: "int" })
  invalid_count: number | undefined;
  @Column({
    name: "missing_percentage",
    type: "decimal",
    precision: 5,
    scale: 2,
  })
  missing_percentage: number | undefined;

  @Column({ name: "missing_days_values", type: "text" })
  missing_days_values: string | undefined;

  @Column({ name: "ran_time", type: "datetime" })
  ran_time: Date | undefined;
  @Column({
    name: "invalid_percentage",
    type: "decimal",
    precision: 5,
    scale: 2,
  })
  invalid_percentage: number | undefined;

  @Column({ name: "valid_percentage", type: "decimal", precision: 5, scale: 2 })
  valid_percentage: number | undefined;
   @Column({ name: "total_count", type: "decimal", precision: 5, scale: 2 })
   total_count: number | undefined;


  @ManyToOne(() => DataQualityConfig, (dqc) => dqc.completenessResults)
  @JoinColumn({ name: "dataqualityconfig_id" })
  dataQualityConfig: DataQualityConfig | undefined;
}
