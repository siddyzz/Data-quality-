import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";
import { OneToMany } from "typeorm";
import { DataValidationConfig } from "./DataValidationConfig";
@Entity({ name: "datavalidity_validation_type" })
export class DataValidityType {
  @PrimaryGeneratedColumn()
  id: number | undefined;

  @Column({ name: "type", type: "varchar" }) // Explicitly name the column "type"
  type: string | undefined;

  @Column({ name: "pattern", type: "varchar" }) // Explicitly name the column "Description"
  pattern: string | undefined;
  @OneToMany(() => DataValidationConfig, (dvc) => dvc.validationType)
  validationConfigs: DataValidationConfig[] | undefined;
}
