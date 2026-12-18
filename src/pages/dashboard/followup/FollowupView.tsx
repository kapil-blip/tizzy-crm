import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Linking,
  Pressable,
  RefreshControl,
  StatusBar,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import Icon from '../../../components/Icon';
import styles from './FollowupStyle';
import { COLORS } from '../../../assets/themes/colors';
import Header from '../../../components/Header';
import FilterIcon from '../../../assets/images/option-filter.svg';
import { toApiDate } from '../../../components/DatePicker';
import FilterOptionsModal, {
  type FilterOption,
  type FilterValues,
} from '../../../components/FilterOptionsModal';
import followupApi, {
  type FollowUpFilterOption,
  type FollowUpFilters,
} from '../../../services/apiservices/followupApi';
import { navigate } from '../../../navigation/NavigationService';
import { getLeadStatusColor } from '../../../utils/Utils';

type FilterType = 'All' | 'Overdue' | 'Today' | 'Upcoming';

type FollowUpItem = {
  id: string;
  name: string;
  company: string;
  email: string;
  date: Date;
  time: string;
  note: string;
  type: 'Call';
  status: string;
  action: 'Call Now';
  phone?: string;
  assign_to: string;
};

const DEFAULT_FOLLOWUP_FILTERS: FilterValues = {
  dateType: '',
  fromDate: '',
  toDate: '',
  status: '',
  assignedTo: '',
};

const FALLBACK_STATUS_OPTIONS: FilterOption[] = [
  { value: '', label: 'All' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'lost', label: 'Lost' },
  { value: 'negotiation', label: 'Negotiation' },
  { value: 'new', label: 'New' },
  { value: 'qualified', label: 'Qualified' },
  { value: 'quote_send', label: 'Quote Send' },
  { value: 'won', label: 'Won' },
];

const mapFilterOption = (item: FollowUpFilterOption): FilterOption | null => {
  const value =
    item.value != null && String(item.value).trim() !== ''
      ? String(item.value).trim()
      : item.name?.trim() ||
        item.employee_name?.trim() ||
        (item.id != null ? String(item.id) : '');
  const label =
    item.label?.trim() ||
    item.name?.trim() ||
    item.employee_name?.trim() ||
    value;
  if (!value && !label) return null;
  return {
    value: value === '' && label === 'All' ? '' : value || label,
    label: label || value || 'All',
  };
};

const mapFilterOptions = (
  items?: FollowUpFilterOption[] | null,
  fallback: FilterOption[] = [],
  ensureAll = false,
): FilterOption[] => {
  const mapped = (items ?? [])
    .map(mapFilterOption)
    .filter((item): item is FilterOption => !!item);

  if (!mapped.length) return fallback;

  if (ensureAll && !mapped.some(item => item.value === '')) {
    return [{ value: '', label: 'All' }, ...mapped];
  }

  return mapped;
};

const mapEmployeeOptions = (
  filters?: FollowUpFilters | null,
  employees?: FollowUpFilterOption[] | null,
): FilterOption[] => {
  const fromFilters = mapFilterOptions(filters?.employees, [], true);
  if (fromFilters.length) return fromFilters;

  const fromRoot = mapFilterOptions(employees, [], true);
  if (fromRoot.length) return fromRoot;

  const input = filters?.inputs?.find(
    item =>
      item.key === 'assigned_to' ||
      item.key === 'employee' ||
      item.key === 'employee_name',
  );
  return mapFilterOptions(input?.options, [{ value: '', label: 'All' }], true);
};

const mapStatusOptions = (filters?: FollowUpFilters | null): FilterOption[] => {
  const fromStatuses = mapFilterOptions(
    filters?.statuses,
    FALLBACK_STATUS_OPTIONS,
    true,
  );
  if (fromStatuses.length) return fromStatuses;

  const input = filters?.inputs?.find(
    item => item.key === 'status' || item.key === 'lead_status',
  );
  return mapFilterOptions(input?.options, FALLBACK_STATUS_OPTIONS, true);
};

