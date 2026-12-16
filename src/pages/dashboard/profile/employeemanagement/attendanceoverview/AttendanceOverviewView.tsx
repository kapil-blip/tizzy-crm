import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  PermissionsAndroid,
  Platform,
  Pressable,
  StatusBar,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';

import Header from '../../../../../components/Header';
import Icon from '../../../../../components/Icon';
import FilterOptionsModal, {
  type FilterValues,
} from '../../../../../components/FilterOptionsModal';
import { toApiDate } from '../../../../../components/DatePicker';
import FilterIcon from '../../../../../assets/images/option-filter.svg';
import { goBack, navigate } from '../../../../../navigation/NavigationService';
import { employeesApi } from '../../../../../services/apiservices/employeesApi';
import type {
  AttendanceCards,
  AttendanceRecord,
  AttendanceResponseData,
  EmployeesPagination,
} from '../../../../../services/apiservices/employeesApi';
import { useAppDispatch, useAppSelector } from '../../../../../store/hooks';
import {
  hideLoader,
  showLoader,
  showToast,
} from '../../../../../store/slices/viewSlice';
import { textOrFallback } from '../../../../../utils/Utils';
import styles from './AttendanceOverviewStyle';

type FetchMode = 'initial' | 'silent' | 'refresh' | 'more';

type AttendanceItem = {
  id: string;
  employeeId: string;
  name: string;
  status: string;
  statusLabel: string;
  loginDate: string;
  checkIn: string;
  checkOut: string;
  workingHrs: string;
  locationTitle: string;
  locationSubtitle: string;
  deviceIcon: 'phone-portrait-outline' | 'desktop-outline';
};

const SEARCH_DEBOUNCE_MS = 400;

const DEFAULT_FILTERS: FilterValues = {
  dateType: 'login_date',
  fromDate: '',
  toDate: '',
  status: '',
  role: '',
};

const STATUS_OPTIONS = [
  { value: '', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'logged_out', label: 'Logged out' },
];

