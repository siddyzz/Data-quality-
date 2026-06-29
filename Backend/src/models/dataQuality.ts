import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";

@Entity({ name: "DataQuality" })
export class DataQuality {
  @PrimaryGeneratedColumn()
  id: number | undefined;

  @Column({ name: "Quality", type: "varchar" }) // Explicitly name the column "Quality"
  quality: string | undefined;
}
//{ schema: "dbo", name: "DataQuality" }
