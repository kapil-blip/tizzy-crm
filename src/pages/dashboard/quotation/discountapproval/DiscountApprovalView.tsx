import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import Header from '../../../../components/Header';
import Icon from '../../../../components/Icon';
import FilterOptionsModal, {
  type FilterValues,
} from '../../../../components/FilterOptionsModal';
import FilterIcon from '../../../../assets/images/option-filter.svg';
import { COLORS } from '../../../../assets/themes/colors';
import { goBack } from '../../../../navigation/NavigationService';
import { quotationsApi } from '../../../../services';
import type {
  DiscountRequestItem,
  DiscountRequestStatus,
  DiscountRequestsPagination,
  DiscountRequestsStatusCounts,
} from '../../../../services/apiservices/quotationsApi';
import { useAppDispatch, useAppSelector } from '../../../../store/hooks';
import {
  hideLoader,
  showLoader,
  showToast,
} from '../../../../store/slices/viewSlice';
import {
  getColorFromName,
  getInitialFromName,
  hasModuleAccess,
  textOrFallback,
} from '../../../../utils/Utils';
import styles from './DiscountApprovalStyle';

type StatusTab = {
  key: DiscountRequestStatus;
  label: string;
};

const STATUS_TABS: StatusTab[] = [
  { key: 'pending', label: 'Pending' },
  { key: 'approved', label: 'Approved' },
  { key: 'rejected', label: 'Rejected' },
  { key: 'all', label: 'All' },
];

const STATUS_OPTIONS = STATUS_TABS.map(tab => ({
  value: tab.key,
  label: tab.label,
}));

const DEFAULT_FILTERS: FilterValues = {
  dateType: '',
  fromDate: '',
  toDate: '',
  status: 'pending',
};

const SEARCH_DEBOUNCE_MS = 400;
const ITEM_PER_PAGE = 10;

const toDiscountStatus = (value?: string | null): DiscountRequestStatus => {
  const match = STATUS_TABS.find(tab => tab.key === value);
  return match?.key ?? 'pending';
};

const EMPTY_COUNTS: DiscountRequestsStatusCounts = {
  pending: 0,
  approved: 0,
  rejected: 0,
  all: 0,
};

const formatPercent = (value?: number | string | null) => {
  if (value == null || value === '') return '-';
  const text = String(value);
  return text.includes('%') ? text : `${text}%`;
};

const formatRequestTime = (value?: string | null) => {
  if (!value) return '-';

  const normalized = value.includes('T') ? value : value.replace(' ', 'T');
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return value;

  const now = new Date();
  const sameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getFullYear() === yesterday.getFullYear() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getDate() === yesterday.getDate();

  const time = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  if (sameDay) return `Today, ${time}`;
  if (isYesterday) return `Yesterday, ${time}`;

  const day = String(date.getDate()).padStart(2, '0');
  const month = date.toLocaleString('en-US', { month: 'short' });
  return `${day} ${month}, ${time}`;
};

const getStatusStyle = (status?: string | null) => {
  const key = (status || '').toLowerCase();
  if (key === 'approved') {
    return {
      badge: [styles.statusBadge, styles.approvedBadge],
      text: [styles.statusText, styles.approvedText],
    };
  }
  if (key === 'rejected') {
    return {
      badge: [styles.statusBadge, styles.rejectedBadge],
      text: [styles.statusText, styles.rejectedText],
    };
  }
  return {
    badge: [styles.statusBadge, styles.pendingBadge],
    text: [styles.statusText, styles.pendingText],
  };
};

type FetchMode = 'initial' | 'silent' | 'refresh' | 'more';
type RespondAction = 'approve' | 'reject';