const ROLE_OPTIONS = [
  { value: '', label: 'All Roles' },
  { value: 'Admin', label: 'Admin' },
  { value: 'Account Manager', label: 'Account Manager' },
  { value: 'Marketing Manager', label: 'Marketing Manager' },
  { value: 'Sales Executive', label: 'Sales Executive' },
  { value: 'product_designer', label: 'Product Designer' },
  { value: 'executive', label: 'Executive' },
  { value: 'user', label: 'User' },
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

const MONTH_FULL = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const isAdminOrSuperAdmin = (role?: string | null) => {
  const normalized = (role || '').trim().toLowerCase().replace(/\s+/g, '_');
  return (
    normalized === 'admin' ||
    normalized === 'super_admin' ||
    normalized === 'superadmin'
  );
};

const formatLoginDate = (value?: string | null) => {
  if (!value?.trim()) return '-';
  const raw = value.trim();

  const datePart = raw.includes('T') ? raw.split('T')[0] : raw.split(' ')[0];
  const isoMatch = datePart.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) {
    const [, year, month, day] = isoMatch;
    return `${Number(day)} ${MONTHS[Number(month) - 1]} ${year}`;
  }

  const slashMatch = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (slashMatch) {
    const [, day, month, year] = slashMatch;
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

const parseDateValue = (value?: string | null) => {
  if (!value?.trim()) return null;
  const date = new Date(value.trim());
  return Number.isNaN(date.getTime()) ? null : date;
};

const formatDuration = (ms: number) => {
  if (!Number.isFinite(ms) || ms <= 0) return '—';
  const totalMinutes = Math.round(ms / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours <= 0) return `${minutes}m`;
  if (minutes <= 0) return `${hours}h`;
  return `${hours}h ${minutes}m`;
};

const resolveWorkingHrs = (record: AttendanceRecord) => {
  const labeled =
    record.working_hours_label?.trim() ||
    record.duration_label?.trim() ||
    (typeof record.working_hrs === 'string' ? record.working_hrs.trim() : '') ||
    (typeof record.working_hours === 'string'
      ? record.working_hours.trim()
      : '') ||
    (typeof record.duration === 'string' ? record.duration.trim() : '');

  if (labeled) return labeled;

  if (typeof record.working_hrs === 'number') {
    return `${record.working_hrs}h`;
  }
  if (typeof record.working_hours === 'number') {
    return `${record.working_hours}h`;
  }

  const start = parseDateValue(record.login_at);
  const end = parseDateValue(record.logout_at);
  if (start && end) return formatDuration(end.getTime() - start.getTime());

  return '—';
};

const formatSourceLabel = (record: AttendanceRecord) => {
  const source = (record.source || record.device || '').trim().toLowerCase();
  if (!source) return '';
  if (source === 'app' || source === 'mobile') return 'App';
  if (source === 'web' || source === 'desktop') return 'Web';
  return source.charAt(0).toUpperCase() + source.slice(1);
};

const formatLocationSubtitle = (record: AttendanceRecord) => {
  const sourceLabel = formatSourceLabel(record);
  const ip = record.ip_address?.trim() || record.ip?.trim() || '';
  if (sourceLabel && ip) return `${sourceLabel} • ${ip}`;
  if (ip) return ip;
  return sourceLabel || '';
};

const resolveDeviceIcon = (
  record: AttendanceRecord,
): AttendanceItem['deviceIcon'] => {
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

const pickRecords = (data: AttendanceResponseData): AttendanceRecord[] =>
  data.attendance ??
  data.logins ??
  data.records ??
  data.employees ??
  [];

const mapAttendance = (
  record: AttendanceRecord,
  index: number,
  isAdmin: boolean,
): AttendanceItem => {
  const employee = record.employee;
  const name =
    record.name?.trim() ||
    record.employee_name?.trim() ||
    employee?.name?.trim() ||
    '';
  const loginAt = record.login_at || record.last_login_at || '';
  const logoutAt = record.logout_at || '';
  const loginDateSource =
    record.login_date || (loginAt.includes('T') ? loginAt : '');
  const checkInSource =
    record.check_in ||
    record.login_time ||
    (loginAt.includes('T') ? loginAt.split('T')[1]?.slice(0, 8) : '') ||
    loginAt;
  const checkOutSource =
    record.check_out ||
    (logoutAt.includes('T') ? logoutAt.split('T')[1]?.slice(0, 8) : '') ||
    logoutAt;

  const statusRaw =
    record.account_status?.trim() ||
    record.status?.trim() ||
    (record.session_open === true
      ? 'active'
      : record.session_open === false
        ? 'logged_out'
        : '');

  const statusLabel =
    record.account_status_label?.trim() ||
    record.status?.trim() ||
    statusRaw ||
    '-';

  const locationLabel =
    record.location?.trim() ||
    record.location_label?.trim() ||
    record.device_label?.trim() ||
    '';
  const subtitle = formatLocationSubtitle(record);

  const employeeId = String(
    record.employee_id ?? employee?.id ?? record.id ?? '',
  );

  return {
    id: String(
      record.session_id ??
      record.id ??
      `${employeeId || 'row'}-${loginAt || index}`,
    ),
    employeeId,
    name: textOrFallback(name),
    status: statusRaw || '-',
    statusLabel,
    loginDate: formatLoginDate(loginDateSource),
    checkIn: formatLoginTime(checkInSource),
    checkOut: checkOutSource ? formatLoginTime(checkOutSource) : '—',
    workingHrs: resolveWorkingHrs(record),
    locationTitle: isAdmin
      ? textOrFallback(name || locationLabel)
      : textOrFallback(locationLabel || name),
    locationSubtitle: isAdmin
      ? [locationLabel, subtitle].filter(Boolean).join(' • ') || subtitle
      : subtitle,
    deviceIcon: resolveDeviceIcon(record),
  };
};

const formatMonthTitle = (cards?: AttendanceCards | null, date?: string | null) => {
  if (cards?.month_label?.trim()) return cards.month_label.trim();
  if (cards?.period_label?.trim()) return cards.period_label.trim();

  const raw = cards?.date?.trim() || date?.trim() || '';
  const isoMatch = raw.match(/^(\d{4})-(\d{2})/);
  if (isoMatch) {
    const year = isoMatch[1];
    const monthIndex = Number(isoMatch[2]) - 1;
    if (monthIndex >= 0 && monthIndex < 12) {
      return `This Month - ${MONTH_FULL[monthIndex]} ${year}`;
    }
  }

  const now = new Date();
  return `This Month - ${MONTH_FULL[now.getMonth()]} ${now.getFullYear()}`;
};

const resolveWorkingHrsCardValue = (cards?: AttendanceCards | null) => {
  if (!cards) return { value: '0', unit: 'HRS' };

  if (cards.working_hours_label?.trim()) {
    const label = cards.working_hours_label.trim();
    const match = label.match(/^(\d+(?:\.\d+)?)\s*(.*)$/);
    if (match) {
      return {
        value: match[1],
        unit: (match[2] || 'HRS').toUpperCase(),
      };
    }
    return { value: label, unit: '' };
  }

  const raw = cards.working_hrs ?? cards.working_hours ?? 0;
  return {
    value: String(raw),
    unit: 'HRS',
  };
};

export default function AttendanceOverviewView() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(state => state.auth.user);
  const isAdmin = isAdminOrSuperAdmin(user?.role);

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filterVisible, setFilterVisible] = useState(false);
  const [appliedFilters, setAppliedFilters] =
    useState<FilterValues>(DEFAULT_FILTERS);
  const [records, setRecords] = useState<AttendanceItem[]>([]);
  const [cards, setCards] = useState<AttendanceCards | null>(null);
  const [pageTitle, setPageTitle] = useState('Login Overview');
  const [responseDate, setResponseDate] = useState<string | null>(null);
  const [pagination, setPagination] = useState<EmployeesPagination | null>(
    null,
  );
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const requestIdRef = useRef(0);
  const hasLoadedRef = useRef(false);
  const loadingMoreRef = useRef(false);

  useEffect(() => {
    const timer = setTimeout(
      () => setDebouncedSearch(search.trim()),
      SEARCH_DEBOUNCE_MS,
    );
    return () => clearTimeout(timer);
  }, [search]);

  const fetchAttendance = useCallback(
    async (page: number, mode: FetchMode) => {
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
        const response = await employeesApi.getEmployeeAttendance({
          page,
          search: debouncedSearch,
          status: appliedFilters.status || undefined,
          role: appliedFilters.role?.trim() || undefined,
          from: toApiDate(appliedFilters.fromDate) || undefined,
          to: toApiDate(appliedFilters.toDate) || undefined,
        });
        if (requestId !== requestIdRef.current) return;

        if (response.success && response.data) {
          const mapped = pickRecords(response.data).map((item, index) =>
            mapAttendance(item, index, isAdmin),
          );
          setRecords(prev =>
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
            setCards(response.data.cards ?? null);
            setResponseDate(response.data.date ?? response.data.cards?.date ?? null);
            if (response.data.title?.trim()) {
              setPageTitle(response.data.title.trim());
            }
          }
          hasLoadedRef.current = true;
        } else {
          dispatch(
            showToast({
              message: response.message || 'Unable to fetch attendance.',
              type: 'error',
            }),
          );
        }
      } catch {
        if (requestId === requestIdRef.current) {
          dispatch(
            showToast({
              message: 'Something went wrong while fetching attendance.',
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
    [appliedFilters, debouncedSearch, dispatch, isAdmin],
  );

  useFocusEffect(
    useCallback(() => {
      fetchAttendance(1, hasLoadedRef.current ? 'silent' : 'initial');
    }, [fetchAttendance]),
  );

  const handleLoadMore = () => {
    if (!pagination || loadingMoreRef.current || refreshing) return;
    if (pagination.current_page >= pagination.last_page) return;
    fetchAttendance(pagination.current_page + 1, 'more');
  };

  const employeeMonthTitle = useMemo(
    () => formatMonthTitle(cards, responseDate),
    [cards, responseDate],
  );

  const workingHrsCard = useMemo(
    () => resolveWorkingHrsCardValue(cards),
    [cards],
  );

  const getStatusStyle = (status: string) => {
    const normalized = status.toLowerCase().replace(/\s+/g, '_');
    if (normalized === 'active') {
      return styles.statusActive;
    }
    return styles.statusInactive;
  };
  const getStatusTextStyle = (status: string) => {
    const normalized = status.toLowerCase().replace(/\s+/g, '_');
    if (normalized === 'active') {
      return styles.statusTextActive;
    }
    return styles.statusTextInactive;
  };

  const handleOpenDetail = (item: AttendanceItem) => {
    if (!item.employeeId) {
      dispatch(
        showToast({
          message: 'Employee id is missing for this record.',
          type: 'error',
        }),
      );
      return;
    }

    navigate('AttendanceDetail', {
      employeeId: item.employeeId,
      employeeName: item.name,
    });
  };

  const handleExportCsv = async () => {
    try {
      if (Platform.OS === 'android' && Number(Platform.Version) <= 28) {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          dispatch(
            showToast({
              message: 'Storage permission is required to export CSV.',
              type: 'error',
            }),
          );
          return;
        }
      }

      dispatch(showLoader({ transparent: true }));
      const result = await employeesApi.exportEmployeeAttendanceCsv({
        search: debouncedSearch || undefined,
        status: appliedFilters.status || undefined,
        role: appliedFilters.role?.trim() || undefined,
        from: toApiDate(appliedFilters.fromDate) || undefined,
        to: toApiDate(appliedFilters.toDate) || undefined,
      });
      dispatch(
        showToast({
          message:
            Platform.OS === 'android'
              ? `Saved to Downloads: ${result.fileName}`
              : `Saved: ${result.fileName}`,
          type: 'success',
        }),
      );
    } catch (error) {
      console.log('Attendance CSV export error:', error);
      dispatch(
        showToast({
          message: 'Unable to export attendance CSV.',
          type: 'error',
        }),
      );
    } finally {
      dispatch(hideLoader());
    }
  };

  const renderItem = ({ item }: { item: AttendanceItem }) => (
    <Pressable
      style={({ pressed }) => [styles.card, { opacity: pressed ? 0.85 : 1 }]}
      onPress={() => handleOpenDetail(item)}
    >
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
          {item.locationSubtitle ? (
            <Text style={styles.locationSubtitle} numberOfLines={1}>
              {item.locationSubtitle}
            </Text>
          ) : null}
        </View>

        <View style={[styles.statusBadge, getStatusStyle(item.status)]}>
          <Text style={[styles.statusText, getStatusTextStyle(item.status)]}>
            {item.statusLabel}
          </Text>
        </View>
      </View>

      <View style={styles.dateRow}>
        <Icon
          family="Ionicons"
          name="calendar-outline"
          size={14}
          color="#666666"
        />
        <Text style={styles.dateText}>{item.loginDate}</Text>
      </View>

      <View style={styles.divider} />

      <View style={styles.metricsRow}>
        <View style={styles.metricItem}>
          <Text style={styles.metricLabel}>Check-In</Text>
          <Text style={styles.metricValue}>{item.checkIn}</Text>
        </View>
        <View style={styles.metricItem}>
          <Text style={styles.metricLabel}>Check-Out</Text>
          <Text style={styles.metricValue}>{item.checkOut}</Text>
        </View>
        <View style={styles.metricItem}>
          <Text style={styles.metricLabel}>Working Hrs</Text>
          <Text style={styles.metricValue}>{item.workingHrs}</Text>
        </View>
      </View>
    </Pressable>
  );

  const listHeader = (
    <>
      <View style={styles.searchRow}>
        <View style={styles.searchContainer}>
          <Icon family="Feather" name="search" size={18} color="#737B86" />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Quick Search..."
            placeholderTextColor="#9AA9BF"
            style={styles.searchInput}
            returnKeyType="search"
          />
        </View>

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

        {!isAdmin ? (
          <Pressable
            style={({ pressed }) => [
              styles.exportButton,
              { opacity: pressed ? 0.7 : 1 },
            ]}
            onPress={handleExportCsv}
            accessibilityRole="button"
            accessibilityLabel="Export attendance CSV"
          >
            <Icon
              family="Feather"
              name="download"
              size={18}
              color="#0565C9"
            />
          </Pressable>
        ) : null}
      </View>

      {isAdmin ? (
        <View style={styles.adminSummaryRow}>
          <View style={styles.adminSummaryItem}>
            <Text style={styles.adminSummaryValue}>
              {cards?.total_employees ?? 0}
            </Text>
            <Text style={styles.adminSummaryLabel}>Total</Text>
          </View>
          <View style={styles.adminSummaryItem}>
            <Text style={styles.adminSummaryValue}>{cards?.present ?? 0}</Text>
            <Text style={styles.adminSummaryLabel}>Present</Text>
          </View>
          <View style={styles.adminSummaryItem}>
            <Text style={styles.adminSummaryValue}>{cards?.late ?? 0}</Text>
            <Text style={styles.adminSummaryLabel}>Late</Text>
          </View>
          <View style={styles.adminSummaryItem}>
            <Text style={styles.adminSummaryValue}>{cards?.absent ?? 0}</Text>
            <Text style={styles.adminSummaryLabel}>Absent</Text>
          </View>
        </View>
      ) : (
        <View style={styles.employeeSummaryCard}>
          <Text style={styles.employeeSummaryTitle}>{employeeMonthTitle}</Text>
          <View style={styles.employeeSummaryRow}>
            <View style={styles.employeeSummaryItem}>
              <Text style={styles.employeeSummaryValue}>
                {cards?.present ?? 0}
              </Text>
              <Text style={styles.employeeSummaryLabel}>Present</Text>
            </View>
            <View style={styles.employeeSummaryItem}>
              <Text style={styles.employeeSummaryValue}>
                {cards?.absent ?? 0}
              </Text>
              <Text style={styles.employeeSummaryLabel}>Absent</Text>
            </View>
            <View style={styles.employeeSummaryItem}>
              <View style={styles.employeeSummaryValueRow}>
                <Text style={styles.employeeSummaryValue}>
                  {workingHrsCard.value}
                </Text>
                {workingHrsCard.unit ? (
                  <Text style={styles.employeeSummaryUnit}>
                    {workingHrsCard.unit}
                  </Text>
                ) : null}
              </View>
              <Text style={styles.employeeSummaryLabel}>Working Hrs</Text>
            </View>
          </View>
        </View>
      )}
      {isAdmin ? (
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Employee Attendance</Text>
          <View style={styles.sectionHeaderActions}>
            <Pressable
              style={({ pressed }) => [
                styles.exportCsvChip,
                { opacity: pressed ? 0.75 : 1 },
              ]}
              onPress={handleExportCsv}
              accessibilityRole="button"
              accessibilityLabel="Export CSV"
            >
              <Icon
                family="Feather"
                name="download"
                size={14}
                color="#0565C9"
              />
              <Text style={styles.exportCsvChipText}>Export CSV</Text>
            </Pressable>
            <Text style={styles.sectionSubtitle}>(Today)</Text>
          </View>
        </View>
      ) : null}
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
        title={pageTitle}
        leftIconType="back"
        onLeftPress={() => goBack()}
      />
      <View style={styles.bottomShadow} />

      <View style={styles.content}>
        <FlatList
          data={records}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          ListHeaderComponent={listHeader}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshing={refreshing}
          onRefresh={() => fetchAttendance(1, 'refresh')}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.4}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No attendance records found.</Text>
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
        roleOptions={ROLE_OPTIONS}
        showDateFilters
        showDateType={false}
        dateRangeLabel="Login Date"
        onApply={setAppliedFilters}
      />
    </SafeAreaView>
  );
}
