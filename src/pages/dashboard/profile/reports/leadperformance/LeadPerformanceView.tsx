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
  LeadsReportData,
  ReportDetailCell,
  ReportDetailKpi,
} from '../../../../../services/apiservices/reportsApi';
import { useAppDispatch } from '../../../../../store/hooks';
import {
  hideLoader,
  showLoader,
  showToast,
} from '../../../../../store/slices/viewSlice';
import { getLeadStatusColor, textOrFallback } from '../../../../../utils/Utils';
import styles from './LeadPerformanceStyle';

const CHART_BAR_HEIGHT = 100;

const TONE_COLORS: Record<string, { icon: string; bg: string }> = {
  blue: { icon: '#2563EB', bg: '#DBEAFE' },
  teal: { icon: '#0F766E', bg: '#CCFBF1' },
  green: { icon: '#16A34A', bg: '#DCFCE7' },
  purple: { icon: '#7C3AED', bg: '#EDE9FE' },
  orange: { icon: '#EA580C', bg: '#FFEDD5' },
  yellow: { icon: '#CA8A04', bg: '#FEF9C3' },
};

const KPI_ICONS = ['users', 'user-check', 'user-x', 'calendar'] as const;


const getTone = (tone?: string | null) =>
  TONE_COLORS[(tone || 'blue').toLowerCase()] || TONE_COLORS.blue;

const cellText = (cell?: ReportDetailCell | null) =>
  textOrFallback(cell?.text?.trim() || '');

const extractLeadId = (href?: string | null) => {
  if (!href) return null;
  const match = href.match(/\/leads\/(\d+)/i);
  return match?.[1] ?? null;
};

type LeadRow = {
  customer: string;
  customerHref?: string;
  email: string;
  mobile: string;
  source: string;
  status: string;
  assigned: string;
  followUp: string;
  created: string;
};

const mapRow = (row: ReportDetailCell[]): LeadRow => ({
  customer: cellText(row[0]),
  customerHref: row[0]?.href || undefined,
  email: cellText(row[1]),
  mobile: cellText(row[2]),
  source: cellText(row[3]),
  status: cellText(row[4]),
  assigned: cellText(row[5]),
  followUp: cellText(row[6]),
  created: cellText(row[7]),
});

export default function LeadPerformanceView() {
  const route = useRoute<any>();
  const dispatch = useAppDispatch();
  const [data, setData] = useState<LeadsReportData | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const requestIdRef = useRef(0);
  const hasLoadedRef = useRef(false);

  const from = route.params?.from as string | undefined;
  const to = route.params?.to as string | undefined;

  const fetchLeadsReport = useCallback(
    async (mode: 'initial' | 'silent' | 'refresh') => {
      const requestId = ++requestIdRef.current;

      if (mode === 'initial') {
        dispatch(showLoader({ transparent: true }));
      } else if (mode === 'refresh') {
        setRefreshing(true);
      }

      try {
        const response = await reportsApi.getLeadsReport({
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
              message: response.message || 'Unable to fetch lead report.',
              type: 'error',
            }),
          );
        }
      } catch {
        if (requestId === requestIdRef.current) {
          dispatch(
            showToast({
              message: 'Something went wrong while fetching lead report.',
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
      fetchLeadsReport(hasLoadedRef.current ? 'silent' : 'initial');
    }, [fetchLeadsReport]),
  );

  const rows = useMemo(
    () => (data?.rows ?? []).map(mapRow),
    [data?.rows],
  );

  const kpis: ReportDetailKpi[] = data?.kpis ?? [];
  const recordCount = data?.count ?? data?.pagination?.total ?? rows.length;

  const openLead = (item: LeadRow) => {
    const leadId = extractLeadId(item.customerHref);
    if (!leadId) {
      dispatch(
        showToast({
          message: 'Lead details unavailable.',
          type: 'info',
        }),
      );
      return;
    }
    navigate('LeadDetail', { leadId });
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <StatusBar
        backgroundColor="#FFFFFF"
        barStyle="dark-content"
        translucent={false}
      />

      <Header
        title={data?.title?.trim() || 'Lead Performance'}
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
            onRefresh={() => fetchLeadsReport('refresh')}
          />
        }
      >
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
            {data?.title?.trim() || 'Lead Performance'}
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
                {rows.map((item, index) => (
                  <View
                    key={`${item.customer}-${index}`}
                    style={styles.chartColumn}
                  >
                    <View
                      style={[styles.chartBar, { height: CHART_BAR_HEIGHT }]}
                    />
                    <Text style={styles.chartLabel} numberOfLines={2}>
                      {item.customer}
                    </Text>
                  </View>
                ))}
              </View>
            </ScrollView>
          ) : (
            <Text style={styles.emptyText}>No chart data available.</Text>
          )}
        </View>

        <View style={styles.listHeader}>
          <Text style={styles.sectionTitle}>
            {data?.title?.trim() || 'Lead Performance'}
          </Text>
          <Text style={styles.sectionMeta}>
            {recordCount} {recordCount === 1 ? 'record' : 'records'}
          </Text>
        </View>

        {rows.length ? (
          rows.map((item, index) => {
            return (
              <Pressable
                key={`${item.customer}-${index}`}
                style={({ pressed }) => [
                  styles.rowCard,
                  { opacity: pressed ? 0.85 : 1 },
                ]}
                onPress={() => openLead(item)}
              >
                <View style={styles.rowTop}>
                  <Text style={styles.quotationText} numberOfLines={2}>
                    {item.customer}
                  </Text>
                  <View
                    style={[
                      styles.statusBadge,
                      {
                        backgroundColor: getLeadStatusColor(item.status),
                      },
                    ]}
                  >
                    <Text style={[styles.statusText, { color: '#FFFFFF' }]}>
                      {item.status}
                    </Text>
                  </View>
                </View>

                <Text style={styles.customerText} numberOfLines={1}>
                  {item.email}
                </Text>

                <View style={styles.metaGrid}>
                  {[
                    { label: 'Mobile', value: item.mobile },
                    { label: 'Source', value: item.source },
                    { label: 'Assigned', value: item.assigned },
                    { label: 'Follow-up', value: item.followUp },
                    { label: 'Created', value: item.created },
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
          <Text style={styles.emptyText}>No lead records found.</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
