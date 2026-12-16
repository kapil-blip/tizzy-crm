import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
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
import FilterIcon from '../../../../../assets/images/option-filter.svg';
import { goBack, navigate } from '../../../../../navigation/NavigationService';
import { employeesApi } from '../../../../../services/apiservices/employeesApi';
import type {
  CrmEmployee,
  EmployeesPagination,
  EmployeesSummary,
} from '../../../../../services/apiservices/employeesApi';
import { useAppDispatch, useAppSelector } from '../../../../../store/hooks';
import {
  hideLoader,
  showLoader,
  showToast,
} from '../../../../../store/slices/viewSlice';
import {
  getColorFromName,
  getInitialFromName,
  hasPermission,
  textOrFallback,
} from '../../../../../utils/Utils';
import styles from './EmployeesStyle';

type FetchMode = 'initial' | 'silent' | 'refresh' | 'more';

type EmployeeItem = {
  id: string;
  empId: string;
  name: string;
  role: string;
  email: string;
  phone: string;
  status: string;
  avatarUrl: string;
};

const SEARCH_DEBOUNCE_MS = 400;

const DEFAULT_FILTERS: FilterValues = {
  dateType: '',
  fromDate: '',
  toDate: '',
  status: '',
  role: '',
};

const STATUS_OPTIONS = [
  { value: '', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'on_leave', label: 'On Leave' },
  { value: 'inactive', label: 'Inactive' },
];

const ROLE_OPTIONS = [
  { value: '', label: 'All Roles' },
  { value: 'admin', label: 'Admin' },
  { value: 'executive', label: 'Executive' },
  { value: 'manager', label: 'Manager' },
  { value: 'product_designer', label: 'Product Designer' },
  { value: 'customer_support', label: 'Customer Support' },
  { value: 'user', label: 'User' },
];

const formatRole = (role?: string | null) => {
  if (!role?.trim()) return '-';
  return role
    .trim()
    .replace(/_/g, ' ')
    .replace(/\b\w/g, char => char.toUpperCase());
};

const mapEmployee = (employee: CrmEmployee): EmployeeItem => ({
  id: String(employee.id),
  empId: `EMP${String(employee.id).padStart(4, '0')}`,
  name: textOrFallback(employee.name),
  role: formatRole(employee.role),
  email: textOrFallback(employee.email),
  phone: textOrFallback(employee.mobile),
  status: textOrFallback(employee.status),
  avatarUrl:
    employee.avatar_url?.trim() || employee.profile_image_url?.trim() || '',
});

