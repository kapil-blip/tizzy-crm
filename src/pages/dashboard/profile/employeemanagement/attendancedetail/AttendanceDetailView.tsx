import React, { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  StatusBar,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRoute } from '@react-navigation/native';

import Header from '../../../../../components/Header';
import Icon from '../../../../../components/Icon';
import FilterOptionsModal, {
  type FilterValues,
} from '../../../../../components/FilterOptionsModal';
import { toApiDate } from '../../../../../components/DatePicker';
import FilterIcon from '../../../../../assets/images/option-filter.svg';
import { goBack } from '../../../../../navigation/NavigationService';
import { employeesApi } from '../../../../../services/apiservices/employeesApi';
import type {
  AttendanceDetailEmployee,
  AttendanceDetailResponseData,
  AttendanceDetailSummary,
  AttendanceRecord,
  EmployeesPagination,
} from '../../../../../services/apiservices/employeesApi';
import { useAppDispatch } from '../../../../../store/hooks';
import {
  hideLoader,
  showLoader,
  showToast,
} from '../../../../../store/slices/viewSlice';
import {
  getColorFromName,
  getInitialFromName,
  textOrFallback,
} from '../../../../../utils/Utils';
import styles from './AttendanceDetailStyle';

type FetchMode = 'initial' | 'silent' | 'refresh' | 'more';

type RouteParams = {
  employeeId?: number | string;
  employeeName?: string;
};

type SessionItem = {
  id: string;
  locationTitle: string;
  locationSubtitle: string;
  loginDate: string;
  checkIn: string;
  checkOut: string;
  duration: string;
  status: string;
  statusLabel: string;
  deviceIcon: 'phone-portrait-outline' | 'desktop-outline';
};

const DEFAULT_FILTERS: FilterValues = {
  dateType: 'login_date',
  fromDate: '',
  toDate: '',
  status: '',
};

const STATUS_OPTIONS = [
  { value: '', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'logged_out', label: 'Logged out' },
];

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const formatLoginDate = (value?: string | null) => {
  if (!value?.trim()) return '-';
  const raw = value.trim();
  const datePart = raw.includes('T') ? raw.split('T')[0] : raw.split(' ')[0];
  const isoMatch = datePart.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) {
    const [, year, month, day] = isoMatch;
    return `${Number(day)} ${MONTHS[Number(month) - 1]} ${year}`;
  }
  return raw;
};

