import axios from 'axios';
import React, { useEffect, useState } from 'react';
import CompletenessControls from '../../components/Charts/CompletenessControls';
import CompletenessModal from '../../components/Charts/CompletenessModal';
import CompletenessStats from '../../components/Charts/CompletenessStats';
import UniquenessTable from '../../components/Charts/UniquenessTable';
import ENDPOINTS from '../../helpers/endpoints';
import { Connection, Config, ChartTwoState } from './types';
import { toast } from 'react-toastify';
import ValidityTable from '../../components/Charts/ValidityTable';
import { ChevronDownIcon } from '@heroicons/react/20/solid';
import { FaCheckCircle, FaInfoCircle } from 'react-icons/fa';
import { Loader2 } from 'lucide-react';
import { AttributeStats } from '../../types/DataQualityTypes';
import { Tooltip } from 'react-tooltip';
import 'react-tooltip/dist/react-tooltip.css';

const NoDataFound: React.FC<{ message: string }> = ({ message }) => (
  <div className="flex flex-col items-center justify-center py-12 px-4 bg-gray-50 border border-gray-200 rounded-lg shadow-md mt-5">
    <FaInfoCircle className="text-gray-400 text-4xl mb-2" />
    <span className="text-lg font-semibold text-gray-600">{message}</span>
    <span className="text-sm text-gray-500 mt-2">
      Try selecting a different object or choose a different date range.
    </span>
  </div>
);

const AccordionSection: React.FC<{
  title: React.ReactNode;
  infoIcons: React.ReactNode;
  children: React.ReactNode;
  isOpen: boolean;
  onToggle: () => void;
}> = ({ title, infoIcons, children, isOpen, onToggle }) => {
  return (
    <div className="w-full mb-4">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between rounded-lg bg-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-900 hover:bg-gray-200 focus:outline-none"
      >
        <span className="flex-1 flex items-center gap-3">{title}</span>
        <div className="flex items-center gap-2">
          {infoIcons}
          <ChevronDownIcon
            className={`${isOpen ? 'rotate-180 transform' : ''} h-5 w-5 ml-2`}
          />
        </div>
      </button>
      <div
        role="region"
        aria-hidden={!isOpen}
        className={`${
          isOpen ? 'block' : 'hidden'
        } px-4 pt-4 pb-2 text-sm text-gray-500`}
      >
        {children}
      </div>
    </div>
  );
};

