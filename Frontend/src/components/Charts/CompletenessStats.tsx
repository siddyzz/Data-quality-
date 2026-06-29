import React, { useEffect, useMemo, useState } from "react";
import ReactApexChart from "react-apexcharts";
import { ApexOptions } from "apexcharts";
import CompletenessChart from "./CompletenessChart";
import { AttributeStats } from "../../types/DataQualityTypes";

interface Config {
  connectionId: string;
  database: string;
  objectname: string;
  attribute: string;
}

interface CompletenessStatsProps {
  xAxisTitle: string;
  missingPercentage?: string;
  completenessSummary?: {
    expected_days?: number;
    actual_days?: number;
    missing_days?: number;
  };
  minDate: string;
  maxDate: string;
  attributes: AttributeStats[]; // summary attributes
  newConfig: Config;
  setNewConfig: React.Dispatch<React.SetStateAction<Config>>;
  isChartLoaded: boolean;
  completenessData: any[]; // first attribute data
  filteredCompleteness: any[];
  firstAttribute: string;
  highlightAttribute?: string | null; 
  state: any;
  tooltipData: Record<string, Record<string, string[]>>;
  onDataPointClick: (attribute: string, month: string, dates: string[]) => void;
}

const CompletenessStats: React.FC<CompletenessStatsProps> = ({
  xAxisTitle,
  completenessSummary,
  minDate,
  maxDate,
  attributes,
  newConfig,
  completenessData,
  isChartLoaded,
  firstAttribute,
  state,
  tooltipData,
  onDataPointClick,
   highlightAttribute, 
}) => {
  
  const summaryData = useMemo(() => {
    const grouped: Record<string, any> = {};

    (completenessData || []).forEach((rec) => {
      const attr = rec.Attribute;
      if (!grouped[attr]) grouped[attr] = { ...rec };
      else {
        grouped[attr].min_date =
          new Date(rec.min_date) < new Date(grouped[attr].min_date)
            ? rec.min_date
            : grouped[attr].min_date;

        grouped[attr].max_date =
          new Date(rec.max_date) > new Date(grouped[attr].max_date)
            ? rec.max_date
            : grouped[attr].max_date;

        grouped[attr].missing_percentage =
          parseFloat(rec.missing_percentage) >
          parseFloat(grouped[attr].missing_percentage)
            ? rec.missing_percentage
            : grouped[attr].missing_percentage;
      }
    });

    return grouped;
  }, [completenessData]);

  const selectedAttribute = firstAttribute;
  const selectedSummary =
    summaryData[selectedAttribute] || completenessData[0] || null;

 const missing = Number(
  parseFloat(selectedSummary?.missing_percentage ?? "0").toFixed(2)
);

const completeness = Number(
  parseFloat(selectedSummary?.valid_percentage ?? "0").toFixed(2)
);


  
  const [donutReady, setDonutReady] = useState(false);
  useEffect(() => {
    setDonutReady(false);
    const t = setTimeout(() => setDonutReady(true), 90);
    return () => clearTimeout(t);
  }, [firstAttribute, completenessData, missing]);

 
  const largeDonutOptions: ApexOptions = {
    chart: {
      type: "radialBar",
      toolbar: { show: false },
      sparkline: { enabled: true },
    },
    plotOptions: {
      radialBar: {
        hollow: { size: "40%" },
        track: { background: "#f01818ff" },
        dataLabels: {
          name: { show: false },
          value: {
            fontSize: "18px",
            fontWeight: 700,
            formatter: (val) => `${val}%`,
          },
        },
      },
    },
    colors: ["#3b8fe3ff"],
    legend: { show: false },
  };


  const formatDate = (d: string) => {
    if (!d) return "N/A";
    const dt = new Date(d);
    return isNaN(dt.getTime()) ? "N/A" : dt.toISOString().split("T")[0];
  };

 
  const barSeries = [
    {
      name: "Completeness %",
      data: attributes.map((a) => a.valid_percentage ?? 0),
    },
  ];

  const barOptions: ApexOptions = {
    chart: {
      type: "bar",
      toolbar: { show: false },
    },
    plotOptions: {
      bar: {
        horizontal: true,
        barHeight: "25%",
        borderRadius: 2,
      },
    },
    dataLabels: {
      enabled: true,
      formatter: (val) => `${val}%`,
    },
    xaxis: {
      categories: attributes.map((a) => a.Attribute),
      max: 100,
    },
   colors: [
  function ({ dataPointIndex }: { dataPointIndex: number }) {
    const attr = attributes[dataPointIndex]?.Attribute;

    return highlightAttribute &&
      attr?.toLowerCase() === highlightAttribute.toLowerCase()
      ? "#fe9a49ff" // highlighted blue
      : "#bd81fd"; // normal violet
  }
],


    tooltip: {
      y: {
        formatter: (val) => `${val}%`,
      },
    },
    legend: { show: false },
  };

  return (
    <>
      <div className="grid grid-cols-3 gap-3 mt-4">
    
        <div className="bg-white rounded-lg shadow p-2 border flex flex-col items-center">
          <div className="bg-gray-50 p-3 rounded-lg shadow-inner w-65 mb-3 mt-2 text-sm">
            <span className="font-semibold text-gray-800 text-[15px] mb-2">
              Completeness Score
            </span>

            <div className="flex justify-between">
              <span>Expected Days:</span>
              <span>{completenessSummary?.expected_days ?? "No data"}</span>
            </div>

            <div className="flex justify-between">
              <span>Missing Days:</span>
              <span className="text-red-600">
                {completenessSummary?.missing_days ?? "No data"}
              </span>
            </div>

            <div className="flex justify-between mt-2 text-xs text-gray-500">
              <span>Min: {formatDate(selectedSummary?.min_date || minDate)}</span>
              <span>Max: {formatDate(selectedSummary?.max_date || maxDate)}</span>
            </div>
          </div>

          {/* DONUT */}
          <div className="flex flex-col items-center gap-2">
            <h3 className="text-[15px] font-semibold">
              Overall Completeness
            </h3>

            {donutReady ? (
              <ReactApexChart
                options={largeDonutOptions}
                series={[completeness]}
                type="radialBar"
                height={160}
                width={160}
              />
            ) : (
              <div className="text-gray-400 text-xs">Loading…</div>
            )}

            {/* LABELS */}
            <div className="flex flex-col mt-2">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 bg-blue-500 rounded-full" />
                <span className="text-xs">
                  Completeness % ({completeness.toFixed(2)}%)
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="w-3 h-3 bg-red-500 rounded-full" />
                <span className="text-xs">
                  Missing % ({missing.toFixed(2)}%)
                </span>
              </div>
            </div>
          </div>
        </div>

      
        <div className="col-span-2 bg-white rounded-lg shadow p-2 border">
          <div className="mt-5">
            <CompletenessChart
              state={state}
              xAxisTitle={xAxisTitle}
              tooltipData={tooltipData}
              onDataPointClick={onDataPointClick}
              isChartLoaded={isChartLoaded}
            />
          </div>
        </div>
      </div>

   
      <div className="bg-white rounded-lg shadow p-2 border mt-3">
        <h3 className="text-[15px] font-semibold text-gray-700  mb-2">
          Completeness Summary
        </h3>

        {attributes.length === 0 ? (
          <div className="text-center py-6 text-gray-500">
            No summary attributes
          </div>
        ) : (
          <ReactApexChart
            type="bar"
            height={250}
            options={barOptions}
            series={barSeries}
          />
        )}
      </div>
    </>
  );
};

export default CompletenessStats;
