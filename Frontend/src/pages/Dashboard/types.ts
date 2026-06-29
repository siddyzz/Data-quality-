export interface Connection {
  id: number;
  status: string;
  type: string;
  filename: string;
}

export interface Config {
  connectionId: string;
  database: string;
  objectname: string;
  attribute: string;
}

export interface ChartTwoState {
  series: {
    name: string;
    data: number[];
  }[];
  categories: string[];
}