const formatLoginTime = (value?: string | null) => {
  if (!value?.trim()) return '—';
  const raw = value.trim();
  if (/am|pm/i.test(raw)) return raw;

  const timeMatch = raw.match(/(\d{1,2}):(\d{2})(?::\d{2})?/);
  if (!timeMatch) return raw;

  let hours = Number(timeMatch[1]);
  const minutes = timeMatch[2];
  const suffix = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${String(hours).padStart(2, '0')}:${minutes} ${suffix}`;
};

const formatDurationMinutes = (
  minutes?: number | string | null,
  ongoing?: boolean,
) => {
  const numeric =
    typeof minutes === 'number'
      ? minutes
      : Number(String(minutes ?? '').trim());

  if (!Number.isFinite(numeric) || numeric < 0) {
    return ongoing ? '— (ongoing)' : '—';
  }

  const total = Math.round(numeric);
  const hours = Math.floor(total / 60);
  const mins = total % 60;
  let label = '';

  if (hours > 0 && mins > 0) label = `${hours}h ${mins}m`;
  else if (hours > 0) label = `${hours}h`;
  else label = `${mins}m`;

  return ongoing ? `${label} (ongoing)` : label;
};

const formatDeviceLabel = (record: AttendanceRecord) => {
  const device = (record.device || record.source || '').trim().toLowerCase();
  if (!device) return '';
  if (device === 'app' || device === 'mobile' || device === 'phone') {
    return 'Mobile';
  }
  if (device === 'web' || device === 'desktop') return 'Web';
  return device.charAt(0).toUpperCase() + device.slice(1);
};

const resolveDeviceIcon = (
  record: AttendanceRecord,
): SessionItem['deviceIcon'] => {
  const icon = (record.device_icon || '').toLowerCase();
  const device = (record.device || record.source || '').toLowerCase();
  if (
    icon.includes('desktop') ||
    icon.includes('laptop') ||
    icon.includes('monitor') ||
    device.includes('web') ||
    device.includes('desktop')
  ) {
    return 'desktop-outline';
  }
  return 'phone-portrait-outline';
};

const pickSessions = (data: AttendanceDetailResponseData): AttendanceRecord[] =>
  data.sessions ??
  data.attendance ??
  data.logins ??
  data.records ??
  data.employees ??
  [];

const mapSession = (record: AttendanceRecord, index: number): SessionItem => {
  const loginAt = record.login_at || '';
  const logoutAt = record.logout_at || '';
  const statusRaw =
    record.status?.trim() ||
    record.account_status?.trim() ||
    (record.session_open === true
      ? 'active'
      : record.session_open === false
        ? 'logged_out'
        : '');
  const statusLabel =
    record.status_label?.trim() ||
    record.account_status_label?.trim() ||
    statusRaw ||
    '-';
  const ongoing =
    statusRaw.toLowerCase() === 'active' || record.session_open === true;

  const deviceLabel = formatDeviceLabel(record);
  const ip = record.ip_address?.trim() || record.ip?.trim() || '';
  const locationTitle =
    record.location_label?.trim() ||
    record.device_label?.trim() ||
    record.location?.trim() ||
    (deviceLabel ? `${deviceLabel} Login` : 'Login');

  return {
    id: String(
      record.session_id ??
        record.id ??
        `${record.employee_id ?? 'session'}-${loginAt || index}`,
    ),
    locationTitle: textOrFallback(locationTitle),
    locationSubtitle:
      deviceLabel && ip
        ? `${deviceLabel} · ${ip}`
        : ip || deviceLabel || '-',
    loginDate: formatLoginDate(
      record.login_date || (loginAt.includes('T') ? loginAt : ''),
    ),
    checkIn: formatLoginTime(
      record.check_in ||
        record.login_time ||
        (loginAt.includes('T') ? loginAt.split('T')[1]?.slice(0, 8) : '') ||
        loginAt,
    ),
    checkOut: record.check_out
      ? formatLoginTime(record.check_out)
      : logoutAt
        ? formatLoginTime(
            logoutAt.includes('T')
              ? logoutAt.split('T')[1]?.slice(0, 8)
              : logoutAt,
          )
        : '—',
    duration:
      record.duration_label?.trim() ||
      (typeof record.duration === 'string' && record.duration.trim()
        ? record.duration.trim()
        : '') ||
      formatDurationMinutes(record.duration_minutes, ongoing),
    status: statusRaw || '-',
    statusLabel,
    deviceIcon: resolveDeviceIcon(record),
  };
};

export default function AttendanceDetailView() {
  const dispatch = useAppDispatch();
  const route = useRoute();
  const params = (route.params || {}) as RouteParams;
  const employeeId = params.employeeId;

  const [filterVisible, setFilterVisible] = useState(false);
  const [appliedFilters, setAppliedFilters] =
    useState<FilterValues>(DEFAULT_FILTERS);
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [employee, setEmployee] = useState<AttendanceDetailEmployee | null>(
    null,
  );
  const [summary, setSummary] = useState<AttendanceDetailSummary | null>(null);
  const [showing, setShowing] = useState<{
    from: number;
    to: number;
    total: number;
  } | null>(null);
  const [pagination, setPagination] = useState<EmployeesPagination | null>(
    null,
  );
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const requestIdRef = useRef(0);
  const hasLoadedRef = useRef(false);
  const loadingMoreRef = useRef(false);

  const fetchDetail = useCallback(
    async (page: number, mode: FetchMode) => {
      if (!employeeId) {
        dispatch(
          showToast({
            message: 'Employee id is missing.',
            type: 'error',
          }),
        );
        return;
      }

      const requestId = ++requestIdRef.current;

      if (mode === 'initial') {
        dispatch(showLoader({ transparent: true }));
      } else if (mode === 'refresh') {
        setRefreshing(true);
      } else if (mode === 'more') {
        loadingMoreRef.current = true;
        setLoadingMore(true);
      }

      try {
        const response = await employeesApi.getEmployeeAttendanceDetail(
          employeeId,
          {
            page,
            status: appliedFilters.status || undefined,
            from: toApiDate(appliedFilters.fromDate) || undefined,
            to: toApiDate(appliedFilters.toDate) || undefined,
          },
        );
        if (requestId !== requestIdRef.current) return;

        if (response.success && response.data) {
          const mapped = pickSessions(response.data).map(mapSession);
          setSessions(prev =>
            page <= 1
              ? mapped
              : [
                  ...prev,
                  ...mapped.filter(
                    item => !prev.some(existing => existing.id === item.id),
                  ),
                ],
          );
          setPagination(response.data.pagination ?? null);

          if (page <= 1) {
            setEmployee(response.data.employee ?? null);
            setSummary(response.data.summary ?? null);
            const showingData = response.data.showing;
            if (
              showingData &&
              showingData.from != null &&
              showingData.to != null &&
              showingData.total != null
            ) {
              setShowing({
                from: Number(showingData.from),
                to: Number(showingData.to),
                total: Number(showingData.total),
              });
            } else if (response.data.pagination) {
              const total = response.data.pagination.total ?? mapped.length;
              setShowing({
                from: mapped.length ? 1 : 0,
                to: mapped.length,
                total,
              });
            } else {
              setShowing(
                mapped.length
                  ? { from: 1, to: mapped.length, total: mapped.length }
                  : null,
              );
            }
          }

          hasLoadedRef.current = true;
        } else {
          dispatch(
            showToast({
              message:
                response.message || 'Unable to fetch attendance detail.',
              type: 'error',
            }),
          );
        }
      } catch {
        if (requestId === requestIdRef.current) {
          dispatch(
            showToast({
              message: 'Something went wrong while fetching attendance detail.',
              type: 'error',
            }),
          );
        }
      } finally {
        if (mode === 'initial') dispatch(hideLoader());
        if (requestId === requestIdRef.current) {
          setRefreshing(false);
          loadingMoreRef.current = false;
          setLoadingMore(false);
        }
      }
    },
    [appliedFilters, dispatch, employeeId],
  );

  useFocusEffect(
    useCallback(() => {
      fetchDetail(1, hasLoadedRef.current ? 'silent' : 'initial');
    }, [fetchDetail]),
  );

  const handleLoadMore = () => {
    if (!pagination || loadingMoreRef.current || refreshing) return;
    if (pagination.current_page >= pagination.last_page) return;
    fetchDetail(pagination.current_page + 1, 'more');
  };

  const displayName =
    employee?.name?.trim() || params.employeeName?.trim() || 'Employee';
  const displayRole =
    employee?.role_label?.trim() ||
    employee?.role?.trim()?.replace(/_/g, ' ') ||
    '';
  const displayEmail = employee?.email?.trim() || '';
  const profileMeta = [displayRole, displayEmail].filter(Boolean).join(' · ');
  const avatarUrl =
    employee?.avatar_url?.trim() ||
    employee?.profile_image_url?.trim() ||
    '';

  const showingLabel = (() => {
    if (showing) {
      if (!showing.total) return 'Showing 0 sessions';
      if (!sessions.length) return `Showing 0 from ${showing.total} sessions`;
      return `Showing ${showing.from} - ${showing.to} from ${showing.total} sessions`;
    }
    if (!sessions.length) return '';
    return `Showing ${sessions.length} session${
      sessions.length === 1 ? '' : 's'
    }`;
  })();

  const getStatusStyle = (status: string) => {
    const normalized = status.toLowerCase().replace(/\s+/g, '_');
    if (normalized === 'active') return styles.statusActive;
    if (normalized === 'logged_out' || normalized === 'inactive') {
      return styles.statusLoggedOut;
    }
    return styles.statusDefault;
  };

  const renderItem = ({ item }: { item: SessionItem }) => (
    <View style={styles.card}>
      <View style={styles.cardTopRow}>
        <View style={styles.deviceIconWrap}>
          <Icon
            family="Ionicons"
            name={item.deviceIcon}
            size={16}
            color="#0565C9"
          />
        </View>

        <View style={styles.locationWrap}>
          <Text style={styles.locationTitle} numberOfLines={1}>
            {item.locationTitle}
          </Text>
          <Text style={styles.locationSubtitle} numberOfLines={1}>
            {item.locationSubtitle}
          </Text>
        </View>

        <View style={[styles.statusBadge, getStatusStyle(item.status)]}>
          <Text style={styles.statusText}>{item.statusLabel}</Text>
        </View>
      </View>

      <View style={styles.dateRow}>
        <Icon
          family="Ionicons"
          name="calendar-outline"
          size={14}
          color="#8A94A6"
        />
        <Text style={styles.dateText}>{item.loginDate}</Text>
      </View>

      <View style={styles.divider} />

      <View style={styles.metricsRow}>
        <View style={styles.metricItem}>
          <Text style={styles.metricLabel}>Check In</Text>
          <Text style={styles.metricValue}>{item.checkIn}</Text>
        </View>
        <View style={styles.metricItem}>
          <Text style={styles.metricLabel}>Check Out</Text>
          <Text style={styles.metricValue}>{item.checkOut}</Text>
        </View>
        <View style={styles.metricItem}>
          <Text style={styles.metricLabel}>Duration</Text>
          <Text style={styles.metricValue}>{item.duration}</Text>
        </View>
      </View>
    </View>
  );

  const listHeader = (
    <>
      <View style={styles.profileCard}>
        <View style={styles.profileTopRow}>
          <View
            style={[
              styles.avatar,
              { backgroundColor: getColorFromName(displayName) },
            ]}
          >
            {avatarUrl ? (
              <Image source={{ uri: avatarUrl }} style={styles.avatarImage} />
            ) : (
              <Text style={styles.avatarText}>
                {getInitialFromName(displayName)}
              </Text>
            )}
          </View>

          <View style={styles.profileInfo}>
            <Text style={styles.profileName} numberOfLines={1}>
              {displayName}
            </Text>
            {profileMeta ? (
              <Text style={styles.profileMeta} numberOfLines={2}>
                {profileMeta}
              </Text>
            ) : null}
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>
              {summary?.total_sessions ?? 0}
            </Text>
            <Text style={styles.statLabel}>Total sessions</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{summary?.today ?? 0}</Text>
            <Text style={styles.statLabel}>Today</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>
              {summary?.open ?? summary?.active ?? 0}
            </Text>
            <Text style={styles.statLabel}>Active</Text>
          </View>
        </View>
      </View>

      <View style={styles.toolbarRow}>
        {showingLabel ? (
          <Text style={styles.countText}>{showingLabel}</Text>
        ) : (
          <View style={{ flex: 1 }} />
        )}

        <Pressable
          style={({ pressed }) => [
            styles.filterButton,
            { opacity: pressed ? 0.7 : 1 },
          ]}
          onPress={() => setFilterVisible(true)}
          accessibilityRole="button"
          accessibilityLabel="Open filters"
        >
          <FilterIcon width={20} height={20} />
        </Pressable>
      </View>
    </>
  );

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <StatusBar
        backgroundColor="#FFFFFF"
        barStyle="dark-content"
        translucent={false}
      />

      <Header
        title="Attendance Detail"
        leftIconType="back"
        onLeftPress={() => goBack()}
      />
      <View style={styles.bottomShadow} />

      <View style={styles.content}>
        <FlatList
          data={sessions}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          ListHeaderComponent={listHeader}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshing={refreshing}
          onRefresh={() => fetchDetail(1, 'refresh')}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.4}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No attendance sessions found.</Text>
          }
          ListFooterComponent={
            loadingMore ? (
              <ActivityIndicator style={styles.footerLoader} color="#075DB3" />
            ) : null
          }
        />
      </View>

      <FilterOptionsModal
        visible={filterVisible}
        onClose={() => setFilterVisible(false)}
        value={appliedFilters}
        statusOptions={STATUS_OPTIONS}
        showDateFilters
        showDateType={false}
        dateRangeLabel="Login Date"
        onApply={setAppliedFilters}
      />
    </SafeAreaView>
  );
}
