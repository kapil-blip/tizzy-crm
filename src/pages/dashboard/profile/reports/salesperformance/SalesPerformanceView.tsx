import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRoute } from '@react-navigation/native';

import Header from '../../../../../components/Header';
import Icon from '../../../../../components/Icon';
import { goBack, navigate } from '../../../../../navigation/NavigationService';
import { reportsApi } from '../../../../../services/apiservices/reportsApi';
import type {
  ReportDetailCell,
  ReportDetailKpi,
  SalesReportData,
} from '../../../../../services/apiservices/reportsApi';
import { useAppDispatch } from '../../../../../store/hooks';
import {
  hideLoader,
  showLoader,
  showToast,
} from '../../../../../store/slices/viewSlice';
import { textOrFallback } from '../../../../../utils/Utils';
import styles from './SalesPerformanceStyle';

const CHART_MAX_HEIGHT = 120;

const TONE_COLORS: Record<string, { icon: string; bg: string }> = {
  blue: { icon: '#2563EB', bg: '#DBEAFE' },
  teal: { icon: '#0F766E', bg: '#CCFBF1' },
  green: { icon: '#16A34A', bg: '#DCFCE7' },
  purple: { icon: '#7C3AED', bg: '#EDE9FE' },
  orange: { icon: '#EA580C', bg: '#FFEDD5' },
  yellow: { icon: '#CA8A04', bg: '#FEF9C3' },
};

const KPI_ICONS = [
  'layers',
  'dollar-sign',
  'award',
  'git-branch',
  'x-circle',
] as const;

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  won: { bg: '#DCFCE7', text: '#15803D' },
  open: { bg: '#DBEAFE', text: '#1D4ED8' },
  sent: { bg: '#E0F2FE', text: '#0369A1' },
  lost: { bg: '#FEE2E2', text: '#B91C1C' },
};

const getTone = (tone?: string | null) =>
  TONE_COLORS[(tone || 'blue').toLowerCase()] || TONE_COLORS.blue;

const cellText = (cell?: ReportDetailCell | null) =>
  textOrFallback(cell?.text?.trim() || '');

const parseAmount = (value?: string | number | null) => {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  const n = Number(String(value ?? '').replace(/[^\d.]/g, ''));
  return Number.isFinite(n) ? n : 0;
};

const extractQuotationId = (href?: string | null) => {
  if (!href) return null;
  const match = href.match(/\/quotations\/(\d+)/i);
  return match?.[1] ?? null;
};

type SalesRow = {
  quotation: string;
  quotationHref?: string;
  customer: string;
  assigned: string;
  status: string;
  amount: string;
  amountValue: number;
  discount: string;
  created: string;
  validUntil: string;
};

const mapRow = (
  row: ReportDetailCell[],
  exportRow?: Array<string | number>,
): SalesRow => {
  const amountText = cellText(row[4]);
  return {
    quotation: cellText(row[0]),
    quotationHref: row[0]?.href || undefined,
    customer: cellText(row[1]),
    assigned: cellText(row[2]),
    status: cellText(row[3]),
    amount: amountText,
    amountValue: parseAmount(exportRow?.[4] ?? amountText),
    discount: cellText(row[5]),
    created: cellText(row[6]),
    validUntil: cellText(row[7]),
  };
};