const ECommerce: React.FC = () => {
  const [object, setObject] = useState<string[]>([]);
  const [attribute, setAttribute] = useState<AttributeStats[]>([]); // other attributes (summary)
  const [connections, setConnections] = useState<Connection[]>([]);
  const [, setColumnFields] = useState<string[]>([]);
  const [newConfig, setNewConfig] = useState<Config>({
    connectionId: '',
    database: '',
    objectname: '',
    attribute: '',
  });
  const [state, setState] = useState<ChartTwoState>({
    series: [],
    categories: [],
  });
  const [overallData, setOverallData] = useState<{
    completeness?: number;
    validity?: number;
    uniqueness?: number;
  }>({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [clickedAttribute, setClickedAttribute] = useState('');
  const [clickedMonth, setClickedMonth] = useState('');
  const [missingDates, setMissingDates] = useState<string[]>([]);
  const [missingPercentage, setMissingPercentage] = useState('0.00');

  const [minDate, setMinDate] = useState('dd/mm/yyyy');
  const [maxDate, setMaxDate] = useState('dd/mm/yyyy');

  // raw & filtered completeness
  const [, setCompletenessRaw] = useState<any[]>([]);
  const [filteredCompleteness, setFilteredCompleteness] = useState<any[]>([]);

  // NEW states:
  const [firstAttribute, setFirstAttribute] = useState<string>('');
  const [donutData, setDonutData] = useState<any[]>([]); // data only for first attribute

  const [isChartLoaded, setIsChartLoaded] = useState(false);
  const [tooltipData, setTooltipData] = useState<
    Record<string, Record<string, string[]>>
  >({});
  const [validityData, setValidityData] = useState<any[]>([]);
  const [uniquenessData, setUniquenessData] = useState<any[]>([]);
  const [missingCount, setMissingCount] = useState(0);
  const [xAxisTitle, setXAxisTitle] = useState('Attribute');
  const [isLoadingPercentages, setIsLoadingPercentages] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<string | null>(null);
  const [completenessSummary, setCompletenessSummary] = useState<any>(null);
  const [uniquenessResults, setUniquenessResults] = useState<any[]>([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [isAutoloading, setIsAutoloading] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [isUniquenessLoading, setIsUniquenessLoading] = useState(false);
  const [isValidityLoading, setIsValidityLoading] = useState(false);
  const [highlightAttribute, setHighlightAttribute] = useState<string | null>(
    null,
  );
  const [timelinessPercentage, setTimelinessPercentage] = useState<number>(0);
  const [navigatedFromDashboard, setNavigatedFromDashboard] = useState(false);

  const formatDisplayDate = (dateString: string | number | Date) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return isNaN(date.getTime())
      ? dateString
      : date.toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        });
  };

  const transformOverallData = (apiData: any[]) => {
    if (!Array.isArray(apiData) || apiData.length === 0) return {};
    const [row] = apiData;
    const toNumber = (value: any) =>
      value === null || value === undefined ? undefined : Number(value);
    return {
      completeness: toNumber(row.overall_completeness_percentage),
      validity: toNumber(row.overall_valid_percentage),
      uniqueness: toNumber(row.overall_uniqueness_percentage),
    };
  };

  useEffect(() => {
    const saved = sessionStorage.getItem('dq-autoload');
    if (!saved) {
      setIsReady(true);
      return;
    }

    setNavigatedFromDashboard(true);
    setIsAutoloading(true);

    const { connectionId, objectname, attribute, dimension } =
      JSON.parse(saved);
    setHighlightAttribute(attribute);

    setNewConfig({
      connectionId,
      database: '',
      objectname,
      attribute,
    });

    setTimeout(() => {
      handleObjectChange(objectname, true);
    }, 300);

    setTimeout(() => {
      handleLoadChart();

      if (dimension === 'validity') setOpenAccordion('validity');
      else if (dimension === 'uniqueness') setOpenAccordion('uniqueness');
      else setOpenAccordion('completeness');

      setIsAutoloading(false);
      setIsReady(true);
    }, 900);
  }, []);

  useEffect(() => {
    if (
      !navigatedFromDashboard &&
      isChartLoaded &&
      newConfig.connectionId &&
      newConfig.objectname
    ) {
      setOpenAccordion('completeness');
    }
  }, [
    isChartLoaded,
    newConfig.connectionId,
    newConfig.objectname,
    navigatedFromDashboard,
  ]);

  useEffect(() => {
    axios
      .get<{ data: Connection[] }>(ENDPOINTS.connection)
      .then((response) => setConnections(response.data.data))
      .catch((error) => console.error('Error fetching connections:', error));
  }, []);

  useEffect(() => {
    if (newConfig.connectionId && connections.length > 0) {
      const selectedConn = connections.find(
        (c) => c.id.toString() === newConfig.connectionId,
      );
      if (selectedConn?.filename) {
        axios
          .get(ENDPOINTS.tableDetails(selectedConn.filename))
          .then((response) => setObject(response.data.data))
          .catch((error) => console.error('Error fetching objects:', error));
      }
    }
  }, [newConfig.connectionId, connections]);

  useEffect(() => {
    if (isAutoloading) return;

    if (object.length === 0) return;

    if (newConfig.connectionId && newConfig.objectname) {
      handleLoadChart();
      fetchUniquenessResult(newConfig.objectname);
      fetchSummaryPercentage(
        newConfig.connectionId,
        newConfig.objectname,
        selectedDate,
      );
    }
  }, [
    newConfig.connectionId,
    newConfig.objectname,
    selectedDate,
    isAutoloading,
    object,
  ]);

  const fetchUniqueness = (connectionId: any, objectName: any) => {
    setIsUniquenessLoading(true);

    const tableName = objectName.replace(/_/g, '%5F');

    axios
      .get(ENDPOINTS.uniquenessData(connectionId, tableName, selectedDate))
      .then((response) => setUniquenessData(response.data.data))
      .catch((err) => console.error(err))
      .finally(() => setIsUniquenessLoading(false));
  };

  const fetchValidations = (connectionId: any, objectName: any) => {
    setIsValidityLoading(true);

    const tableName = objectName.replace(/_/g, '%5F');

    axios
      .get(ENDPOINTS.datavalidationbyid(connectionId, tableName, selectedDate))
      .then((response) => setValidityData(response.data.data))
      .catch((err) => console.error(err))
      .finally(() => setIsValidityLoading(false));
  };

  const fetchUniquenessResult = (objectName: string) => {
    const TableName = objectName.replace(/_/g, '%5F');
    axios
      .get(ENDPOINTS.uniquenessResults(TableName, selectedDate))
      .then((response) => {
        setUniquenessResults(response.data.data);
      })
      .catch((error) => {
        console.error(' Error fetching uniqueness result:', error);
        console.error('Error details:', error.response?.data);
      });
  };

  const fetchColumnFields = (objectName: string) => {
    const tableName = objectName.replace(/_/g, '%5F');
    axios
      .get(ENDPOINTS.tableColumns(tableName))
      .then((response) => setColumnFields(response.data.data))
      .catch((error) => {
        console.error(' Error fetching column fields:', error);
        console.error('Error details:', error.response?.data);
      });
  };

  const fetchSummaryPercentage = (
    connectionId: string,
    objectName: string,
    date?: string,
  ) => {
    axios
      .get(ENDPOINTS.summaryPercentage(connectionId, objectName, date))
      .then((response) => {
        const payload = Array.isArray(response.data)
          ? response.data
          : Array.isArray(response.data?.data)
            ? response.data.data
            : [];
        if (payload.length > 0) {
          setOverallData(transformOverallData(payload));
        } else {
          setOverallData({});
        }
      })
      .catch((error) =>
        console.error('Error fetching summary percentage:', error),
      );
  };

  const setDateRange = (filteredData: any[]) => {
    if (filteredData.length === 0) return;
    const minDateRaw = filteredData[0].min_date;
    const maxDateRaw = filteredData[0].max_date;
    const formatDate = (isoDate: string) => {
      const date = new Date(isoDate);
      return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    };
    setMinDate(formatDate(minDateRaw));
    setMaxDate(formatDate(maxDateRaw));
  };

  // Resets everything when user selects a new object
  const handleObjectChange = (objectName: string, fromDashboard = false) => {
    if (!fromDashboard) {
      setNavigatedFromDashboard(false);
    }
    setFilteredCompleteness([]);
    setCompletenessRaw([]);
    setAttribute([]);
    setDonutData([]);
    setFirstAttribute('');
    setState({ series: [], categories: [] });
    setOverallData({});
    setUniquenessData([]);
    setValidityData([]);
    setUniquenessResults([]);
    setCompletenessSummary(null);
    setMissingPercentage('0.00');
    setXAxisTitle('Attribute');
    setTooltipData({});
    setIsChartLoaded(false);
    setSelectedDate('');
    setMinDate('dd/mm/yyyy');
    setMaxDate('dd/mm/yyyy');
    setNewConfig((prev) => ({ ...prev, objectname: objectName }));

    fetchColumnFields(objectName);
  };

  useEffect(() => {
    return () => {
      sessionStorage.removeItem('dq-autoload');
    };
  }, []);

  // Main chart loader (fetches all)
  const handleLoadChart = async () => {
    if (!isReady) return;
    if (object.length === 0 && !isAutoloading) {
      return;
    }
    if (!newConfig.connectionId || !newConfig.objectname) {
      if (!isAutoloading) {
        toast.error(
          'Please select both Connection and Object before loading the chart.',
        );
      }
      return;
    }
    const saved = sessionStorage.getItem('dq-autoload');

    setIsChartLoaded(false);
    setIsLoadingPercentages(true);

    try {
      const response = await axios.get(
        ENDPOINTS.completenessChart(selectedDate),
      );
      const data = Array.isArray(response.data)
        ? response.data
        : ((response.data?.data as any[]) ?? []);

      // Deduplicate by Objectname-Attribute key
      const uniqueData = Array.from(
        new Map(
          data.map((item) => [`${item.Objectname}-${item.Attribute}`, item]),
        ).values(),
      );

      // Filter by connection + object
      const filtered = uniqueData.filter(
        (item) =>
          item.ConnectionId?.toString() === newConfig.connectionId &&
          item.Objectname === newConfig.objectname,
      );

      if (filtered.length === 0) {
        setIsChartLoaded(true);
        setState({ series: [], categories: [] });
        setXAxisTitle('Months');
        setFilteredCompleteness([]);
        setCompletenessSummary(null);
        setDonutData([]);
        setFirstAttribute('');
        setAttribute([]);

        return;
      }

      setCompletenessRaw(filtered);
      setFilteredCompleteness(filtered);

      const dateRows = filtered.filter((row) => row.expected_days != null);

      // Aggregate completeness summary
      const totalExpectedDays = filtered.reduce(
        (acc, cur) => acc + (cur.expected_days || 0),
        0,
      );
      const totalMissingDays = filtered.reduce(
        (acc, cur) => acc + (cur.missing_days || 0),
        0,
      );
      const totalActualDays = totalExpectedDays - totalMissingDays;

      const timelinessPercentage =
        totalExpectedDays > 0
          ? Number(((totalActualDays / totalExpectedDays) * 100).toFixed(2))
          : 0;

      setTimelinessPercentage(timelinessPercentage);

      setCompletenessSummary({
        expected_days: totalExpectedDays,
        missing_days: totalMissingDays,
        actual_days: totalActualDays,
      });

      // Pick first attribute for donut/chart
      const firstAttr = filtered[0].Attribute;
      setFirstAttribute(firstAttr);

      // donut data = rows for first attribute
      const chartData = filtered.filter((f) => f.Attribute === firstAttr);
      setDonutData(chartData);

      processChartData(chartData);
      setMissingPercentage(chartData[0]?.missing_percentage || '0.00');

      // other attributes (unique) → summary bars
      const otherAttrs = filtered.filter(
        (f) => f.Attribute && f.Attribute !== firstAttr,
      );
      const uniqueAttrs = Array.from(
        new Map(otherAttrs.map((item) => [item.Attribute, item])).values(),
      );

      setAttribute(uniqueAttrs);

      await new Promise((resolve) => setTimeout(resolve, 300));
      setIsChartLoaded(true);

      fetchUniqueness(newConfig.connectionId, newConfig.objectname);
      fetchValidations(newConfig.connectionId, newConfig.objectname);
    } catch (error) {
      console.error('Error fetching chart data:', error);
    } finally {
      setIsLoadingPercentages(false);
    }
  };

  const processChartData = (data: any[]) => {
    if (data.length === 0) {
      setState({ series: [], categories: [] });
      setXAxisTitle('Months');
      return;
    }
    setDateRange(data);
    const firstAttributeLocal = data[0]?.Attribute;
    setXAxisTitle(firstAttributeLocal);

    const allTimeGroups = new Set<string>();
    const timeGroupSet: {
      [attribute: string]: { [timeGroup: string]: Set<string> };
    } = {};

    data.forEach((item) => {
      const attr = item.Attribute || 'Missing Days';
      const dates = item.missing_days_values?.split(',') || [];
      dates.forEach((dateStr: string | number | Date) => {
        const date = new Date(dateStr);
        if (isNaN(date.getTime())) return;

        const timeGroup = date.toLocaleString('default', {
          month: 'short',
          year: 'numeric',
        });

        allTimeGroups.add(timeGroup);
        if (!timeGroupSet[attr]) timeGroupSet[attr] = {};
        if (!timeGroupSet[attr][timeGroup])
          timeGroupSet[attr][timeGroup] = new Set();

        timeGroupSet[attr][timeGroup].add(
          new Date(dateStr).toISOString().split('T')[0],
        );
      });
    });

    const seriesMap: {
      [attribute: string]: {
        [timeGroup: string]: { count: number; dates: string[] };
      };
    } = {};

    for (const attr in timeGroupSet) {
      seriesMap[attr] = {};
      for (const timeGroup in timeGroupSet[attr]) {
        const datesArray = Array.from(timeGroupSet[attr][timeGroup]).sort();
        seriesMap[attr][timeGroup] = {
          count: datesArray.length,
          dates: datesArray,
        };
      }
    }

    const sortedTimeGroups = Array.from(allTimeGroups).sort(
      (a, b) => new Date(a).getTime() - new Date(b).getTime(),
    );

    const newTooltipData: {
      [attribute: string]: { [timeGroup: string]: string[] };
    } = {};

    const series = Object.entries(seriesMap).map(([attr, values]) => {
      newTooltipData[attr] = {};
      return {
        name: attr,
        data: sortedTimeGroups.map((timeGroup) => {
          const entry = values[timeGroup];
          if (entry) {
            newTooltipData[attr][timeGroup] = entry.dates;
            return entry.count;
          }
          return 0;
        }),
      };
    });

    setState({ series, categories: sortedTimeGroups });
    setTooltipData(newTooltipData);
  };

  const handleDataPointClick = (
    attribute: string,
    month: string,
    dates: string[],
  ) => {
    setMissingDates(dates);
    setMissingCount(dates.length);
    setClickedAttribute(attribute);
    setClickedMonth(month);
    setIsModalOpen(true);
  };

  return (
    <>
      <CompletenessModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        clickedAttribute={clickedAttribute}
        clickedMonth={clickedMonth}
        missingDates={missingDates}
        missingCount={missingCount}
      />

      {/* Completeness */}
      <div className="col-span-12 rounded-sm border border-stroke bg-white  p-4 shadow-default dark:border-strokedark dark:bg-boxdark xl:col-span-12 mb-3 mt-5">
        <CompletenessControls
          connections={connections}
          objects={object}
          attributes={attribute}
          newConfig={newConfig}
          setNewConfig={setNewConfig}
          onLoadChart={handleLoadChart}
          onObjectChange={handleObjectChange}
          isChartLoaded={isChartLoaded}
          selectedDate={selectedDate}
          setSelectedDate={setSelectedDate}
        />

        {/* Completeness Accordion */}
        <AccordionSection
          isOpen={openAccordion === 'completeness'}
          onToggle={() =>
            setOpenAccordion(
              openAccordion === 'completeness' ? null : 'completeness',
            )
          }
          title={
            <div className="flex items-center gap-3 flex-1">
              <span className="text-lg font-semibold text-gray-700">
                Completeness
              </span>
              {isLoadingPercentages ? (
                <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
              ) : (
                isChartLoaded && (
                  <>
                    <div className="w-50 h-2 rounded-full bg-gray-300">
                      <div
                        className="h-2 rounded-full transition-all duration-700"
                        style={{
                          width: `${overallData.completeness ?? 0}%`,
                          backgroundColor: '#49accaff',
                        }}
                      ></div>
                    </div>
                    <span className="flex items-center gap-1 text-gray-900 text-sm font-medium">
                      <FaCheckCircle className="text-green-500" />
                      {overallData.completeness?.toFixed(2) ?? 0}%
                    </span>
                  </>
                )
              )}
            </div>
          }
          infoIcons={
            <div className="relative">
              <div
                data-tooltip-id="completeness-tip"
                className="w-6 h-6 flex items-center justify-center rounded-full bg-gray-100 hover:bg-blue-100 cursor-pointer border border-gray-300"
              >
                <FaInfoCircle className="text-gray-600 text-[14px]" />
              </div>
              <Tooltip
                id="completeness-tip"
                place="left"
                className="!max-w-[250px] !text-sm !bg-gray-800 !text-white !p-2 !rounded-md"
              >
                Completeness checks whether all required data is present or
                missing. Ensures your dataset is fully populated with no gaps or
                null values.
              </Tooltip>
            </div>
          }
        >
          {/* LOADER FIRST */}
          {!isChartLoaded ? (
            <div className="flex justify-center py-10">
              <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
            </div>
          ) : filteredCompleteness.length === 0 ? (
            <NoDataFound
              message={
                selectedDate
                  ? `No data found for the selected date: ${formatDisplayDate(selectedDate)}.`
                  : `No data found for this object: ${newConfig.objectname}.`
              }
            />
          ) : (
            <CompletenessStats
              missingPercentage={missingPercentage}
              minDate={minDate}
              maxDate={maxDate}
              completenessSummary={completenessSummary}
              attributes={attribute} // OTHER attributes (summary bars)
              newConfig={newConfig}
              setNewConfig={setNewConfig}
              completenessData={donutData} // ONLY first attribute data
              filteredCompleteness={filteredCompleteness}
              firstAttribute={firstAttribute} // first attribute name
              isChartLoaded={isChartLoaded}
              xAxisTitle={xAxisTitle}
              state={state}
              tooltipData={tooltipData}
              onDataPointClick={handleDataPointClick}
              highlightAttribute={highlightAttribute}
            />
          )}
        </AccordionSection>

        {/* Uniqueness Accordion */}
        <AccordionSection
          isOpen={openAccordion === 'uniqueness'}
          onToggle={() =>
            setOpenAccordion(
              openAccordion === 'uniqueness' ? null : 'uniqueness',
            )
          }
          title={
            <div className="flex items-center gap-3 flex-1">
              <span className="text-lg font-semibold text-gray-700">
                Uniqueness
              </span>
              {isLoadingPercentages ? (
                <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
              ) : (
                isChartLoaded && (
                  <>
                    <div className="w-48 h-2 rounded-full bg-gray-300">
                      <div
                        className="h-2 rounded-full transition-all duration-700"
                        style={{
                          width: `${overallData.uniqueness ?? 0}%`,
                          backgroundColor: '#49accaff',
                        }}
                      ></div>
                    </div>
                    <span className="flex items-center gap-1 text-gray-900 text-sm font-medium">
                      <FaCheckCircle className="text-green-500" />
                      {overallData.uniqueness?.toFixed(2) ?? 0}%
                    </span>
                  </>
                )
              )}
            </div>
          }
          infoIcons={
            <div className="relative">
              <div
                data-tooltip-id="uniqueness-tip"
                className="w-6 h-6 flex items-center justify-center rounded-full bg-gray-100 hover:bg-blue-100 cursor-pointer border border-gray-300"
              >
                <FaInfoCircle className="text-gray-600 text-[14px]" />
              </div>
              <Tooltip
                id="uniqueness-tip"
                place="left"
                className="!max-w-[250px] !text-sm !bg-gray-800 !text-white !p-2 !rounded-md"
              >
                Uniqueness ensures that no duplicate records exist. Each entry
                should represent one unique real-world entity.
              </Tooltip>
            </div>
          }
        >
          {!isChartLoaded ? (
            <div className="flex justify-center py-10">
              <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
            </div>
          ) : isUniquenessLoading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
            </div>
          ) : uniquenessData.length === 0 || uniquenessResults.length === 0 ? (
            <NoDataFound
              message={
                selectedDate
                  ? `No data found for the selected date: ${formatDisplayDate(selectedDate)}.`
                  : `No data found for this object: ${newConfig.objectname}.`
              }
            />
          ) : (
            <UniquenessTable
              uniquenessData={uniquenessData}
              uniquenessResults={uniquenessResults}
              highlightAttribute={highlightAttribute}
            />
          )}
        </AccordionSection>

        <AccordionSection
          isOpen={openAccordion === 'validity'}
          onToggle={() =>
            setOpenAccordion(openAccordion === 'validity' ? null : 'validity')
          }
          title={
            <div className="flex items-center gap-3 flex-1">
              <span className="text-lg font-semibold text-gray-700">
                Validity
              </span>
              {isLoadingPercentages ? (
                <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
              ) : (
                isChartLoaded && (
                  <>
                    <div className="w-48 h-2 rounded-full bg-gray-300">
                      <div
                        className="h-2 rounded-full transition-all duration-700"
                        style={{
                          width: `${overallData.validity ?? 0}%`,
                          backgroundColor: '#49accaff',
                        }}
                      ></div>
                    </div>
                    <span className="flex items-center gap-1 text-gray-900 text-sm font-medium">
                      <FaCheckCircle className="text-green-500" />
                      {overallData.validity?.toFixed(2) ?? 0}%
                    </span>
                  </>
                )
              )}
            </div>
          }
          infoIcons={
            <div className="relative">
              <div
                data-tooltip-id="validity-tip"
                className="w-6 h-6 flex items-center justify-center rounded-full bg-gray-100 hover:bg-blue-100 cursor-pointer border border-gray-400"
              >
                <FaInfoCircle className="text-gray-600 text-[14px]" />
              </div>
              <Tooltip
                id="validity-tip"
                place="left"
                className="!max-w-[250px]  !text-sm !bg-gray-800 !text-white !p-2 !rounded-md"
              >
                Validity checks that data follows correct format and standards.
                Invalid data violates expected rules or formats.
              </Tooltip>
            </div>
          }
        >
          {!isChartLoaded ? (
            <div className="flex justify-center py-10">
              <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
            </div>
          ) : isValidityLoading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
            </div>
          ) : validityData.length === 0 ? (
            <NoDataFound
              message={
                selectedDate
                  ? `No data found for the selected date: ${formatDisplayDate(selectedDate)}.`
                  : `No data found for this object: ${newConfig.objectname}.`
              }
            />
          ) : (
            <div className="col-span-12 mt-2 mb-3 rounded-sm border border-stroke bg-white p-4 shadow-default">
              <ValidityTable
                validityData={validityData}
                highlightAttribute={highlightAttribute}
              />
            </div>
          )}
        </AccordionSection>
      </div>
    </>
  );
};

export default ECommerce;