// const FOLLOW_UP_DATA: FollowUpItem[] = [
//   {
//     id: '1',
//     name: 'Priya Sharma',
//     company: 'Design Studio In.',
//     email: 'priya@designstudio.in',
//     date: '06-05-2026',
//     time: '11:30 AM',
//     note:
//       'Call to discuss enterprise pricing and finalize quotation #1042',
//     type: 'Call',
//     status: 'Overdue',
//     action: 'Call Now',
//     phone: '9876543210',
//   },
//   {
//     id: '2',
//     name: 'Sashi Kamal',
//     company: 'Tech Solutions Ltd.',
//     email: 'amit.k@techsolutions.com',
//     date: '05-05-2026',
//     time: '11:30 AM',
//     note:
//       'Product demo meeting via Google Meet to showcase the new CRM features.',
//     type: 'Call',
//     status: 'Today',
//     action: 'Call Now',
//     phone: '9876543210',
//   },
//   {
//     id: '3',
//     name: 'Sashi Kamal',
//     company: 'Tech Solutions Ltd.',
//     email: 'amit.k@techsolutions.com',
//     date: '07-05-2026',
//     time: '11:30 AM',
//     note:
//       'Call to discuss enterprise pricing and finalize quotation #1042',
//     type: 'Call',
//     status: 'Today',
//     action: 'Call Now',
//     phone: '9876543210',
//   },
//   {
//     id: '4',
//     name: 'Amit Kumar',
//     company: 'Tech Solutions Ltd.',
//     email: 'amit.k@techsolutions.com',
//     date: '08-05-2026',
//     time: '11:30 AM',
//     note:
//       'Call to discuss enterprise pricing and finalize quotation #1042',
//     type: 'Call',
//     status: 'Pending',
//     action: 'Call Now',
//     phone: '9876543210',
//   },
//   {
//     id: '5',
//     name: 'Rahul Vish',
//     company: 'Tech Solutions Ltd.',
//     email: 'amit.k@techsolutions.com',
//     date: '08-05-2026',
//     time: '11:30 AM',
//     note:
//       'Call to discuss enterprise pricing and finalize quotation #1042',
//     type: 'Call',
//     status: 'Pending',
//     action: 'Call Now',
//     phone: '9876543210',
//   },
//   {
//     id: '6',
//     name: 'Amit Kumar',
//     company: 'Tech Solutions Ltd.',
//     email: 'amit.k@techsolutions.com',
//     date: '08-05-2026',
//     time: '11:30 AM',
//     note:
//       'Call to discuss enterprise pricing and finalize quotation #1042',
//     type: 'Call',
//     status: 'Pending',
//     action: 'Call Now',
//     phone: '9876543210',
//   },
//   {
//     id: '7',
//     name: 'Amit Kumar',
//     company: 'Tech Solutions Ltd.',
//     email: 'amit.k@techsolutions.com',
//     date: '10-05-2026',
//     time: '11:30 AM',
//     note: 'Subscription renewal is due. Send renewal reminder to customer.',
//     type: 'Call',
//     status: 'Pending',
//     action: 'Call Now',
//     phone: '9876543210',
//   },
// ];

const FILTERS: FilterType[] = ['All', 'Overdue', 'Today', 'Upcoming'];

