import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";
import { OneToMany } from "typeorm";
import { DataQualityConfig } from "./dataQualityConfig";
@Entity({ name: "Connection" })
export class Connection {
  @PrimaryGeneratedColumn()
  id: number | undefined;

  @Column({ name: "Filename", type: "varchar" }) // Explicitly name the column "Quality"
  filename: string | undefined;
  @Column({ name: "Type", type: "varchar" }) // Explicitly name the column "Quality"
  type: string | undefined;
  @Column({ name: "source", type: "varchar" }) // Explicitly name the column "Quality"
  status: string | undefined;
  @OneToMany(() => DataQualityConfig, (dqc) => dqc.connection)
  dataQualityConfigs: DataQualityConfig[] | undefined;
}