export default function SalesPerformanceView() {
  const route = useRoute<any>();
  const dispatch = useAppDispatch();
  const [data, setData] = useState<SalesReportData | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const requestIdRef = useRef(0);
  const hasLoadedRef = useRef(false);

  const from = route.params?.from as string | undefined;
  const to = route.params?.to as string | undefined;

  const fetchSalesReport = useCallback(
    async (mode: 'initial' | 'silent' | 'refresh') => {
      const requestId = ++requestIdRef.current;

      if (mode === 'initial') {
        dispatch(showLoader({ transparent: true }));
      } else if (mode === 'refresh') {
        setRefreshing(true);
      }

      try {
        const response = await reportsApi.getSalesReport({
          from: from || undefined,
          to: to || undefined,
        });
        if (requestId !== requestIdRef.current) return;

        if (response.success && response.data) {
          setData(response.data);
          hasLoadedRef.current = true;
        } else {
          dispatch(
            showToast({
              message: response.message || 'Unable to fetch sales report.',
              type: 'error',
            }),
          );
        }
      } catch {
        if (requestId === requestIdRef.current) {
          dispatch(
            showToast({
              message: 'Something went wrong while fetching sales report.',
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
    [dispatch, from, to],
  );

  useFocusEffect(
    useCallback(() => {
      fetchSalesReport(hasLoadedRef.current ? 'silent' : 'initial');
    }, [fetchSalesReport]),
  );

  const rows = useMemo(
    () =>
      (data?.rows ?? []).map((row, index) =>
        mapRow(row, data?.export_rows?.[index]),
      ),
    [data?.export_rows, data?.rows],
  );

  const kpis: ReportDetailKpi[] = data?.kpis ?? [];
  const maxAmount = Math.max(...rows.map(item => item.amountValue), 1);
  const recordCount = data?.count ?? data?.pagination?.total ?? rows.length;

  const openQuotation = (item: SalesRow) => {
    const quotationId = extractQuotationId(item.quotationHref);
    if (!quotationId) {
      dispatch(
        showToast({
          message: 'Quotation details unavailable.',
          type: 'info',
        }),
      );
      return;
    }
    navigate('QuotationDetail', { quotationId });
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <StatusBar
        backgroundColor="#FFFFFF"
        barStyle="dark-content"
        translucent={false}
      />

      <Header
        title={data?.title?.trim() || 'Sales Performance'}
        leftIconType="back"
        onLeftPress={() => goBack()}
      />
      <View style={styles.bottomShadow} />

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchSalesReport('refresh')}
          />
        }
      >
        {/* {data?.subtitle ? (
          <Text style={styles.subtitle}>{data.subtitle}</Text>
        ) : null} */}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.statsScroll}
          contentContainerStyle={styles.statsContent}
        >
          {kpis.map((kpi, index) => {
            const tone = getTone(kpi.tone);
            return (
              <View key={`${kpi.label}-${index}`} style={styles.kpiCard}>
                <View
                  style={[styles.kpiIconWrap, { backgroundColor: tone.bg }]}
                >
                  <Icon
                    family="Feather"
                    name={KPI_ICONS[index % KPI_ICONS.length]}
                    size={15}
                    color={tone.icon}
                  />
                </View>
                <Text style={styles.kpiValue} numberOfLines={1}>
                  {textOrFallback(kpi.value)}
                </Text>
                <Text style={styles.kpiLabel} numberOfLines={1}>
                  {kpi.label}
                </Text>
              </View>
            );
          })}
        </ScrollView>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>
            {data?.title?.trim() || 'Sales Performance'}
          </Text>
          <Text style={styles.sectionMeta}>
            {recordCount} {recordCount === 1 ? 'record' : 'records'}
          </Text>

          {rows.length ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chartScrollContent}
            >
              <View style={styles.chartArea}>
                {rows.map((item, index) => {
                  const height = Math.max(
                    4,
                    Math.round(
                      (item.amountValue / maxAmount) * CHART_MAX_HEIGHT,
                    ),
                  );
                  return (
                    <View
                      key={`${item.quotation}-${index}`}
                      style={styles.chartColumn}
                    >
                      <Text style={styles.chartAmount} numberOfLines={1}>
                        {item.amount}
                      </Text>
                      <View style={[styles.chartBar, { height }]} />
                      <Text style={styles.chartLabel} numberOfLines={2}>
                        {item.quotation}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </ScrollView>
          ) : (
            <Text style={styles.emptyText}>No chart data available.</Text>
          )}
        </View>

        <View style={styles.listHeader}>
          <Text style={styles.sectionTitle}>
            {data?.title?.trim() || 'Sales Performance'}
          </Text>
          <Text style={styles.sectionMeta}>
            {recordCount} {recordCount === 1 ? 'record' : 'records'}
          </Text>
        </View>

        {rows.length ? (
          rows.map((item, index) => {
            const statusStyle =
              STATUS_COLORS[item.status.toLowerCase()] || {
                bg: '#F1F5F9',
                text: '#475569',
              };

            return (
              <Pressable
                key={`${item.quotation}-${index}`}
                style={({ pressed }) => [
                  styles.rowCard,
                  { opacity: pressed ? 0.85 : 1 },
                ]}
                onPress={() => openQuotation(item)}
              >
                <View style={styles.rowTop}>
                  <Text style={styles.quotationText} numberOfLines={1}>
                    {item.quotation}
                  </Text>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: statusStyle.bg },
                    ]}
                  >
                    <Text
                      style={[styles.statusText, { color: statusStyle.text }]}
                    >
                      {item.status}
                    </Text>
                  </View>
                </View>

                <Text style={styles.customerText} numberOfLines={2}>
                  {item.customer}
                </Text>

                <View style={styles.metaGrid}>
                  {[
                    { label: 'Assigned', value: item.assigned },
                    { label: 'Amount', value: item.amount },
                    { label: 'Discount', value: item.discount },
                    { label: 'Created', value: item.created },
                    { label: 'Valid Until', value: item.validUntil },
                  ].map(meta => (
                    <View key={meta.label} style={styles.metaItem}>
                      <Text style={styles.metaLabel}>{meta.label}</Text>
                      <Text style={styles.metaValue} numberOfLines={1}>
                        {meta.value}
                      </Text>
                    </View>
                  ))}
                </View>
              </Pressable>
            );
          })
        ) : (
          <Text style={styles.emptyText}>No sales records found.</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
