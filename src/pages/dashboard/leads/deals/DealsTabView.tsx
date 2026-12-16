import React, { useCallback, useEffect, useRef, useState } from 'react';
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
import { navigate } from '../../../../navigation/NavigationService';
import { dealsApi } from '../../../../services';
import type { CrmDeal, DealsPagination } from '../../../../services';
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
};

type FetchMode = 'initial' | 'silent' | 'refresh' | 'more';

const SEARCH_DEBOUNCE_MS = 400;

const formatAmount = (value?: number | null) => {
  if (value == null || Number.isNaN(Number(value))) return '-';
  return `₹ ${Number(value).toLocaleString('en-IN', {
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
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
  };
};

export default function DealsTabView() {
  const dispatch = useAppDispatch();
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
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
          sort: 'created_at',
          sort_dir: 'desc',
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
    [debouncedSearch, dispatch],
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

  const renderDeal = ({ item }: { item: DealCard }) => {
    const badgeStyle =
      item.statusKey === 'active'
        ? styles.activeBadge
        : item.statusKey === 'pending'
          ? styles.pendingBadge
          : null;
    const badgeTextStyle =
      item.statusKey === 'active'
        ? styles.activeText
        : item.statusKey === 'pending'
          ? styles.pendingText
          : null;
    const badgeLabel = item.orderNo || item.statusLabel;

    return (
      <Pressable
        style={({ pressed }) => [styles.card, { opacity: pressed ? 0.85 : 1 }]}
        onPress={() => navigate('OrderPreview', { dealId: item.id })}
      >
        <View style={styles.topRow}>
          <Text style={styles.quoteNo} numberOfLines={1}>
            {item.quotationNo}
          </Text>
          {badgeLabel && badgeLabel !== '-' ? (
            <View style={[styles.statusBadge, badgeStyle]}>
              <Text style={[styles.statusText, badgeTextStyle]}>
                {badgeLabel}
              </Text>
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
              <Text style={styles.emptyText}>Try changing your search.</Text>
            </View>
          ) : null
        }
      />
    </View>
  );
}