export default function FollowUpView() {
  const [activeFilter, setActiveFilter] = useState<FilterType>('All');
  const [searchText, setSearchText] = useState('');
  const [filterVisible, setFilterVisible] = useState(false);
  const [appliedFilters, setAppliedFilters] = useState<FilterValues>(
    DEFAULT_FOLLOWUP_FILTERS,
  );
  const [filterMeta, setFilterMeta] = useState<FollowUpFilters | null>(null);
  const [employeeList, setEmployeeList] = useState<FollowUpFilterOption[]>([]);

  const [followUps, setFollowUps] = useState<FollowUpItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [loadingMore, setLoadingMore] = useState(false);


  const [hasMore, setHasMore] = useState(true);

  const currentPageRef = useRef(1);
  const requestedPageRef = useRef(1);
  const loadingMoreRef = useRef(false);
  const hasMoreRef = useRef(true);
  const requestIdRef = useRef(0);

  const statusOptions = useMemo(
    () => mapStatusOptions(filterMeta),
    [filterMeta],
  );
  const employeeOptions = useMemo(
    () => mapEmployeeOptions(filterMeta, employeeList),
    [employeeList, filterMeta],
  );

  const mapFollowUp = (item: any): FollowUpItem => {
    const dateValue = parseFollowUpDate(item.follow_up_date);
  
    return {
      id: String(item.id),
      name: item.name || '-',
      company: item.company_name || '-',
      email: item.email || '-',
      phone: item.mobile || '',
      date: dateValue || new Date(0),
      time: dateValue
        ? dateValue.toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
          })
        : '-',
      note: item.follow_up_note || '-',
      type: 'Call',
      status: item.lead_status || 'Pending',
      action: 'Call Now',
      assign_to: item.assigned_to || '-',
    };
  };

  // useEffect(() => {
  //   fetchFollowUps(1);
  // }, [activeFilter, searchText]);

  const handleLoadMore = () => {
    if (
      !loading &&
      !refreshing &&
      !loadingMoreRef.current
    ) {
      fetchFollowUps(currentPageRef.current + 1);
    }
  };

  const handleRefresh = () => {
    fetchFollowUps(1, true);
  };

  const fetchFollowUps = async (
    page = 1,
    isRefresh = false,
  ) => {
    if (page > 1) {
      if (
        loadingMoreRef.current ||
        !hasMoreRef.current ||
        page <= requestedPageRef.current
      ) {
        return;
      }

      loadingMoreRef.current = true;
      setLoadingMore(true);
      requestedPageRef.current = page;
    } else {
      requestIdRef.current += 1;

      currentPageRef.current = 1;
      requestedPageRef.current = 1;

      hasMoreRef.current = true;
      setHasMore(true);

      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
    }

    const requestId = requestIdRef.current;

    try {
      const response = await followupApi.getFollowups({
        filter: activeFilter.toLowerCase(),
        page,
        page_no: page,
        item_per_page: 10,
        items_per_page: 10,
        per_page: 10,
        search: searchText.trim() || undefined,
        status: appliedFilters.status || undefined,
        from: toApiDate(appliedFilters.fromDate) || undefined,
        to: toApiDate(appliedFilters.toDate) || undefined,
        assigned_to: appliedFilters.assignedTo || undefined,
      });

      // Ignore outdated requests
      if (requestId !== requestIdRef.current) {
        return;
      }

      const responseData = response?.data;

      if (responseData?.filters) {
        setFilterMeta(responseData.filters);
      }
      if (responseData?.employees?.length) {
        setEmployeeList(responseData.employees);
      }

      const records = responseData?.followups || [];
      if (page > 1 && records.length === 0) {
        hasMoreRef.current = false;
        setHasMore(false);
        return;
      }
      
      // const pagination = responseData?.pagination;

      const mappedRecords = records.map(mapFollowUp);

      if (page === 1) {
        setFollowUps(mappedRecords);
      } else {
        setFollowUps(prev => {
          const existingIds = new Set(prev.map(item => item.id));

          const newRecords = mappedRecords.filter(
            item => !existingIds.has(item.id),
          );

          return [...prev, ...newRecords];
        });
      }

      currentPageRef.current = page;
      hasMoreRef.current = true;
      setHasMore(true);

      // const currentPage = Number(pagination?.current_page ?? page);
// const lastPage = Number(pagination?.last_page ?? 1);

// currentPageRef.current = currentPage;

// const moreAvailable = pagination && currentPage < lastPage;

// hasMoreRef.current = moreAvailable;
// console.log('moreAvailable', moreAvailable);
// console.log('currentPage', currentPage);
// console.log('lastPage', lastPage);

// setHasMore(moreAvailable);
    } catch (error: any) {
      if (requestId === requestIdRef.current) {
        console.log(
          'Fetch follow-ups error:',
          error?.response?.data || error,
        );

        Alert.alert(
          'Error',
          error?.response?.data?.message ||
          'Unable to fetch follow-ups.',
        );

        // Allow retrying a failed page
        if (page > 1) {
          requestedPageRef.current = currentPageRef.current;
        }
      }
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
        setRefreshing(false);
      }

      if (page > 1) {
        loadingMoreRef.current = false;
        setLoadingMore(false);
      }
    }
  };

  useEffect(() => {
    fetchFollowUps(1);
  }, [activeFilter, searchText, appliedFilters]);

  const handleCallNow = async (phoneNumber?: string) => {
    if (!phoneNumber) {
      Alert.alert('Error', 'Phone number is not available.');
      return;
    }

    const phoneUrl = `tel:${phoneNumber}`;

    try {
      await Linking.openURL(phoneUrl);
    } catch (error) {
      console.log('Call error:', error);

      Alert.alert(
        'Error',
        'Unable to open phone dialer. Please test this on a physical device.',
      );
    }
  };

  const parseFollowUpDate = (value?: string | null): Date | null => {
    if (!value) return null;
  
    const match = value.match(
      /^(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})\s+(\d{1,2}):(\d{2})\s+(AM|PM)$/i,
    );
  
    if (!match) return null;
  
    const [, day, month, year, hour, minute, period] = match;
  
    const months: Record<string, number> = {
      Jan: 0, Feb: 1, Mar: 2, Apr: 3,
      May: 4, Jun: 5, Jul: 6, Aug: 7,
      Sep: 8, Oct: 9, Nov: 10, Dec: 11,
    };
  
    const monthIndex = months[month.charAt(0).toUpperCase() + month.slice(1).toLowerCase()];
  
    if (monthIndex === undefined) return null;
  
    let hours = Number(hour);
  
    if (period.toUpperCase() === 'PM' && hours !== 12) {
      hours += 12;
    } else if (period.toUpperCase() === 'AM' && hours === 12) {
      hours = 0;
    }
  
    return new Date(
      Number(year),
      monthIndex,
      Number(day),
      hours,
      Number(minute),
    );
  };

  const renderItem = ({ item }: { item: FollowUpItem }) => {
    return (
      <Pressable style={styles.followUpCard} onPress={() => navigate('FollowupDetail', { id: item.id })}>
        {/* Name + Status */}
        <View style={styles.nameRow}>
          <View style={styles.nameContainer}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.company}>{item.company}</Text>
          </View>

          <View
            style={[
              styles.statusBadge,
              { backgroundColor: getLeadStatusColor(item.status) },
            ]}
          >
            <Text style={styles.statusBadgeText}>{item.status}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Email */}
        <View style={styles.detailRow}>
          <Icon
            family="Feather"
            name="mail"
            size={15}
            color="#6E747D"
          />

          <Text style={styles.detailText}>
            {item.email}
          </Text>
        </View>

        {/* Date */}
        <View style={styles.detailRow}>
          <Icon
            family="Feather"
            name="calendar"
            size={15}
            color="#6E747D"
          />

          <Text style={styles.detailText}>
            <Text style={styles.dateText}>
            {item.date ? item.date.toLocaleDateString('en-GB') : '-'}
            </Text>
            {'  •  '}
            {item.time}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Icon
            family="Ionicons"
            name="person-outline"
            size={15}
            color="#6E747D"
          />

          <Text style={styles.detailText}>
            <Text style={styles.dateText}>
              Assign:
            </Text>
            {' ' + item.assign_to}
          </Text>
        </View>

        {/* Note */}
        <View style={styles.noteBox}>
          <Text style={styles.noteText}>
            <Text style={styles.noteTitle}>
              Follow Up Note:
            </Text>{' '}
            {item.note}
          </Text>
        </View>

        {/* Reminder */}
        {/* {item.reminder && (
          <View style={styles.reminderBox}>
            <Icon
              family="Feather"
              name="clock"
              size={13}
              color={COLORS.PRIMARY}
            />

            <Text style={styles.reminderText}>
              {item.reminder}
            </Text>
          </View>
        )} */}

        {/* Actions */}
        {/* Actions */}
        <View style={styles.actionRow}>
          {item.type === 'Call' ? (
            <Pressable
              style={({ pressed }) => [
                styles.primaryButton,
                {
                  opacity: pressed ? 0.8 : 1,
                  flex: 1,
                },
              ]}
              onPress={() => {
                // TODO: Send renewal reminder
                Alert.alert(
                  'Reminder',
                  `Renewal reminder sent to ${item.name}`,
                );
              }}
            >
              <Icon
                family="Feather"
                name="bell"
                size={16}
                color={COLORS.WHITE}
              />

              <Text style={styles.primaryButtonText}>
                Reminder
              </Text>
            </Pressable>
          ) : (
            <>
              <Pressable
                style={({ pressed }) => [
                  styles.secondaryButton,
                  {
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
                onPress={() => {
                  // TODO: Reschedule follow-up
                }}
              >
                <Icon
                  family="Feather"
                  name="calendar"
                  size={16}
                  color="#1E1E1E"
                />

                <Text style={styles.secondaryButtonText}>
                  Reschedule
                </Text>
              </Pressable>

              <Pressable
                style={({ pressed }) => [
                  styles.primaryButton,
                  {
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
                onPress={() => {
                  if (item.action === 'Call Now') {
                    // TODO: Join meeting
                  } else {
                    handleCallNow(item.phone);
                  }
                }}
              >
                <Icon
                  family="Feather"
                  name={
                    item.action === 'Call Now'
                      ? 'external-link'
                      : 'phone'
                  }
                  size={16}
                  color={COLORS.WHITE}
                />

                <Text style={styles.primaryButtonText}>
                  {item.action}
                </Text>
              </Pressable>
            </>
          )}
        </View>
      </Pressable>
    );
  };

  return (
    <SafeAreaView
      style={styles.screen}
      edges={['top']}
    >
      <StatusBar
        backgroundColor="#FFFFFF"
        barStyle="dark-content"
        translucent={false}
      />
      {/* Header */}
      <Header title="Follow up" showNotificationAndChat />

      <View style={styles.headerShadow} />
      <View style={styles.content}>
        {/* Search + Filter */}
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
              style={styles.filterButton}
              onPress={() => setFilterVisible(true)}
              accessibilityRole="button"
              accessibilityLabel="Open follow-up filters"
            >
              <FilterIcon width={20} height={20} />
            </Pressable>
          </View>

          {/* Tabs */}
          <View style={styles.filterTabs}>
            {FILTERS.map(filter => {
              const active = activeFilter === filter;

              return (
                <Pressable
                  key={filter}
                  style={[
                    styles.filterTab,
                    active && styles.activeFilterTab,
                  ]}
                  onPress={() => setActiveFilter(filter)}
                >
                  <Text
                    style={[
                      styles.filterTabText,
                      active && styles.activeFilterTabText,
                    ]}
                  >
                    {filter}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Follow Up List */}
        <FlatList
          data={followUps}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.3}

          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
            />
          }

          ListFooterComponent={
            loadingMore ? (
              <View style={{ paddingVertical: 20 }}>
                <ActivityIndicator
                  size="small"
                  color={COLORS.PRIMARY}
                />
              </View>
            ) : null
          }

          ListEmptyComponent={
            loading ? (
              <View style={styles.emptyContainer}>
                <ActivityIndicator
                  size="large"
                  color={COLORS.PRIMARY}
                />
              </View>
            ) : (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>
                  No follow-ups found
                </Text>
              </View>
            )
          }
        />
      </View>

      {filterVisible && <FilterOptionsModal
        snapPoints={['60%']}
        visible={filterVisible}
        onClose={() => setFilterVisible(false)}
        value={appliedFilters}
        showDateType={false}
        dateRangeLabel="Follow Up Date"
        statusOptions={statusOptions}
        statusLabel="Status"
        employeeOptions={employeeOptions}
        employeeLabel="Employee"
        sheetName="followups-filter-options"
        onApply={setAppliedFilters}
      />}
    </SafeAreaView>
  );
}