export default function EmployeesView() {
  const dispatch = useAppDispatch();
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filterVisible, setFilterVisible] = useState(false);
  const [appliedFilters, setAppliedFilters] =
    useState<FilterValues>(DEFAULT_FILTERS);
  const [employees, setEmployees] = useState<EmployeeItem[]>([]);
  const [pagination, setPagination] = useState<EmployeesPagination | null>(null);
  const [summary, setSummary] = useState<EmployeesSummary | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const requestIdRef = useRef(0);
  const hasLoadedRef = useRef(false);
  const loadingMoreRef = useRef(false);
  const permissions = useAppSelector(state => state.auth.permissions);
  const canAddEmployee = hasPermission(permissions, 'employees', 'add');


  useEffect(() => {
    const timer = setTimeout(
      () => setDebouncedSearch(search.trim()),
      SEARCH_DEBOUNCE_MS,
    );
    return () => clearTimeout(timer);
  }, [search]);

  const fetchEmployees = useCallback(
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
        const response = await employeesApi.getEmployees({
          page,
          search: debouncedSearch,
          status: appliedFilters.status || undefined,
          role: appliedFilters.role?.trim() || undefined,
        });
        if (requestId !== requestIdRef.current) return;

        if (response.success && response.data) {
          const mapped = (response.data.employees ?? []).map(mapEmployee);
          setEmployees(prev =>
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
          setSummary(response.data.cards ?? null);
          hasLoadedRef.current = true;
        } else {
          dispatch(
            showToast({
              message: response.message || 'Unable to fetch employees.',
              type: 'error',
            }),
          );
        }
      } catch {
        if (requestId === requestIdRef.current) {
          dispatch(
            showToast({
              message: 'Something went wrong while fetching employees.',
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
      fetchEmployees(1, hasLoadedRef.current ? 'silent' : 'initial');
    }, [fetchEmployees]),
  );

  const handleLoadMore = () => {
    if (!pagination || loadingMoreRef.current || refreshing) return;
    if (pagination.current_page >= pagination.last_page) return;
    fetchEmployees(pagination.current_page + 1, 'more');
  };

  const getStatusStyle = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return { badge: styles.statusActive, text: styles.statusActiveText };
      case 'on_leave':
      case 'on leave':
        return { badge: styles.statusOnLeave, text: styles.statusOnLeaveText };
      case 'inactive':
        return { badge: styles.statusInactive, text: styles.statusInactiveText };
      default:
        return { badge: styles.statusDefault, text: styles.statusDefaultText };
    }
  };

  const summaryCards = [
    { label: 'Total', value: summary?.total ?? 0 },
    { label: 'Active', value: summary?.active ?? 0 },
    { label: 'Leads', value: summary?.leads_assigned ?? 0 },
    { label: 'Tasks', value: summary?.pending_tasks ?? 0 },
  ];

  const renderEmployee = ({ item }: { item: EmployeeItem }) => {
    const statusStyle = getStatusStyle(item.status);
    const statusLabel =
      item.status === '-'
        ? '-'
        : item.status
            .replace(/_/g, ' ')
            .replace(/\b\w/g, char => char.toUpperCase());

    return (
      <Pressable
        style={({ pressed }) => [
          styles.employeeCard,
          { opacity: pressed ? 0.9 : 1 },
        ]}
        onPress={() => navigate('EmployeeDetail', { employeeId: item.id })}
      >
        <View style={styles.topRow}>
          <View
            style={[
              styles.avatar,
              { backgroundColor: getColorFromName(item.name) },
            ]}
          >
            {item.avatarUrl ? (
              <Image
                source={{ uri: item.avatarUrl }}
                style={styles.avatarImage}
              />
            ) : (
              <Text style={styles.avatarText}>
                {getInitialFromName(item.name)}
              </Text>
            )}
          </View>

          <View style={styles.infoWrap}>
            <Text style={styles.name} numberOfLines={1}>
              {item.name}
            </Text>
            <Text style={styles.designation} numberOfLines={1}>
              {item.empId}  {item.role}
            </Text>
          </View>

          <View style={[styles.statusBadge, statusStyle.badge]}>
            <Text style={[styles.statusText, statusStyle.text]}>
              {statusLabel}
            </Text>
          </View>
        </View>

        <View style={styles.contactBlock}>
          <View style={styles.contactRow}>
            <Icon family="Feather" name="mail" size={14} color="#8B929D" />
            <Text style={styles.contactText} numberOfLines={1}>
              {item.email}
            </Text>
          </View>
          <View style={styles.contactRow}>
            <Icon family="Feather" name="phone" size={14} color="#8B929D" />
            <Text style={styles.contactText} numberOfLines={1}>
              {item.phone}
            </Text>
          </View>
        </View>
      </Pressable>
    );
  };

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
      </View>

      <View style={styles.statsRow}>
        {summaryCards.map((card, index) => (
          <View
            key={card.label}
            style={[
              styles.statCard,
              index === summaryCards.length - 1 && styles.statCardLast,
            ]}
          >
            <Text style={styles.statLabel}>{card.label}</Text>
            <Text style={styles.statValue}>{card.value}</Text>
          </View>
        ))}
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
        title="Employees"
        leftIconType="back"
        onLeftPress={() => goBack()}
      />
      <View style={styles.bottomShadow} />

      <View style={styles.content}>
        <FlatList
          data={employees}
          keyExtractor={item => item.id}
          renderItem={renderEmployee}
          ListHeaderComponent={listHeader}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshing={refreshing}
          onRefresh={() => fetchEmployees(1, 'refresh')}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.4}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No employees found.</Text>
          }
          ListFooterComponent={
            loadingMore ? (
              <ActivityIndicator style={styles.footerLoader} color="#075DB3" />
            ) : null
          }
        />
      </View>

      {canAddEmployee && <Pressable
        style={({ pressed }) => [styles.fab, { opacity: pressed ? 0.85 : 1 }]}
        onPress={() => navigate('AddEmployee', {})}
      >
        <Icon family="Feather" name="plus" size={24} color="#FFFFFF" />
      </Pressable>}

      <FilterOptionsModal
        visible={filterVisible}
        onClose={() => setFilterVisible(false)}
        value={appliedFilters}
        statusOptions={STATUS_OPTIONS}
        roleOptions={ROLE_OPTIONS}
        showDateFilters={false}
        onApply={setAppliedFilters}
      />
    </SafeAreaView>
  );
}
