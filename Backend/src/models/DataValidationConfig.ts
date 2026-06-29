import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from "typeorm";
import { DataQualityConfig } from "./dataQualityConfig";
import { DataValidityType } from "./DataValidityType";
import { DataValidityResult } from "./dataValidityResult";

@Entity("datavalidity_validation_config")
export class DataValidationConfig {
  @PrimaryGeneratedColumn()
  id: number | undefined;

  @Column({ name: "dataqualityconfig_id", type: "int" })
  dataqualityconfig_id: number | undefined;

  @Column({ name: "validation_id", type: "int" })
  validation_id: number | undefined;

  @Column({ name: "validation_params", type: "json", nullable: true })
  validation_params?: Record<string, unknown>;

  @Column({ name: "is_active", type: "tinyint", default: 1 })
  is_active?: number;

  @Column({ name: "rule_name", type: "varchar", length: 255 })
  rule_name?: string;






  @CreateDateColumn({ name: "created_at", type: "timestamp" })
  created_at?: Date;

  @ManyToOne(() => DataQualityConfig, (dqc) => dqc.validationConfigs)
  @JoinColumn({ name: "dataqualityconfig_id" })
  dataQualityConfig: DataQualityConfig | undefined;

  @ManyToOne(() => DataValidityType, (vt) => vt.validationConfigs)
  @JoinColumn({ name: "validation_id" })
  validationType: DataValidityType | undefined;

  @OneToMany(() => DataValidityResult, (dvr) => dvr.validationConfig)
  validationResults: DataValidityResult[] | undefined;
}
