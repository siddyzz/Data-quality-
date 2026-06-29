import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";
import { ManyToOne, JoinColumn } from "typeorm";
import { DataQualityConfig } from "./dataQualityConfig";
import { DataValidationConfig } from "./DataValidationConfig";

@Entity({ name: "datavalidity_result" })
export class DataValidityResult {
  @PrimaryGeneratedColumn()
  id: number | undefined;

  @Column({ name: "dataqualityconfig_id", type: "int" })
  dataqualityconfig_id: number | undefined;

  @Column({ name: "dataqualityconfig_validation_id", type: "int" })
  dataqualityconfig_validation_id: number | undefined;

  @Column({ name: "ran_time", type: "datetime" })
  ran_time: Date | undefined;

  @Column({ name: "count_of_invalid_values", type: "int" })
  count_of_invalid_values: number | undefined;

  @Column({ name: "invalid_values", type: "text" })
  invalid_values: string | undefined;
  @ManyToOne(() => DataQualityConfig, (dqc) => dqc.validationResults)
  @JoinColumn({ name: "dataqualityconfig_id" })
  dataQualityConfig: DataQualityConfig | undefined;

  @ManyToOne(() => DataValidationConfig, (dvc) => dvc.validationResults)
  @JoinColumn({ name: "dataqualityconfig_validation_id" })
  validationConfig: DataValidationConfig | undefined;
}
