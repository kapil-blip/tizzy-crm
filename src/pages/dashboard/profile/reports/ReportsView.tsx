import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';

import DatePicker, {
  parseDisplayDate,
  toApiDate,
} from '../../../../components/DatePicker';
import Header from '../../../../components/Header';
import Icon from '../../../../components/Icon';
import { goBack, navigate } from '../../../../navigation/NavigationService';
import { reportsApi } from '../../../../services/apiservices/reportsApi';
import type {
  ReportCategory,
  ReportEmployee,
  ReportForecast,
  ReportInsight,
  ReportMonth,
  ReportsData,
} from '../../../../services/apiservices/reportsApi';
import { useAppDispatch } from '../../../../store/hooks';
import {
  hideLoader,
  showLoader,
  showToast,
} from '../../../../store/slices/viewSlice';
import {
  getInitialFromName,
  textOrFallback,
} from '../../../../utils/Utils';
import styles from './ReportsStyle';

const CHART_COLORS = ['#0B3A6E', '#3B82F6', '#14B8A6'];
const CHART_MAX_HEIGHT = 120;

const TONE_COLORS: Record<
  string,
  { icon: string; bg: string; border: string; bar: string }
> = {
  teal: { icon: '#0F766E', bg: '#CCFBF1', border: '#14B8A6', bar: '#14B8A6' },
  purple: { icon: '#7C3AED', bg: '#EDE9FE', border: '#8B5CF6', bar: '#8B5CF6' },
  orange: { icon: '#EA580C', bg: '#FFEDD5', border: '#F97316', bar: '#F97316' },
  yellow: { icon: '#CA8A04', bg: '#FEF9C3', border: '#EAB308', bar: '#EAB308' },
  blue: { icon: '#2563EB', bg: '#DBEAFE', border: '#3B82F6', bar: '#3B82F6' },
  navy: { icon: '#1E3A5F', bg: '#E0E7FF', border: '#1E40AF', bar: '#0B3A6E' },
  sky: { icon: '#0284C7', bg: '#E0F2FE', border: '#38BDF8', bar: '#38BDF8' },
};

const EMPLOYEE_COLORS: Record<string, string> = {
  orange: '#F97316',
  purple: '#8B5CF6',
  teal: '#14B8A6',
  blue: '#3B82F6',
  yellow: '#EAB308',
};

const SUMMARY_META = [
  {
    key: 'totalSales' as const,
    label: 'Total Sales',
    icon: 'dollar-sign',
    iconColor: '#2563EB',
    iconBg: '#DBEAFE',
  },
  {
    key: 'wonDeals' as const,
    label: 'Won Deals',
    icon: 'award',
    iconColor: '#16A34A',
    iconBg: '#DCFCE7',
  },
  {
    key: 'winRate' as const,
    label: 'Win Rate',
    icon: 'percent',
    iconColor: '#0F766E',
    iconBg: '#CCFBF1',
  },
  {
    key: 'pipelineValue' as const,
    label: 'Pipeline Value',
    icon: 'git-branch',
    iconColor: '#7C3AED',
    iconBg: '#EDE9FE',
  },
  {
    key: 'targetAchievement' as const,
    label: 'Target Achievement',
    icon: 'target',
    iconColor: '#EA580C',
    iconBg: '#FFEDD5',
  },
];

const INSIGHT_ICONS = [
  'globe',
  'user',
  'trending-up',
  'award',
  'alert-circle',
] as const;

const getTone = (tone?: string) =>
  TONE_COLORS[(tone || 'blue').toLowerCase()] || TONE_COLORS.blue;