const DiscountApprovalView = () => {
  const dispatch = useAppDispatch();
  const permissions = useAppSelector(state => state.auth.permissions);
  const canViewDiscountApproval = hasModuleAccess(
    permissions,
    'discount_approval',
  );

  const [activeStatus, setActiveStatus] =
    useState<DiscountRequestStatus>('pending');
  const [searchText, setSearchText] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filterVisible, setFilterVisible] = useState(false);
  const [appliedFilters, setAppliedFilters] =
    useState<FilterValues>(DEFAULT_FILTERS);
  const [items, setItems] = useState<DiscountRequestItem[]>([]);
  const [statusCounts, setStatusCounts] =
    useState<DiscountRequestsStatusCounts>(EMPTY_COUNTS);
  const [pagination, setPagination] =
    useState<DiscountRequestsPagination | null>(null);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [tabLoading, setTabLoading] = useState(false);
  const [respondAction, setRespondAction] = useState<RespondAction | null>(
    null,
  );
  const [selectedRequest, setSelectedRequest] =
    useState<DiscountRequestItem | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [rejectionError, setRejectionError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const requestIdRef = useRef(0);
  const hasLoadedRef = useRef(false);
  const activeStatusRef = useRef(activeStatus);
  const debouncedSearchRef = useRef(debouncedSearch);

  useEffect(() => {
    activeStatusRef.current = activeStatus;
  }, [activeStatus]);

  useEffect(() => {
    debouncedSearchRef.current = debouncedSearch;
  }, [debouncedSearch]);

  useEffect(() => {
    if (!canViewDiscountApproval) {
      dispatch(
        showToast({
          message: 'You do not have permission to view discount approvals.',
          type: 'error',
        }),
      );
      goBack();
    }
  }, [canViewDiscountApproval, dispatch]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchText.trim());
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [searchText]);

  const fetchRequests = useCallback(
    async (mode: FetchMode = 'initial', pageNo = 1) => {
      if (!canViewDiscountApproval) return;

      const requestId = ++requestIdRef.current;
      const status = activeStatusRef.current;
      const search = debouncedSearchRef.current;

      if (mode === 'initial') {
        dispatch(showLoader({ transparent: true }));
        setTabLoading(true);
      } else if (mode === 'refresh') {
        setRefreshing(true);
      } else if (mode === 'more') {
        setLoadingMore(true);
      } else {
        setTabLoading(true);
      }

      try {
        const response = await quotationsApi.getDiscountRequests({
          status,
          search: search || undefined,
          page_no: pageNo,
          item_per_page: ITEM_PER_PAGE,
        });

        if (requestId !== requestIdRef.current) return;

        if (!response.success || !response.data) {
          if (mode !== 'more') {
            setItems([]);
            setPagination(null);
          }
          dispatch(
            showToast({
              message: response.message || 'Failed to load discount requests.',
              type: 'error',
            }),
          );
          return;
        }

        const nextItems = response.data.items ?? [];
        setItems(prev =>
          mode === 'more' ? [...prev, ...nextItems] : nextItems,
        );
        setPagination(response.data.pagination ?? null);
        setStatusCounts(response.data.status_counts ?? EMPTY_COUNTS);
        hasLoadedRef.current = true;
        setHasLoaded(true);
      } catch {
        if (requestId !== requestIdRef.current) return;
        if (mode !== 'more') {
          setItems([]);
          setPagination(null);
        }
        dispatch(
          showToast({
            message: 'Failed to load discount requests.',
            type: 'error',
          }),
        );
      } finally {
        if (requestId === requestIdRef.current) {
          if (mode === 'initial') {
            dispatch(hideLoader());
            setTabLoading(false);
          } else if (mode === 'refresh') {
            setRefreshing(false);
          } else if (mode === 'more') {
            setLoadingMore(false);
          } else {
            setTabLoading(false);
          }
        }
      }
    },
    [canViewDiscountApproval, dispatch],
  );

  useEffect(() => {
    if (!canViewDiscountApproval) return;
    fetchRequests(hasLoadedRef.current ? 'silent' : 'initial', 1);
  }, [activeStatus, debouncedSearch, canViewDiscountApproval, fetchRequests]);

  const handleRefresh = () => {
    fetchRequests('refresh', 1);
  };

  const handleStatusChange = (status: DiscountRequestStatus) => {
    setActiveStatus(status);
    setAppliedFilters(prev => ({ ...prev, status }));
  };

  const handleApplyFilters = (next: FilterValues) => {
    const status = toDiscountStatus(next.status);
    setAppliedFilters({ ...next, status });
    setActiveStatus(status);
  };

  const openRespondModal = (
    action: RespondAction,
    item: DiscountRequestItem,
  ) => {
    setSelectedRequest(item);
    setRespondAction(action);
    setRejectionReason('');
    setRejectionError('');
  };

  const closeRespondModal = () => {
    if (submitting) return;
    setRespondAction(null);
    setSelectedRequest(null);
    setRejectionReason('');
    setRejectionError('');
  };

  const handleRespond = async () => {
    if (!selectedRequest || !respondAction || submitting) return;

    if (respondAction === 'reject' && !rejectionReason.trim()) {
      setRejectionError('Rejection reason is required.');
      return;
    }

    setSubmitting(true);
    dispatch(showLoader({ transparent: true }));

    try {
      const response = await quotationsApi.respondDiscountRequest(
        selectedRequest.id,
        respondAction === 'approve'
          ? { action: 'approve' }
          : {
              action: 'reject',
              rejection_reason: rejectionReason.trim(),
            },
      );

      if (!response.success) {
        dispatch(
          showToast({
            message:
              response.message ||
              `Failed to ${respondAction} discount request.`,
            type: 'error',
          }),
        );
        return;
      }

      dispatch(
        showToast({
          message:
            response.message ||
            (respondAction === 'approve'
              ? 'Discount request approved.'
              : 'Discount request rejected.'),
          type: 'success',
        }),
      );

      setRespondAction(null);
      setSelectedRequest(null);
      setRejectionReason('');
      setRejectionError('');
      fetchRequests(hasLoadedRef.current ? 'silent' : 'initial', 1);
    } catch {
      dispatch(
        showToast({
          message: `Failed to ${respondAction} discount request.`,
          type: 'error',
        }),
      );
    } finally {
      setSubmitting(false);
      dispatch(hideLoader());
    }
  };

  const handleLoadMore = () => {
    if (
      loadingMore ||
      refreshing ||
      tabLoading ||
      !pagination ||
      pagination.current_page >= pagination.last_page
    ) {
      return;
    }
    fetchRequests('more', pagination.current_page + 1);
  };

  const renderItem = ({ item }: { item: DiscountRequestItem }) => {
    const company = textOrFallback(item.company_name);
    const statusLabel =
      item.discount_status_label ||
      (item.discount_status
        ? item.discount_status.charAt(0).toUpperCase() +
          item.discount_status.slice(1)
        : 'Pending');
    const statusStyle = getStatusStyle(item.discount_status);
    const showActions =
      (item.discount_status || '').toLowerCase() === 'pending' &&
      item.can_approve === true;
    const remark = item.remark?.trim();

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View
            style={[
              styles.avatar,
              { backgroundColor: getColorFromName(item.company_name || item.name) },
            ]}
          >
            <Text style={styles.avatarText}>
              {getInitialFromName(item.company_name || item.name)}
            </Text>
          </View>

          <View style={styles.headerInfo}>
            <Text style={styles.companyName} numberOfLines={1}>
              {company}
            </Text>
            <Text style={styles.emailText} numberOfLines={1}>
              {textOrFallback(item.email)}
            </Text>
          </View>

          <View style={statusStyle.badge}>
            <Text style={statusStyle.text}>{statusLabel}</Text>
          </View>
        </View>

        <View style={styles.discountBox}>
          <View style={styles.discountSide}>
            <Text style={styles.discountLabel}>Current</Text>
            <Text style={styles.discountValue}>
              {formatPercent(item.discount)}
            </Text>
          </View>

          <Icon
            family="Feather"
            name="arrow-right"
            size={18}
            color={COLORS.PRIMARY}
          />

          <View style={styles.discountSideRight}>
            <Text style={styles.discountLabel}>Requested</Text>
            <Text style={[styles.discountValue, styles.discountValueRequested]}>
              {formatPercent(item.requested_discount)}
            </Text>
          </View>
        </View>

        {remark ? (
          <Text style={styles.noteText}>
            <Text style={styles.noteTitle}>Note: </Text>
            {remark}
          </Text>
        ) : null}

        <View style={styles.metaRow}>
          <View style={styles.requestedByRow}>
            <Icon
              family="Ionicons"
              name="person-outline"
              size={14}
              color="#6E747D"
            />
            <Text style={styles.requestedByLabel}>
              Requested by:{' '}
              <Text style={styles.requestedByName}>
                {textOrFallback(item.requested_by?.name || item.employee)}
              </Text>
            </Text>
          </View>

          <Text style={styles.timestamp}>
            {formatRequestTime(item.created_at)}
          </Text>
        </View>

        {showActions ? (
          <View style={styles.actionRow}>
            <Pressable
              style={({ pressed }) => [
                styles.approveButton,
                { opacity: pressed ? 0.85 : 1 },
              ]}
              onPress={() => openRespondModal('approve', item)}
            >
              <Icon
                family="Feather"
                name="check"
                size={16}
                color={COLORS.WHITE}
              />
              <Text style={styles.approveButtonText}>Approve</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.rejectButton,
                { opacity: pressed ? 0.85 : 1 },
              ]}
              onPress={() => openRespondModal('reject', item)}
            >
              <Icon
                family="Feather"
                name="x"
                size={16}
                color={COLORS.ERROR}
              />
              <Text style={styles.rejectButtonText}>Reject</Text>
            </Pressable>
          </View>
        ) : null}
      </View>
    );
  };

  if (!canViewDiscountApproval) {
    return (
      <SafeAreaView style={styles.screen} edges={['top']}>
        <Header
          title="Discount Approval"
          leftIconType="back"
          onLeftPress={() => goBack()}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <Header
        title="Discount Approval"
        leftIconType="back"
        onLeftPress={() => goBack()}
      />
      <View style={styles.headerShadow} />

      <View style={styles.content}>
        <View style={styles.topSection}>
          <View style={styles.searchRow}>
            <View style={styles.searchContainer}>
              <Icon
                family="Feather"
                name="search"
                size={20}
                color="#777E87"
              />
              <TextInput
                value={searchText}
                onChangeText={setSearchText}
                placeholder="Quick Search..."
                placeholderTextColor="#9AA9BF"
                style={styles.searchInput}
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
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterTabs}
          >
            {STATUS_TABS.map(tab => {
              const active = activeStatus === tab.key;
              const count = statusCounts[tab.key] ?? 0;

              return (
                <Pressable
                  key={tab.key}
                  style={[
                    styles.filterTab,
                    active && styles.activeFilterTab,
                  ]}
                  onPress={() => handleStatusChange(tab.key)}
                >
                  <Text
                    style={[
                      styles.filterTabText,
                      active && styles.activeFilterTabText,
                    ]}
                  >
                    {`${tab.label} (${count})`}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {tabLoading && !hasLoaded ? (
          <View style={styles.centerLoader}>
            <ActivityIndicator size="small" color={COLORS.PRIMARY} />
          </View>
        ) : (
          <FlatList
            data={tabLoading ? [] : items}
            keyExtractor={item => String(item.id)}
            renderItem={renderItem}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.listContent}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                tintColor={COLORS.PRIMARY}
              />
            }
            onEndReached={handleLoadMore}
            onEndReachedThreshold={0.4}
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
              !tabLoading ? (
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyText}>
                    No discount requests found.
                  </Text>
                </View>
              ) : null
            }
          />
        )}
      </View>

      <FilterOptionsModal
        visible={filterVisible}
        onClose={() => setFilterVisible(false)}
        value={appliedFilters}
        statusOptions={STATUS_OPTIONS}
        showDateFilters={false}
        onApply={handleApplyFilters}
      />

      <Modal
        visible={!!respondAction && !!selectedRequest}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={closeRespondModal}
      >
        <Pressable style={styles.respondOverlay} onPress={closeRespondModal}>
          <Pressable
            style={styles.respondCard}
            onPress={() => undefined}
          >
            <View style={styles.respondHeader}>
              <Text style={styles.respondTitle}>
                {respondAction === 'reject'
                  ? 'Reject discount'
                  : 'Approve discount'}
              </Text>
              <Pressable
                style={styles.respondCloseButton}
                onPress={closeRespondModal}
                hitSlop={10}
                accessibilityLabel="Close"
              >
                <Icon family="Feather" name="x" size={16} color="#64748B" />
              </Pressable>
            </View>

            <Text style={styles.respondMessage}>
              {respondAction === 'reject'
                ? 'Reject this discount request?'
                : 'Approve this discount request?'}
            </Text>

            <View style={styles.respondMetaRow}>
              <Text style={styles.respondQuotationNo}>
                {textOrFallback(selectedRequest?.quotation_no)}
              </Text>
              <Text style={styles.respondCompany} numberOfLines={1}>
                {textOrFallback(selectedRequest?.company_name)}
              </Text>
            </View>

            {respondAction === 'reject' ? (
              <>
                <Text style={styles.respondFieldLabel}>
                  Reason for rejection{' '}
                  <Text style={styles.respondRequired}>*</Text>
                </Text>
                <TextInput
                  value={rejectionReason}
                  onChangeText={value => {
                    setRejectionReason(value);
                    if (rejectionError) setRejectionError('');
                  }}
                  placeholder="Enter rejection reason"
                  placeholderTextColor="#94A3B8"
                  multiline
                  style={styles.respondTextArea}
                />
                {rejectionError ? (
                  <Text style={styles.respondErrorText}>{rejectionError}</Text>
                ) : null}
              </>
            ) : null}

            <View style={styles.respondActions}>
              <Pressable
                style={({ pressed }) => [
                  styles.respondCancelButton,
                  { opacity: pressed || submitting ? 0.7 : 1 },
                ]}
                onPress={closeRespondModal}
                disabled={submitting}
              >
                <Text style={styles.respondCancelText}>Cancel</Text>
              </Pressable>

              <Pressable
                style={({ pressed }) => [
                  respondAction === 'reject'
                    ? styles.respondRejectButton
                    : styles.respondApproveButton,
                  { opacity: pressed || submitting ? 0.75 : 1 },
                ]}
                onPress={handleRespond}
                disabled={submitting}
              >
                <Text style={styles.respondActionText}>
                  {respondAction === 'reject' ? 'Reject' : 'Approve'}
                </Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
};

export default DiscountApprovalView;
