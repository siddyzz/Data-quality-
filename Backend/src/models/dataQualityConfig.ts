import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";
import { ManyToOne, OneToMany, JoinColumn } from "typeorm";
import { Connection } from "./connection";
import { DataValidationConfig } from "./DataValidationConfig";
import { DataValidityResult } from "./dataValidityResult";
import { UniquenessDistributionResult } from "./UniquenessDistributionResult";
import { CompletenessResult } from "./CompletenessResult";

@Entity({ name: "dataqualityconfig" })
export class DataQualityConfig {
  @PrimaryGeneratedColumn({ name: "id" })
  id: number | undefined;
  @Column({ name: "DataQualityId", type: "int" })
  dataQualityId: number | undefined;
  @Column({ name: "ConnectionId", type: "int" })
  connectionId: number | undefined;
  @Column({ name: "Database", type: "varchar" })
  database: string | undefined;
  @Column({ name: "Objectname", type: "varchar" })
  objectname: string | undefined;
  @Column({ name: "Attribute", type: "varchar" })
  attribute: string | undefined;
  @Column({ type: "varchar", length: 20, nullable: true })
  severity?: string | undefined;


  @ManyToOne(() => Connection, (connection) => connection.dataQualityConfigs)
  @JoinColumn({ name: "ConnectionId" })
  connection: Connection | undefined;

  @OneToMany(() => DataValidationConfig, (dvc) => dvc.dataQualityConfig)
  validationConfigs: DataValidationConfig[] | undefined;

  @OneToMany(() => DataValidityResult, (dvr) => dvr.dataQualityConfig)
  validationResults: DataValidityResult[] | undefined;

  @OneToMany(() => UniquenessDistributionResult, (udr) => udr.dataQualityConfig)
  uniquenessDistributionResults: UniquenessDistributionResult[] | undefined;

  @OneToMany(() => CompletenessResult, (cr) => cr.dataQualityConfig)
  completenessResults: CompletenessResult[] | undefined;
}