export default function ReportsView() {
  const dispatch = useAppDispatch();
  const [data, setData] = useState<ReportsData | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [employeeSearch, setEmployeeSearch] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [datePicker, setDatePicker] = useState<'from' | 'to' | null>(null);
  const requestIdRef = useRef(0);
  const hasLoadedRef = useRef(false);

  const fetchReports = useCallback(
    async (mode: 'initial' | 'silent' | 'refresh') => {
      const requestId = ++requestIdRef.current;

      if (mode === 'initial') {
        dispatch(showLoader({ transparent: true }));
      } else if (mode === 'refresh') {
        setRefreshing(true);
      }

      try {
        const response = await reportsApi.getReports({
          from: toApiDate(fromDate) || undefined,
          to: toApiDate(toDate) || undefined,
        });
        if (requestId !== requestIdRef.current) return;

        if (response.success && response.data) {
          setData(response.data);
          hasLoadedRef.current = true;
        } else {
          dispatch(
            showToast({
              message: response.message || 'Unable to fetch reports.',
              type: 'error',
            }),
          );
        }
      } catch {
        if (requestId === requestIdRef.current) {
          dispatch(
            showToast({
              message: 'Something went wrong while fetching reports.',
              type: 'error',
            }),
          );
        }
      } finally {
        if (mode === 'initial') dispatch(hideLoader());
        if (requestId === requestIdRef.current) {
          setRefreshing(false);
        }
      }
    },
    [dispatch, fromDate, toDate],
  );

  useFocusEffect(
    useCallback(() => {
      fetchReports(hasLoadedRef.current ? 'silent' : 'initial');
    }, [fetchReports]),
  );

  const summaryCards = useMemo(() => {
    if (!data) return [];
    return SUMMARY_META.map(item => ({
      ...item,
      value:
        item.key === 'wonDeals'
          ? String(data.wonDeals ?? 0)
          : textOrFallback(String(data[item.key] ?? '')),
    }));
  }, [data]);

  const months: ReportMonth[] = data?.months ?? [];
  const insights: ReportInsight[] = data?.insights ?? [];
  const forecast: ReportForecast[] = data?.forecast ?? [];
  const categories: ReportCategory[] = data?.categories ?? [];

  const employees = useMemo(() => {
    const list = data?.employees ?? [];
    const query = employeeSearch.trim().toLowerCase();
    if (!query) return list;
    return list.filter(
      item =>
        item.name.toLowerCase().includes(query) ||
        item.role.toLowerCase().includes(query),
    );
  }, [data?.employees, employeeSearch]);

  const overviewKpis = [
    {
      label: 'Total Revenue',
      value: textOrFallback(data?.yearRevenue || data?.totalSales),
      color: '#0B3A6E',
    },
    {
      label: 'Won Deals',
      value: String(data?.wonDeals ?? 0),
      color: '#14B8A6',
    },
    {
      label: 'Lost Deals',
      value: String(data?.lostDeals ?? 0),
      color: '#F97316',
    },
    {
      label: 'Pipeline Value',
      value: textOrFallback(data?.pipelineValue),
      color: '#8B5CF6',
    },
    {
      label: 'Expected Revenue',
      value: textOrFallback(data?.expectedRevenue),
      color: '#16A34A',
    },
    {
      label: 'Win Rate',
      value: textOrFallback(data?.winRate),
      color: '#CA8A04',
    },
  ];

  const renderEmployee = (item: ReportEmployee, index: number) => {
    const avatarBg =
      EMPLOYEE_COLORS[(item.color || '').toLowerCase()] || '#3B82F6';

    return (
      <View key={`${item.name}-${index}`} style={styles.employeeCard}>
        <View style={styles.employeeTop}>
          <View style={[styles.employeeAvatar, { backgroundColor: avatarBg }]}>
            <Text style={styles.employeeAvatarText}>
              {getInitialFromName(item.name)}
            </Text>
          </View>
          <View style={styles.employeeInfo}>
            <Text style={styles.employeeName} numberOfLines={1}>
              {textOrFallback(item.name)}
            </Text>
            <Text style={styles.employeeRole} numberOfLines={1}>
              {textOrFallback(item.role)}
            </Text>
          </View>
        </View>

        <View style={styles.employeeMetrics}>
          {[
            { label: 'Leads', value: String(item.leads ?? 0) },
            { label: 'Calls', value: String(item.calls ?? 0) },
            { label: 'Follow-ups', value: String(item.followups ?? 0) },
            { label: 'Opps', value: String(item.opps ?? 0) },
            { label: 'Won', value: String(item.won ?? 0) },
            { label: 'Revenue', value: textOrFallback(item.revenue) },
            { label: 'Conv %', value: textOrFallback(item.conv) },
          ].map(metric => (
            <View key={metric.label} style={styles.employeeMetric}>
              <Text style={styles.employeeMetricLabel}>{metric.label}</Text>
              <Text style={styles.employeeMetricValue} numberOfLines={1}>
                {metric.value}
              </Text>
            </View>
          ))}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <StatusBar
        backgroundColor="#FFFFFF"
        barStyle="dark-content"
        translucent={false}
      />

      <Header
        title="Reports"
        leftIconType="back"
        onLeftPress={() => goBack()}
      />
      <View style={styles.bottomShadow} />

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchReports('refresh')}
          />
        }
      >
        <View style={styles.dateRow}>
          <Pressable
            style={({ pressed }) => [
              styles.dateField,
              { opacity: pressed ? 0.85 : 1 },
            ]}
            onPress={() => setDatePicker('from')}
          >
            <Text
              style={[
                styles.dateFieldText,
                !fromDate && styles.datePlaceholder,
              ]}
              numberOfLines={1}
            >
              {fromDate || 'dd/mm/yyyy'}
            </Text>
            <Icon family="Feather" name="calendar" size={16} color="#737B86" />
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.dateField,
              { opacity: pressed ? 0.85 : 1 },
            ]}
            onPress={() => setDatePicker('to')}
          >
            <Text
              style={[
                styles.dateFieldText,
                !toDate && styles.datePlaceholder,
              ]}
              numberOfLines={1}
            >
              {toDate || 'dd/mm/yyyy'}
            </Text>
            <Icon family="Feather" name="calendar" size={16} color="#737B86" />
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.statsScroll}
          contentContainerStyle={styles.statsContent}
        >
          {summaryCards.map(card => (
            <View key={card.label} style={styles.statCard}>
              <View
                style={[styles.statIconWrap, { backgroundColor: card.iconBg }]}
              >
                <Icon
                  family="Feather"
                  name={card.icon}
                  size={16}
                  color={card.iconColor}
                />
              </View>
              <Text style={styles.statValue} numberOfLines={1}>
                {card.value}
              </Text>
              <Text style={styles.statLabel} numberOfLines={2}>
                {card.label}
              </Text>
            </View>
          ))}
        </ScrollView>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Business Performance Overview</Text>
          <Text style={styles.sectionSubtitle}>
            Organization-wide sales and pipeline snapshot.
          </Text>
          <View style={styles.kpiRow}>
            {overviewKpis.map(kpi => (
              <View key={kpi.label} style={styles.kpiItem}>
                <Text style={styles.kpiLabel}>{kpi.label}</Text>
                <Text style={[styles.kpiValue, { color: kpi.color }]} numberOfLines={1}>
                  {kpi.value}
                </Text>
              </View>
            ))}
          </View>

          <View style={styles.chartArea}>
            {months.map((item, index) => {
              const height = Math.max(
                4,
                Math.round((Math.max(0, item.h) / 100) * CHART_MAX_HEIGHT),
              );
              const barColor =
                item.h > 0
                  ? CHART_COLORS[index % CHART_COLORS.length]
                  : '#DCEAFB';

              return (
                <View key={`${item.label}-${index}`} style={styles.chartColumn}>
                  <View
                    style={[
                      styles.chartBar,
                      {
                        height,
                        backgroundColor: barColor,
                      },
                    ]}
                  />
                  <Text style={styles.chartLabel}>{item.label}</Text>
                </View>
              );
            })}
          </View>
        </View>

        <View style={styles.insightsHeader}>
          <Text style={styles.sectionTitle}>Quick Insights</Text>
          <Text style={styles.sectionSubtitle}>
            Based on your data for this quarter.
          </Text>
        </View>
        <View style={styles.insightsGrid}>
          {insights.map((item, index) => {
            const tone = getTone(item.tone);
            return (
              <View
                key={`${item.label}-${index}`}
                style={[styles.insightCard, { borderTopColor: tone.border }]}
              >
                <View
                  style={[styles.insightIconWrap, { backgroundColor: tone.bg }]}
                >
                  <Icon
                    family="Feather"
                    name={INSIGHT_ICONS[index % INSIGHT_ICONS.length]}
                    size={14}
                    color={tone.icon}
                  />
                </View>
                <Text style={styles.insightLabel} numberOfLines={1}>
                  {item.label}
                </Text>
                <Text style={styles.insightValue} numberOfLines={2}>
                  {textOrFallback(item.value)}
                </Text>
                <Text style={styles.insightMeta} numberOfLines={2}>
                  {textOrFallback(item.meta)}
                </Text>
              </View>
            );
          })}
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Sales Forecast</Text>
          <Text style={styles.sectionSubtitle}>
            Pipeline-based revenue projection.
          </Text>
          {forecast.map((item, index) => {
            const tone = getTone(item.tone);
            const pct = Math.max(0, Math.min(100, Number(item.pct) || 0));
            return (
              <View key={`${item.label}-${index}`} style={styles.forecastRow}>
                <View style={styles.forecastTop}>
                  <Text style={styles.forecastLabel} numberOfLines={1}>
                    {item.label}
                  </Text>
                  <Text style={styles.forecastValue}>
                    {textOrFallback(item.value)}
                  </Text>
                </View>
                <View style={styles.forecastTrack}>
                  <View
                    style={[
                      styles.forecastFill,
                      {
                        width: `${pct}%`,
                        backgroundColor: tone.bar,
                      },
                    ]}
                  />
                </View>
              </View>
            );
          })}
        </View>

        <View style={styles.sectionHeaderRow}>
          <View style={{ flex: 1, paddingRight: 10 }}>
            <Text style={styles.sectionTitle}>Employee Performance</Text>
            <Text style={[styles.sectionSubtitle, { marginBottom: 0 }]}>
              Individual sales and conversion contribution.
            </Text>
          </View>
          <View style={styles.searchContainer}>
            <Icon family="Feather" name="search" size={16} color="#737B86" />
            <TextInput
              value={employeeSearch}
              onChangeText={setEmployeeSearch}
              placeholder="Search"
              placeholderTextColor="#9AA9BF"
              style={styles.searchInput}
              returnKeyType="search"
            />
          </View>
        </View>
        {employees.length ? (
          employees.map(renderEmployee)
        ) : (
          <Text style={styles.emptyText}>No employees found.</Text>
        )}

        <Text style={[styles.sectionTitle, { marginTop: 8 }]}>
          Report Categories
        </Text>
        <Text style={styles.sectionSubtitle}>
          Explore detailed performance breakdowns.
        </Text>
        {categories.map((item, index) => {
          const tone = getTone(item.tone);
          const isSalesPerformance =
            item.title?.toLowerCase() === 'sales performance' ||
            item.href?.includes('/reports/sales');
          const isLeadPerformance =
            item.title?.toLowerCase() === 'lead performance' ||
            item.href?.includes('/reports/leads');
          const isDealOpportunity =
            item.title?.toLowerCase().includes('deal') ||
            item.title?.toLowerCase() === 'open pipeline' ||
            item.href?.includes('/reports/deals');
          const isQuotations =
            item.title?.toLowerCase() === 'quotations' ||
            item.href?.includes('/reports/quotations');
          const isActivities =
            item.title?.toLowerCase() === 'activities' ||
            item.href?.includes('/reports/activities');
          const dateParams = {
            from: toApiDate(fromDate) || undefined,
            to: toApiDate(toDate) || undefined,
          };

          return (
            <Pressable
              key={`${item.title}-${index}`}
              style={({ pressed }) => [
                styles.categoryCard,
                { opacity: pressed ? 0.85 : 1 },
              ]}
              onPress={() => {
                if (isSalesPerformance) {
                  navigate('SalesPerformance', dateParams);
                  return;
                }
                if (isLeadPerformance) {
                  navigate('LeadPerformance', dateParams);
                  return;
                }
                if (isDealOpportunity) {
                  navigate('DealOpportunity', dateParams);
                  return;
                }
                if (isQuotations) {
                  navigate('QuotationsReport', dateParams);
                  return;
                }
                if (isActivities) {
                  navigate('ActivitiesReport', dateParams);
                  return;
                }

                dispatch(
                  showToast({
                    message: `${item.title} coming soon`,
                    type: 'info',
                  }),
                );
              }}
            >
              <View
                style={[
                  styles.categoryIconWrap,
                  { backgroundColor: tone.bg },
                ]}
              >
                <Icon
                  family="Feather"
                  name={item.icon || 'bar-chart-2'}
                  size={18}
                  color={tone.icon}
                />
              </View>
              <View style={styles.categoryContent}>
                <Text style={styles.categoryTitle}>{item.title}</Text>
                <Text style={styles.categoryDesc}>{item.desc}</Text>
                <View style={styles.categoryLinks}>
                  {(item.links ?? []).map(link => (
                    <View key={link.text} style={styles.categoryLinkChip}>
                      <Text style={styles.categoryLinkText}>{link.text}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>

      <DatePicker
        visible={datePicker != null}
        title={datePicker === 'to' ? 'To Date' : 'From Date'}
        value={datePicker === 'to' ? toDate : fromDate}
        minDate={
          datePicker === 'to'
            ? parseDisplayDate(fromDate) ?? undefined
            : undefined
        }
        maxDate={
          datePicker === 'from'
            ? parseDisplayDate(toDate) ?? undefined
            : undefined
        }
        onClose={() => setDatePicker(null)}
        onSelect={selected => {
          if (datePicker === 'to') {
            setToDate(selected);
          } else {
            setFromDate(selected);
          }
        }}
      />
    </SafeAreaView>
  );
}
