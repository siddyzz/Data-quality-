import { ApexOptions } from 'apexcharts';
import React from 'react';
import ReactApexChart from 'react-apexcharts';

interface ChartTwoState {
  series: {
    name: string;
    data: number[];
  }[];
  categories: string[];
}

interface CompletenessChartProps {
  state: ChartTwoState;
  xAxisTitle: string;
  tooltipData: Record<string, Record<string, string[]>>;
  onDataPointClick: (attribute: string, month: string, dates: string[]) => void;
  isChartLoaded: boolean;
}

const CompletenessChart: React.FC<CompletenessChartProps> = ({
  state,
  xAxisTitle,
  tooltipData,
  onDataPointClick,
  isChartLoaded,
}) => {
  const options: ApexOptions = {
    colors: ['#3C50E0', '#80CAEE', '#FFA500', '#00C49F', '#FF6384'],
    chart: {
      fontFamily: 'Satoshi, sans-serif',
      type: 'bar',
      height: 500,
      stacked: true,
      toolbar: { show: false },
      zoom: { enabled: false },
      events: {
        dataPointSelection: function (event, chartContext, config) {
          const attribute = state.series[config.seriesIndex].name;
          const month = state.categories[config.dataPointIndex];

          const dates = tooltipData?.[attribute]?.[month] || [];

          const formattedDates = dates.map((d) => new Date(d).toDateString());
          console.log('Selected Dates:', formattedDates);

          onDataPointClick(attribute, month, formattedDates);
        },
      },
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: '15%',
        borderRadius: 2,
        dataLabels: {
          position: 'center', //  show labels inside bar
        },
        distributed: false,
      },
    },

    //  Always show labels + smaller + inside bar
    dataLabels: {
      enabled: true,
      style: {
        fontSize: '8px',
        colors: ['#fff'],
        fontWeight: 600,
      },
      formatter: (val: number) => `${Math.round(val)}d`,
      background: {
        enabled: false, // ensures text doesn't get covered
      },
      dropShadow: {
        enabled: false,
      },
    },
    xaxis: {
      title: {
        text: xAxisTitle,
      },
      categories: state.categories,
      labels: {
        style: { fontSize: '10px' },
      },
    },

    //  Keep Y-axis but only integers (no decimals)
    yaxis: {
      title: {
        text: 'Missing Days',
      },
      labels: {
        formatter: (value: number) => Math.round(value).toString(),
        style: { fontSize: '10px' },
      },
    },
    tooltip: {
      custom: ({ series, seriesIndex, dataPointIndex, w }) => {
        const attr = w.globals.seriesNames[seriesIndex];
        const month = w.globals.labels[dataPointIndex];
        const count = series[seriesIndex][dataPointIndex];
        const dates = tooltipData[attr]?.[month] ?? [];

        const dayList = dates.map((d: string) => new Date(d).getDate()).join(', ');

        // add inline style so the tooltip wraps and stays within max width
        return `
          <div style="
            padding:8px 12px;
            max-width:300px;
            white-space:normal;
            word-wrap:break-word;
          ">
            <div style="font-weight:600; margin-bottom:4px">${month}</div>
            <div style="display:flex; align-items:center; gap:4px">
              <span style="color:${w.globals.colors[seriesIndex]}">●</span>
              Missing Days: <strong>${count}</strong>
            </div>
            <div style="margin-top:4px">
              <span style="font-weight:500">Days:</span> ${dayList || '—'}
            </div>
          </div>
        `;
      },
    },
    noData: {
      text: 'No data found',
      align: 'center',
      verticalAlign: 'middle',
      style: {
        color: '#999',
        fontSize: '16px',
      },
    },
    legend: {
      position: 'top',
      horizontalAlign: 'left',
      fontFamily: 'Satoshi',
      fontWeight: 500,
      fontSize: '14px',
      markers: { radius: 99 },
    },
    fill: { opacity: 1 },
  };

  if (!isChartLoaded) {
    return null;
  }

  return (
    <div>
      <div id="chartTwo" className="-ml-3 -mb-3 mt-2">
        <ReactApexChart
          options={options}
          series={state.series}
          type="bar"
          height={300}
        />
      </div>
    </div>
  );
};

export default CompletenessChart;
