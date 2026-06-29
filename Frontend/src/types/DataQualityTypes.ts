
export interface AttributeStats {
  Attribute: string;
  ConnectionId?: number;
  DataQualityId?: number;
  Objectname?: string;
  id?: number;
  min_date?: string;
  max_date?: string;
  expected_days?: number;
  actual_days?: number;
  missing_days?: number;
  missing_days_values?: string;
  missing_percentage?: string | null;
  invalid_count?: number | null;
  invalid_percentage?: number | null;
  valid_percentage?: number | null;
  total_count?: number | null;
}
