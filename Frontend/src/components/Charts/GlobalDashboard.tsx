import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useRef } from 'react';
import SeverityBadge from '../../pages/UiElements/SeverityBadge';

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  LabelList,
} from 'recharts';

import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';

import ENDPOINTS from '../../helpers/endpoints';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const DONUT_BLUE = '#3B82F6';

const CustomBarLabel = (props: any) => {
  const { x, y, width, value } = props;
  const num = Number(value).toFixed(2);

  // desired position ABOVE the bar
  let labelY = y - 8;

  // Ensure label never goes out of chart (minimum y = 15)
  if (labelY < 15) labelY = y + 15;

  return (
    <text
      x={x + width / 2}
      y={labelY}
      fill="#000"
      fontSize={12}
      textAnchor="middle"
    >
      {num}%
    </text>
  );
};

export default function GlobalDashboard() {
  const navigate = useNavigate();
  const tableRef = useRef<HTMLDivElement>(null);
  const [summary, setSummary] = useState<any[]>([]);
  const [selectedDimension, setSelectedDimension] = useState<string | null>(
    null,
  );
  const [selectedSeverityConfig, setSelectedSeverityConfig] = useState<{
    objectname: string;
    attribute: string;
    result_type: string;
  } | null>(null);
  const [searchText, setSearchText] = useState('');
  const [selectedSeverity, setSelectedSeverity] = useState<
    'high' | 'medium' | null
  >(null);

  // ---- helper: average percentage by rule type for an object ----
  const avgByType = (rows: any[], type: string) => {
    const filtered = rows.filter((r) => r.result_type === type);
    if (filtered.length === 0) return 0;

    const total = filtered.reduce(
      (sum, r) => sum + (Number(r.valid_percentage) || 0),
      0,
    );

    return total / filtered.length;
  };

  const timelinessByObject: Record<string, number> = summary.reduce(
    (acc: any, row: any) => {
      if (row.timeliness_percentage != null) {
        acc[row.Objectname] = Number(row.timeliness_percentage);
      }
      return acc;
    },
    {},
  );

  const timelinessRows = summary.filter((x) => x.result_type === 'timeliness');

  const avgTimeliness =
    timelinessRows.length > 0
      ? (
          timelinessRows.reduce(
            (sum, r) => sum + (Number(r.timeliness_percentage) || 0),
            0,
          ) / timelinessRows.length
        ).toFixed(2)
      : '0.00';

  const getPercentage = (row: any) => {
    if (row.result_type === 'timeliness') {
      return Number(row.timeliness_percentage) || 0;
    }
    return Number(row.valid_percentage) || 0;
  };

  // ---- build object-level DQ scores ----
  const objectDQScores = Object.values(
    summary.reduce((acc: any, row: any) => {
      const obj = row.Objectname;

      if (!acc[obj]) {
        acc[obj] = {
          Objectname: obj,
          rows: [],
        };
      }

      acc[obj].rows.push(row);
      return acc;
    }, {}),
  ).map((item: any) => {
    const completeness = avgByType(item.rows, 'completeness');
    const uniqueness = avgByType(item.rows, 'uniqueness');
    const validity = avgByType(item.rows, 'validity');
    const timeliness = timelinessByObject[item.Objectname] ?? 0;

    const overallDQScore =
      completeness * 0.3 + uniqueness * 0.3 + validity * 0.3 + timeliness * 0.1;

    return {
      Objectname: item.Objectname,
      completeness,
      uniqueness,
      validity,
      timeliness,
      overallDQScore,
    };
  });

  const globalOverallDQ =
    objectDQScores.length > 0
      ? (
          objectDQScores.reduce(
            (sum: number, obj: any) => sum + obj.overallDQScore,
            0,
          ) / objectDQScores.length
        ).toFixed(2)
      : '0.00';

  useEffect(() => {
    loadSummary();
  }, []);

  const loadSummary = async () => {
    try {
      const res = await axios.get(ENDPOINTS.qualitySummary);
      setSummary(res.data || []);
    } catch (err) {
      console.error('Error loading summary:', err);
    }
  };

  const severityCounts = summary.reduce(
    (acc: { high: number; medium: number }, row: any) => {
      const sev = row.severity?.toLowerCase();
      if (sev === 'high') acc.high += 1;
      if (sev === 'medium') acc.medium += 1;
      return acc;
    },
    { high: 0, medium: 0 },
  );

  const handleBarClick = (bar: any, dimension: string) => {
    if (dimension === 'timeliness') {
      toast.info('Timeliness drill-down will be available soon');
      return;
    }

    const attribute = bar.attribute;

    const row = summary.find(
      (x) => x.Attribute === attribute && x.result_type === dimension,
    );

    if (!row) return;

    const payload = {
      connectionId: row.connectionId?.toString(),
      objectname: row.Objectname,
      attribute: row.Attribute,
      dimension: dimension,
    };

    sessionStorage.setItem('dq-autoload', JSON.stringify(payload));

    navigate('/DataQuality');
  };

  const validity = summary.filter((x) => x.result_type === 'validity');
  const completeness = summary.filter((x) => x.result_type === 'completeness');
  const uniqueness = summary.filter((x) => x.result_type === 'uniqueness');

  const avg = (arr: any[]) =>
    arr.reduce((s, r) => s + (parseFloat(r.valid_percentage) || 0), 0) /
    (arr.length || 1);

  const avgValidity = avg(validity).toFixed(2);
  const avgCompleteness = avg(completeness).toFixed(2);
  const avgUniqueness = avg(uniqueness).toFixed(2);

  const donutItems = [
    {
      title: `Validity (${validity.length})`,
      value: avgValidity,
      key: 'validity',
    },
    {
      title: `Completeness (${completeness.length})`,
      value: avgCompleteness,
      key: 'completeness',
    },
    {
      title: `Uniqueness (${uniqueness.length})`,
      value: avgUniqueness,
      key: 'uniqueness',
    },
    {
      title: `Timeliness (${timelinessRows.length})`,
      value: avgTimeliness,
      key: 'timeliness',
    },
  ];

  const getColorForPercent = (value: number) => {
    if (value >= 80) return '#00C49F'; // Green
    if (value >= 40) return '#FFBB28'; // Yellow
    return '#FF8042'; // Red
  };

  const getAttributesForDimension = (dimension: string) => {
    return summary
      .filter((x) => x.result_type === dimension)
      .map((x) => ({
        attribute: x.Attribute,
        percent:
          dimension === 'timeliness'
            ? Number(x.timeliness_percentage) || 0
            : Number(x.valid_percentage) || 0,
      }));
  };

  const isSelected = (key: string) => selectedDimension === key;

  const attributeData = selectedDimension
    ? getAttributesForDimension(selectedDimension)
    : [];

  const filteredSummary = summary.filter((row) => {
    const search = searchText.toLowerCase();

    const matchesSearch =
      row.Objectname?.toLowerCase().includes(search) ||
      row.Attribute?.toLowerCase().includes(search) ||
      row.result_type?.toLowerCase().includes(search);

    //  Severity filter
    if (selectedSeverity) {
      return row.severity?.toLowerCase() === selectedSeverity;
    }

    // Donut filter
    const matchesDimension =
      !selectedDimension || row.result_type === selectedDimension;

    return matchesSearch && matchesDimension;
  });

  return (
    <div className="p-6 space-y-8 bg-gray-50 min-h-screen">
      <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>

      {/* TOP SECTION */}
      <div className="grid grid-cols-1 gap-6">
        {/* Donut Charts */}
        <Card className="shadow-md rounded-2xl">
          <CardHeader>
            {/*  <CardTitle>Average Latest Scores by Dimensions</CardTitle> */}
          </CardHeader>

          <CardContent className="flex items-stretch gap-6 p-6">
            {/* LEFT . DONUTS */}
            <div
              className="
    basis-[75%]
    grid
    grid-cols-4
    gap-8
    pr-6
  "
            >
              {donutItems.map((item, idx) => (
                <div
                  key={idx}
                  onClick={() => {
                    setSelectedDimension(item.key);
                    setSelectedSeverity(null);
                  }}
                  className={`
    flex flex-col items-center justify-center
    text-center cursor-pointer
    bg-white border rounded-2xl
    w-[160px] h-[180px]
    min-w-[160px] min-h-[180px]
    transition-all duration-200
    hover:shadow-lg hover:border-blue-300

    ${
      isSelected(item.key)
        ? 'shadow-lg border-blue-500 scale-105'
        : 'border-gray-200'
    }
  `}
                >
                  <p className="font-medium text-md mb-2">{item.title}</p>

                  {/* Slightly smaller donut */}
                  <div className="w-[90px] h-[90px] flex items-center justify-center">
                    <PieChart width={96} height={96}>
                      <Pie
                        data={[
                          { name: 'score', value: parseFloat(item.value) },
                          {
                            name: 'remaining',
                            value: 100 - parseFloat(item.value),
                          },
                        ]}
                        innerRadius={30}
                        outerRadius={40}
                        startAngle={90}
                        endAngle={450}
                        dataKey="value"
                      >
                        <Cell fill={DONUT_BLUE} />
                        <Cell fill="#E5E7EB" />
                      </Pie>
                    </PieChart>
                  </div>

                  <p className="font-semibold text-sm">{item.value}%</p>
                </div>
              ))}
            </div>

            {/* RIGHT . SEVERITY SUMMARY */}
            <div className="basis-[26%] pl-6 flex justify-center">
              <div
                className="
      w-full
      bg-white
      rounded-2xl
      shadow-xl
      border
      p-5
      flex
      flex-col
      gap-4
    "
              >
                <p className="font-bold text-gray-800 text-md">
                  Critical Issue Count
                </p>

                {/* HIGH */}
                <div
                  onClick={() => {
                    setSelectedSeverity('high');
                    setSelectedDimension(null);
                    setSearchText('');
                    tableRef.current?.scrollIntoView({
                      behavior: 'smooth',
                      block: 'start',
                    });
                  }}
                  className="
       cursor-pointer
        rounded-xl
        border border-red-300
        bg-red-50
        px-4 py-4
        flex items-center justify-between
        shadow-sm
      "
                >
                  <div>
                    <p className="text-sm font-semibold text-red-700">
                      High Severity
                    </p>
                    <p className="text-xs text-gray-500">Critical issues</p>
                  </div>

                  <div className="text-2xl font-bold text-red-600">
                    {severityCounts.high}
                  </div>
                </div>

                {/* MEDIUM */}
                <div
                  onClick={() => {
                    setSelectedSeverity('medium');
                    setSelectedDimension(null);
                    setSearchText('');
                    tableRef.current?.scrollIntoView({
                      behavior: 'smooth',
                      block: 'start',
                    });
                  }}
                  className="
       cursor-pointer
        rounded-xl
        border border-yellow-300
        bg-yellow-50
        px-4 py-4
        flex items-center justify-between
        shadow-sm
      "
                >
                  <div>
                    <p className="text-sm font-semibold text-yellow-700">
                      Medium Severity
                    </p>
                    <p className="text-xs text-gray-500">Needs attention</p>
                  </div>

                  <div className="text-2xl font-bold text-yellow-600">
                    {severityCounts.medium}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>

          {/* GLOBAL OVERALL DQ SCORE */}
          <div className="flex justify-start pl-[280px] -mt-12 mb-6">
            <div className="px-4 py-1.5 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-blue-500 to-indigo-600 shadow">
              Overall DQ score : {globalOverallDQ}%
            </div>
          </div>
        </Card>

        {/* MAIN BAR CHART */}
      </div>

      {/* ATTRIBUTE BREAKDOWN ON CLICK */}
      {selectedDimension && (
        <Card className="shadow-md rounded-2xl">
          <CardHeader>
            <CardTitle>
              {selectedDimension.charAt(0).toUpperCase() +
                selectedDimension.slice(1)}{' '}
              Attributes Breakdown
            </CardTitle>
          </CardHeader>

          <CardContent>
            <ResponsiveContainer width="100%" height={380}>
              <BarChart
                data={attributeData}
                margin={{ top: 30, right: 20, left: 20, bottom: 20 }}
              >
                <XAxis dataKey="attribute" />
                <YAxis />
                <Tooltip
                  cursor={{ fill: 'transparent' }}
                  formatter={(value: number) => [
                    `${value.toFixed(2)} %`,
                    'Percentage',
                  ]}
                />

                <Bar
                  dataKey="percent"
                  fill="#3B82F6"
                  barSize={25}
                  onClick={(data) => handleBarClick(data, selectedDimension!)}
                >
                  <LabelList dataKey="percent" content={<CustomBarLabel />} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* TABLE SECTION */}
      <div ref={tableRef}>
        <Card className="shadow-md rounded-2xl">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Rule Occurrences ({filteredSummary.length})</CardTitle>

            {/* Search Box with Blue Icon */}
            <div className="relative w-64">
              <span className="absolute left-3 top-2.5">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="#3B82F6"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 104.5 4.5a7.5 7.5 0 0012.15 12.15z"
                  />
                </svg>
              </span>

              <input
                type="text"
                placeholder="Search Object"
                className="w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-300"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
            </div>
          </CardHeader>

          <CardContent>
            <Table className="w-full">
              <TableHeader>
                <TableRow className="text-gray-800">
                  <TableHead className="font-extrabold py-2 w-[18%]">
                    Objects
                  </TableHead>
                  <TableHead className="font-extrabold py-2 w-[18%]">
                    Attribute
                  </TableHead>
                  <TableHead className="font-extrabold py-2 w-[18%]">
                    Rule Type
                  </TableHead>
                  <TableHead className="font-extrabold py-2 w-[8%] text-center">
                    Severity
                  </TableHead>
                  <TableHead className="font-extrabold py-2 w-[18%] text-center">
                    Percentage %
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {filteredSummary.map((row, index) => (
                  <TableRow key={index} className="text-sm">
                    <TableCell className="py-2">{row.Objectname}</TableCell>
                    <TableCell className="py-2">{row.Attribute}</TableCell>
                    <TableCell className="py-2 capitalize">
                      {row.result_type}
                    </TableCell>
                    <TableCell className="py-2text-center capitalize">
                      <SeverityBadge severity={row.severity || 'Low'} />
                    </TableCell>

                    <TableCell className="py-2 flex items-center gap-2 justify-center">
                      {getPercentage(row) > 0 ? (
                        <>
                          <span
                            className="w-3 h-3 rounded-full"
                            style={{
                              backgroundColor: getColorForPercent(
                                getPercentage(row),
                              ),
                            }}
                          ></span>
                          {getPercentage(row).toFixed(2)}%
                        </>
                      ) : (
                        '-'
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
