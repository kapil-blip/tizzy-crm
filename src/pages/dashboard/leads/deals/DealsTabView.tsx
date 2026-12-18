import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import Icon from '../../../../components/Icon';
import { toApiDate } from '../../../../components/DatePicker';
import FilterOptionsModal, {
  type FilterOption,
  type FilterValues,
} from '../../../../components/FilterOptionsModal';
import FilterIcon from '../../../../assets/images/option-filter.svg';
import { navigate } from '../../../../navigation/NavigationService';
import { dealsApi } from '../../../../services';
import type {
  CrmDeal,
  DealsFilterOption,
  DealsFilters,
  DealsPagination,
} from '../../../../services';
import { useAppDispatch } from '../../../../store/hooks';
import {
  hideLoader,
  showLoader,
  showToast,
} from '../../../../store/slices/viewSlice';
import {
  formatDate,
  getColorFromName,
  getInitialFromName,
  textOrFallback,
} from '../../../../utils/Utils';
import { COLORS } from '../../../../assets/themes/colors';
import styles from './DealsTabStyle';

const DEFAULT_DEALS_FILTERS: FilterValues = {
  dateType: 'created',
  fromDate: '',
  toDate: '',
  status: '',
  month: '',
  paymentStatus: '',
  dealType: '',
  assignedTo: '',
  poStatus: '',
  sort: 'created_at',
  sortDir: 'desc',
};

type DealCard = {
  id: string;
  quotationNo: string;
  companyName: string;
  contactName: string;
  planName: string;
  planMeta: string;
  assignedTo: string;
  createdOn: string;
  statusLabel: string;
  statusKey: string;
  orderNo: string;
  orderStatusLabel: string;
  orderStatusKey: string;
  paymentStatusLabel: string;
  paymentStatusKey: string;
};

type FetchMode = 'initial' | 'silent' | 'refresh' | 'more';

const SEARCH_DEBOUNCE_MS = 400;

const FALLBACK_DATE_TYPES: FilterOption[] = [
  { value: 'created', label: 'Created Date' },
  { value: 'updated', label: 'Updated Date' },
];

const FALLBACK_STATUSES: FilterOption[] = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'active', label: 'Active' },
  { value: 'refunded', label: 'Refunded' },
];

const FALLBACK_PAYMENT_STATUSES: FilterOption[] = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'paid', label: 'Paid' },
  { value: 'refunded', label: 'Refunded' },
];

const FALLBACK_PO_STATUSES: FilterOption[] = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'Pending PO' },
  { value: 'po_done', label: 'PO Done' },
  { value: 'placed', label: 'Order Placed' },
];

const FALLBACK_SORT_OPTIONS: FilterOption[] = [
  { value: 'created_at', label: 'Created' },
  { value: 'updated_at', label: 'Updated' },
  { value: 'company_name', label: 'Company' },
  { value: 'quotation_no', label: 'Quotation No' },
  { value: 'total_amount', label: 'Amount' },
  { value: 'assigned_to', label: 'Employee' },
  { value: 'deal_type', label: 'Deal Type' },
  { value: 'plan_name', label: 'Plan' },
];

const FALLBACK_SORT_DIR: FilterOption[] = [
  { value: 'desc', label: 'Descending' },
  { value: 'asc', label: 'Ascending' },
];

const formatAmount = (value?: number | null) => {
  if (value == null || Number.isNaN(Number(value))) return '-';
  return `₹ ${Number(value).toLocaleString('en-IN', {
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
};

const mapOption = (item: DealsFilterOption): FilterOption | null => {
  const value =
    item.value != null && item.value !== ''
      ? String(item.value)
      : item.name?.trim() ||
        (item.id != null ? String(item.id) : '');
  const label = item.label?.trim() || item.name?.trim() || value;
  if (value === '' && !label) return null;
  return {
    value: value === '' && label === 'All' ? '' : value || label,
    label: label || value || 'All',
  };
};

const mapOptions = (
  items?: DealsFilterOption[] | null,
  fallback: FilterOption[] = [],
  ensureAll = false,
): FilterOption[] => {
  const mapped = (items ?? [])
    .map(mapOption)
    .filter((item): item is FilterOption => !!item);

  if (!mapped.length) return fallback;

  if (ensureAll && !mapped.some(item => item.value === '')) {
    return [{ value: '', label: 'All' }, ...mapped];
  }

  return mapped;
};

const mapEmployeeOptions = (filters?: DealsFilters | null): FilterOption[] => {
  const fromFilters = mapOptions(filters?.employees, [], true);
  if (fromFilters.length) return fromFilters;

  const input = filters?.inputs?.find(
    item => item.key === 'assigned_to' || item.key === 'employee',
  );
  return mapOptions(input?.options, [{ value: '', label: 'All' }], true);
};

const mapDeal = (item: CrmDeal): DealCard => {
  const quantity =
    item.quantity != null && item.quantity > 0
      ? `${item.quantity} Licenses`
      : '';
  const planMeta = [
    item.deal_type_label?.trim() || item.deal_type?.trim() || '',
    quantity,
    item.quotation_period?.trim() || '',
    formatAmount(item.total_amount),
  ]
    .filter(Boolean)
    .join(' · ');

  return {
    id: String(item.id),
    quotationNo: textOrFallback(item.quotation_no),
    companyName: textOrFallback(item.company_name),
    contactName: textOrFallback(item.name),
    planName: textOrFallback(item.plan_name),
    planMeta: planMeta || '-',
    assignedTo: textOrFallback(item.assigned_to),
    createdOn: formatDate(item.created_at),
    statusLabel: textOrFallback(item.status_label || item.status),
    statusKey: (item.status || '').toLowerCase(),
    orderNo: item.crm_order_no?.trim() || '',
    orderStatusLabel: textOrFallback(
      item.order_status_label || item.order_status || item.status_label || item.status,
    ),
    orderStatusKey: (
      item.order_status ||
      item.status ||
      ''
    ).toLowerCase(),
    paymentStatusLabel: textOrFallback(
      item.payment_status_label || item.payment_status,
    ),
    paymentStatusKey: (item.payment_status || '').toLowerCase(),
  };
};

const getDealBadgeTone = (key: string) => {
  switch (key) {
    case 'active':
    case 'paid':
    case 'completed':
    case 'success':
      return 'success' as const;
    case 'pending':
    case 'partial':
    case 'partially_paid':
      return 'warning' as const;
    case 'refunded':
    case 'failed':
    case 'cancelled':
    case 'canceled':
      return 'danger' as const;
    default:
      return 'neutral' as const;
  }
};

export default function DealsTabView() {
  const dispatch = useAppDispatch();
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filterVisible, setFilterVisible] = useState(false);
  const [appliedFilters, setAppliedFilters] = useState<FilterValues>(
    DEFAULT_DEALS_FILTERS,
  );
  const [filterMeta, setFilterMeta] = useState<DealsFilters | null>(null);
  const [deals, setDeals] = useState<DealCard[]>([]);
  const [pagination, setPagination] = useState<DealsPagination | null>(null);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const requestIdRef = useRef(0);
  const hasLoadedRef = useRef(false);
  const loadingMoreRef = useRef(false);
  const pageRef = useRef(1);

  useEffect(() => {
    const timer = setTimeout(
      () => setDebouncedSearch(search.trim()),
      SEARCH_DEBOUNCE_MS,
    );
    return () => clearTimeout(timer);
  }, [search]);

  const dateTypeOptions = useMemo(
    () => mapOptions(filterMeta?.date_types, FALLBACK_DATE_TYPES),
    [filterMeta],
  );
  const monthOptions = useMemo(
    () =>
      mapOptions(filterMeta?.months, [{ value: '', label: 'All' }], true),
    [filterMeta],
  );
  const statusOptions = useMemo(
    () => mapOptions(filterMeta?.statuses, FALLBACK_STATUSES, true),
    [filterMeta],
  );
  const paymentStatusOptions = useMemo(
    () =>
      mapOptions(
        filterMeta?.payment_statuses,
        FALLBACK_PAYMENT_STATUSES,
        true,
      ),
    [filterMeta],
  );
  const dealTypeOptions = useMemo(
    () => mapOptions(filterMeta?.deal_types, [{ value: '', label: 'All' }], true),
    [filterMeta],
  );
  const employeeOptions = useMemo(
    () => mapEmployeeOptions(filterMeta),
    [filterMeta],
  );
  const poStatusOptions = useMemo(
    () => mapOptions(filterMeta?.po_statuses, FALLBACK_PO_STATUSES, true),
    [filterMeta],
  );
  const sortOptions = useMemo(
    () => mapOptions(filterMeta?.sort_options, FALLBACK_SORT_OPTIONS),
    [filterMeta],
  );
  const sortDirOptions = useMemo(() => {
    const input = filterMeta?.inputs?.find(
      item => item.key === 'sort_dir' || item.key === 'direction',
    );
    return mapOptions(input?.options, FALLBACK_SORT_DIR);
  }, [filterMeta]);

  const fetchDeals = useCallback(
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
        const response = await dealsApi.getDeals({
          page_no: page,
          item_per_page: 10,
          search: debouncedSearch || undefined,
          sort: appliedFilters.sort || 'created_at',
          sort_dir: appliedFilters.sortDir || 'desc',
          date_type:
            appliedFilters.fromDate ||
            appliedFilters.toDate ||
            appliedFilters.month
              ? appliedFilters.dateType || 'created'
              : undefined,
          month: appliedFilters.month || undefined,
          from: toApiDate(appliedFilters.fromDate) || undefined,
          to: toApiDate(appliedFilters.toDate) || undefined,
          status: appliedFilters.status || undefined,
          payment_status: appliedFilters.paymentStatus || undefined,
          deal_type: appliedFilters.dealType || undefined,
          assigned_to: appliedFilters.assignedTo || undefined,
          po_status: appliedFilters.poStatus || undefined,
        });
        if (requestId !== requestIdRef.current) return;

        if (response.success && response.data) {
          const mapped = (response.data.deals ?? []).map(mapDeal);
          setDeals(prev => {
            if (page <= 1) return mapped;
            const existingIds = new Set(prev.map(item => item.id));
            return [
              ...prev,
              ...mapped.filter(item => !existingIds.has(item.id)),
            ];
          });
          setPagination(response.data.pagination ?? null);
          if (response.data.filters) {
            setFilterMeta(response.data.filters);
          }
          pageRef.current = page;
          hasLoadedRef.current = true;
          setHasLoaded(true);
        } else {
          dispatch(
            showToast({
              message: response.message || 'Unable to fetch deals.',
              type: 'error',
            }),
          );
        }
      } catch {
        if (requestId === requestIdRef.current) {
          dispatch(
            showToast({
              message: 'Something went wrong while fetching deals.',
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
    [appliedFilters, debouncedSearch, dispatch],
  );

  useFocusEffect(
    useCallback(() => {
      fetchDeals(1, hasLoadedRef.current ? 'silent' : 'initial');
    }, [fetchDeals]),
  );

  const handleRefresh = () => fetchDeals(1, 'refresh');

  const handleLoadMore = () => {
    if (loadingMoreRef.current || refreshing) return;
    const lastPage = pagination?.last_page ?? 1;
    const nextPage = pageRef.current + 1;
    if (nextPage > lastPage) return;
    fetchDeals(nextPage, 'more');
  };

  const countLabel = (() => {
    const from = pagination?.from ?? (deals.length ? 1 : 0);
    const to = pagination?.to ?? deals.length;
    const total = pagination?.total ?? deals.length;
    if (!total) return 'Showing 0 deals';
    return `Showing ${from} - ${to} from ${total} deals`;
  })();

  const renderStatusBadge = (
    label: string,
    key: string,
    kind: 'order' | 'payment',
  ) => {
    if (!label || label === '-') return null;
    const tone = getDealBadgeTone(key);
    const toneBadge =
      tone === 'success'
        ? styles.successBadge
        : tone === 'warning'
          ? styles.warningBadge
          : tone === 'danger'
            ? styles.dangerBadge
            : styles.neutralBadge;
    const toneText =
      tone === 'success'
        ? styles.successText
        : tone === 'warning'
          ? styles.warningText
          : tone === 'danger'
            ? styles.dangerText
            : styles.neutralText;

    return (
      <View style={[styles.statusBadge, toneBadge]}>
        <Text style={[styles.statusText, toneText]} numberOfLines={1}>
          {kind === 'order' ? 'Order' : 'Payment'} · {label}
        </Text>
      </View>
    );
  };

  const renderDeal = ({ item }: { item: DealCard }) => {
    const orderBadge = renderStatusBadge(
      item.orderStatusLabel,
      item.orderStatusKey,
      'order',
    );
    const paymentBadge = renderStatusBadge(
      item.paymentStatusLabel,
      item.paymentStatusKey,
      'payment',
    );

    return (
      <Pressable
        style={({ pressed }) => [styles.card, { opacity: pressed ? 0.85 : 1 }]}
        onPress={() => navigate('OrderPreview', { dealId: item.id })}
      >
        <View style={styles.topRow}>
          <Text style={styles.quoteNo} numberOfLines={1}>
            {item.quotationNo}
          </Text>
          {item.orderNo ? (
            <Text style={styles.orderNo} numberOfLines={1}>
              Order {item.orderNo}
            </Text>
          ) : null}
          {orderBadge || paymentBadge ? (
            <View style={styles.statusRow}>
              {orderBadge}
              {paymentBadge}
            </View>
          ) : null}
        </View>

        <View style={styles.companyRow}>
          <View
            style={[
              styles.avatar,
              { backgroundColor: getColorFromName(item.companyName) },
            ]}
          >
            <Text style={styles.avatarText}>
              {getInitialFromName(item.companyName)}
            </Text>
          </View>
          <View style={styles.companyInfo}>
            <Text style={styles.companyName} numberOfLines={1}>
              {item.companyName}
            </Text>
            <Text style={styles.contactLine} numberOfLines={1}>
              {item.contactName} · Deal #{item.id}
            </Text>
          </View>
        </View>

        <Text style={styles.planName} numberOfLines={2}>
          {item.planName}
        </Text>
        <Text style={styles.planMeta} numberOfLines={2}>
          {item.planMeta}
        </Text>

        <View style={styles.bottomRow}>
          <View style={styles.assignedWrap}>
            <View style={styles.assignedAvatar}>
              <Text style={styles.assignedAvatarText}>
                {getInitialFromName(item.assignedTo)}
              </Text>
            </View>
            <View style={styles.assignedInfo}>
              <Text style={styles.assignedName} numberOfLines={1}>
                {item.assignedTo}
              </Text>
              <Text style={styles.assignedMeta} numberOfLines={1}>
                Added {item.createdOn}
              </Text>
            </View>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.viewBtn,
              { opacity: pressed ? 0.7 : 1 },
            ]}
            onPress={() => navigate('OrderPreview', { dealId: item.id })}
            hitSlop={6}
          >
            <Icon family="Feather" name="eye" size={16} color="#737B86" />
          </Pressable>
        </View>
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={deals}
        keyExtractor={item => item.id}
        renderItem={renderDeal}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        refreshing={refreshing}
        onRefresh={handleRefresh}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.4}
        ListHeaderComponent={
          <>
            <View style={styles.searchRow}>
              <View style={styles.searchContainer}>
                <Icon family="Feather" name="search" size={18} color="#737B86" />
                <TextInput
                  value={search}
                  onChangeText={setSearch}
                  placeholder="Search company, quote, email..."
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
                accessibilityLabel="Open deal filters"
              >
                <FilterIcon width={20} height={20} />
              </Pressable>
            </View>
            <Text style={styles.countText}>{countLabel}</Text>
          </>
        }
        ListFooterComponent={
          loadingMore ? (
            <ActivityIndicator
              size="small"
              color={COLORS.PRIMARY}
              style={styles.footerLoader}
            />
          ) : null
        }
        ListEmptyComponent={
          hasLoaded ? (
            <View style={styles.emptyContainer}>
              <Icon family="Feather" name="briefcase" size={42} color="#A5B1C2" />
              <Text style={styles.emptyTitle}>No Deals Found</Text>
              <Text style={styles.emptyText}>
                Try changing your search or filters.
              </Text>
            </View>
          ) : null
        }
      />

      {filterVisible && <FilterOptionsModal
        visible={filterVisible}
        onClose={() => setFilterVisible(false)}
        value={appliedFilters}
        dateTypeOptions={dateTypeOptions}
        monthOptions={monthOptions}
        statusOptions={statusOptions}
        statusLabel="Deal Status"
        paymentStatusOptions={paymentStatusOptions}
        dealTypeOptions={dealTypeOptions}
        employeeOptions={employeeOptions}
        poStatusOptions={poStatusOptions}
        sortOptions={sortOptions}
        sortDirOptions={sortDirOptions}
        sheetName="deals-filter-options"
        onApply={setAppliedFilters}
      />}
    </View>
  );
}
