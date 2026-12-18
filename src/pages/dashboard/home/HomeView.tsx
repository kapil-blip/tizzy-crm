import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  View,
  type DimensionValue,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';

import Icon from '../../../components/Icon';
import { navigate } from '../../../navigation/NavigationService';
import type { DashboardTabParamList } from '../DashboardView';
import { dashboardApi, employeesApi } from '../../../services';
import type { MonthlyTargetData } from '../../../services';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import styles from './HomeStyle';
import BellIcon from '../../../assets/images/bellicon.svg';
import CallUpdatesIcon from '../../../assets/images/call-updates.svg';
import LeadUpdatesIcon from '../../../assets/images/lead-updates.svg';
import QuotationUpdatesIcon from '../../../assets/images/quotation-updates.svg';
import DealUpdatesIcon from '../../../assets/images/deal-updates.svg';
import DiscountApprovalIcon from '../../../assets/images/homepageicons/discount-approval-icon.svg';
import PendingQuotationIcon from '../../../assets/images/homepageicons/pending-quotation-icon.svg';
import LeadOverviewIcon from '../../../assets/images/homepageicons/lead-overview-icon.svg';
import LeadAssignmentRequestIcon from '../../../assets/images/homepageicons/lead-assignment-request-icon.svg';
import UserPlusIcon from '../../../assets/images/homepageicons/UserPlus.svg';
import FileTextIcon from '../../../assets/images/homepageicons/FileTextIcon.svg';
import UploadSimpleIcon from '../../../assets/images/homepageicons/UploadSimple.svg';
import PhoneIcon from '../../../assets/images/homepageicons/Phone.svg';
import { showToast } from '../../../store/slices/viewSlice';
import { DashboardData } from '../../../services/apiservices/dashboardApi';
import { COLORS } from '../../../assets/themes/colors';
import notificationsApi, {
  getNotificationBadgeCount,
} from '../../../services/apiservices/notificationApi';
import { setUnreadCount } from '../../../store/slices/notificationSlice';
import {
  syncChatsUnread,
  incrementChatUnreadCount,
  mergeChatsUnreadState,
} from '../../../store/slices/chatSlice';
import {
  chatApi,
  type ChatListItem,
  type ChatRealtimeMe,
} from '../../../services/apiservices/chatApi';
import {
  chatChannelName,
  initChatPusher,
  isChatDeleteEvent,
  subscribeChatChannels,
  unsubscribeChatChannels,
} from '../../../services/chat/pusherClient';
import { useSelector } from 'react-redux';
import { RootState } from '../../../store/store';
import {
  canViewMonthlyTarget,
  hasModuleAccess,
  hasPermission,
} from '../../../utils/Utils';

const normalizeSenderType = (value?: string | null) =>
  (value || '').trim().toLowerCase();

const isOutgoingHomeMessage = (
  message: {
    mine?: boolean;
    sender_type?: string | null;
    sender_id?: number | null;
  },
  me?: ChatRealtimeMe | null,
) => {
  if (message.mine === true) return true;
  if (
    me &&
    message.sender_type != null &&
    message.sender_id != null &&
    normalizeSenderType(message.sender_type) ===
      normalizeSenderType(me.type) &&
    Number(message.sender_id) === Number(me.id)
  ) {
    return true;
  }
  return false;
};

const formatCurrencyLabel = (
  value?: string | number | null,
  options?: { decimals?: boolean },
) => {
  const withDecimals = options?.decimals === true;
  const formatNumber = (numeric: number) =>
    `₹ ${numeric.toLocaleString('en-IN', {
      minimumFractionDigits: withDecimals ? 2 : 0,
      maximumFractionDigits: withDecimals ? 2 : 0,
    })}`;

  if (value == null || value === '') return withDecimals ? '₹ 0.00' : '₹ 0';
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return withDecimals ? '₹ 0.00' : '₹ 0';
    if (trimmed.includes('₹')) return trimmed.replace(/^₹\s*/, '₹ ');
    const numeric = Number(trimmed.replace(/,/g, ''));
    if (!Number.isFinite(numeric)) return trimmed;
    return formatNumber(numeric);
  }
  if (!Number.isFinite(value)) return withDecimals ? '₹ 0.00' : '₹ 0';
  return formatNumber(Number(value));
};

const getRecentActivityIcon = (message: string) => {
  const value = message.toLowerCase();
  if (
    value.includes('call') ||
    value.includes('follow-up') ||
    value.includes('followup') ||
    value.includes('phone')
  ) {
    return CallUpdatesIcon;
  }
  if (value.includes('quotation') || value.includes('quote')) {
    return QuotationUpdatesIcon;
  }
  if (
    value.includes('deal') ||
    value.includes('won') ||
    value.includes('converted') ||
    value.includes('closed')
  ) {
    return DealUpdatesIcon;
  }
  return LeadUpdatesIcon;
};

const getPendingApprovalIcon = (key?: string, label?: string) => {
  const value = `${key || ''} ${label || ''}`.toLowerCase();

  if (value.includes('discount')) {
    return DiscountApprovalIcon;
  }
  if (value.includes('quotation') || value.includes('quote')) {
    return PendingQuotationIcon;
  }
  if (
    value.includes('new_lead') ||
    value.includes('new lead') ||
    (value.includes('lead') && value.includes('assignment') && value.includes('new'))
  ) {
    return LeadOverviewIcon;
  }
  if (
    value.includes('lead_assignment') ||
    value.includes('assignment request') ||
    value.includes('lead assignment')
  ) {
    return LeadAssignmentRequestIcon;
  }

  return DiscountApprovalIcon;
};

const handlePendingApprovalPress = (key?: string, label?: string) => {
  const value = `${key || ''} ${label || ''}`.toLowerCase();

  if (value.includes('discount')) {
    navigate('DiscountApproval', {});
    return;
  }
  if (value.includes('quotation') || value.includes('quote')) {
    navigate('Quotation', {});
    return;
  }
  if (value.includes('lead')) {
    navigate('Leads', {});
  }
};

type SummaryItem = {
  id: string;
  title: string;
  value: string;
  icon: string;
  iconFamily: 'Ionicons' | 'Feather';
  iconColor: string;
  iconBg: string;
};

type TaskItem = {
  id: string;
  title: string;
  value: string;
  icon: string;
  iconColor: string;
  iconBg: string;
};

type TeamMember = {
  id: number;
  name: string;
  designation: string;
  leads: string;
  calls: string;
  deals: string;
  conversion: string;
  initial: string;
  color: string;
  top?: boolean;
};

type Activity = {
  id: number;
  title: string;
  time: string;
  icon: string;
  iconColor: string;
  iconBg: string;
};

type AttendanceData = {
  can_check_in: boolean;
  can_check_out: boolean;
  check_in_at: string | null;
  check_in_time: string | null;
  check_out_at: string | null;
  check_out_time: string | null;
  date: string;
  message: string | null;
  missed_previous_check_out: boolean;
  missed_previous_check_out_date: string | null;
  next_shift_start_at: string | null;
  shift_end_at: string | null;
  shift_start_at: string | null;
  status: string;
};

const SUMMARY_ITEMS: SummaryItem[] = [
  {
    id: 'followups',
    title: 'Follow-ups',
    value: '22',
    icon: 'call-outline',
    iconFamily: 'Ionicons',
    iconColor: '#0565C9',
    iconBg: '#EAF4FF',
  },
  {
    id: 'overdue',
    title: 'Overdue Tasks',
    value: '5',
    icon: 'alert-circle-outline',
    iconFamily: 'Ionicons',
    iconColor: '#FF5B7F',
    iconBg: '#FFF0F4',
  },
  {
    id: 'meetings',
    title: 'Meetings Scheduled',
    value: '2',
    icon: 'calendar-outline',
    iconFamily: 'Ionicons',
    iconColor: '#00BFA6',
    iconBg: '#E6FBF7',
  },
  {
    id: 'quotations',
    title: 'Pending Quotations',
    value: '22',
    icon: 'time-outline',
    iconFamily: 'Ionicons',
    iconColor: '#FFB42B',
    iconBg: '#FFF7E8',
  },
];

const TASK_ITEMS: TaskItem[] = [
  {
    id: 'calls',
    title: 'Pending Calls',
    value: '22',
    icon: 'call-outline',
    iconColor: '#0565C9',
    iconBg: '#EAF4FF',
  },
  {
    id: 'followups',
    title: 'Upcoming Follow-ups',
    value: '5',
    icon: 'time-outline',
    iconColor: '#FFB42B',
    iconBg: '#FFF7E8',
  },
  {
    id: 'meetings',
    title: 'Meetings Scheduled',
    value: '2',
    icon: 'calendar-outline',
    iconColor: '#00BFA6',
    iconBg: '#E6FBF7',
  },
  {
    id: 'leads',
    title: 'New Lead Assignments',
    value: '12',
    icon: 'person-add-outline',
    iconColor: '#8B78FF',
    iconBg: '#F0EDFF',
  },
];

const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 1,
    name: 'Priya Sharma',
    designation: 'Senior Sales Executive',
    leads: '142',
    calls: '92',
    deals: '18',
    conversion: '32%',
    initial: 'P',
    color: '#D00000',
    top: true,
  },
  {
    id: 2,
    name: 'Rahul Verma',
    designation: 'Sales Executive',
    leads: '98',
    calls: '81',
    deals: '12',
    conversion: '24%',
    initial: 'R',
    color: '#B38B16',
  },
  {
    id: 3,
    name: 'Reeya Verma',
    designation: 'Sales Executive',
    leads: '98',
    calls: '81',
    deals: '12',
    conversion: '24%',
    initial: 'R',
    color: '#287BB8',
  },
];

const ACTIVITIES: Activity[] = [
  {
    id: 1,
    title: 'Call completed with Reliance Retail',
    time: '10 mins ago',
    icon: 'call-outline',
    iconColor: '#287BB8',
    iconBg: '#EAF4FF',
  },
  {
    id: 2,
    title: 'Quotation created for Tech Mahindra',
    time: '45 mins ago',
    icon: 'document-text-outline',
    iconColor: '#FFB42B',
    iconBg: '#FFF7E8',
  },
  {
    id: 3,
    title: 'Deal moved to Negotiation for Wipro',
    time: '2 hours ago',
    icon: 'checkmark-outline',
    iconColor: '#00BFA6',
    iconBg: '#E6FBF7',
  },
  {
    id: 4,
    title: 'Lead updated Infosys Enterprise',
    time: '3 hours ago',
    icon: 'person-add-outline',
    iconColor: '#8B78FF',
    iconBg: '#F0EDFF',
  },
];

const QUICK_ACTIONS = [
  {
    id: 'leads',
    title: 'Add',
    subtitle: 'Leads',
    Icon: UserPlusIcon,
  },
  {
    id: 'quotation',
    title: 'Add',
    subtitle: 'Quotation',
    Icon: FileTextIcon,
  },
  {
    id: 'upload',
    title: 'Upload',
    subtitle: 'Leads',
    Icon: UploadSimpleIcon,
  },
  {
    id: 'call',
    title: 'Log',
    subtitle: 'Call',
    Icon: PhoneIcon,
  },
];

export default function HomeView() {
  const user = useAppSelector(state => state.auth.user);
  const showMonthlyTarget = canViewMonthlyTarget(user);

  const [searchQuery, setSearchQuery] = useState('');
  const [monthlyTarget, setMonthlyTarget] = useState<MonthlyTargetData | null>(
    null,
  );

  const [checkInAt, setCheckInAt] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(Date.now());
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const [attendanceLoaded, setAttendanceLoaded] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState('7d');

  //dashboard data
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const dispatch = useAppDispatch();
  const unreadCount = useAppSelector(state => state.notifications.unreadCount);
  const chatUnreadCount = useAppSelector(state => state.chat.unreadCount);
  const perChatUnread = useAppSelector(state => state.chat.perChatUnread);
  const homeChatChannelsRef = useRef<string[]>([]);
  const homeChatMeRef = useRef<ChatRealtimeMe | null>(null);
  const homeChatEventRef = useRef<string | undefined>('message.sent');
  const fetchChatUnreadCountRef = useRef<() => Promise<void>>(async () => {});
  const perChatUnreadRef = useRef(perChatUnread);
  perChatUnreadRef.current = perChatUnread;

  //hide lead permission
  const permissions = useSelector(
    (state: RootState) => state.auth.permissions,
  );
  const canViewLeads = hasModuleAccess(permissions, 'leads');
  const canAddLeads = hasPermission(permissions, 'leads', 'add');
  const canViewFollowUps = hasModuleAccess(permissions, 'follow_ups');
  const canAddQuotations = hasPermission(permissions, 'quotations', 'add');

  const quickActions = useMemo(
    () =>
      QUICK_ACTIONS.filter(action => {
        if (action.id === 'leads') return canAddLeads;
        if (action.id === 'quotation') return canAddQuotations;
        return true;
      }),
    [canAddLeads, canAddQuotations],
  );

  const fetchDashboard = useCallback(async () => {
    try {
      const response = await dashboardApi.getDashboard(selectedPeriod);

      if (response.success && response.data) {
        setDashboard(response.data);
      }
    } catch (error) {
      console.log('Dashboard error:', error);
    }
  }, [selectedPeriod]);

  const elapsedSeconds = checkInAt
    ? Math.max(
      0,
      Math.floor(
        (currentTime - new Date(checkInAt).getTime()) / 1000,
      ),
    )
    : 0;

  const isCheckedIn = !!checkInAt;

  useEffect(() => {
    if (!isCheckedIn) return;

    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);

    return () => clearInterval(interval);
  }, [isCheckedIn]);

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;

    return [hours, minutes, remainingSeconds]
      .map(value => String(value).padStart(2, '0'))
      .join(':');
  };

  const formatCheckInTime = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };


  const greeting = useMemo(() => {
    const hour = new Date().getHours();

    if (hour < 12) return 'Good Morning,';
    if (hour < 16) return 'Good Afternoon,';
    if (hour < 19) return 'Good Evening,';
    return 'Good Night,';
  }, []);

  const avatarInitial = user?.name?.trim()?.charAt(0)?.toUpperCase() || 'J';

  const progressValue = useMemo(() => {
    const raw = Number(monthlyTarget?.progress ?? monthlyTarget?.percent ?? NaN);
    if (Number.isFinite(raw) && raw >= 0) {
      return Math.min(raw, 100);
    }

    const target = Number(monthlyTarget?.target ?? 0);
    const achieved = Number(
      monthlyTarget?.achieved ?? monthlyTarget?.amount ?? 0,
    );
    if (target > 0 && Number.isFinite(achieved)) {
      return Math.min(Math.max((achieved / target) * 100, 0), 100);
    }
    return 0;
  }, [monthlyTarget]);

  const monthlyTargetPeriodLabel = useMemo(() => {
    const period =
      monthlyTarget?.period_label?.trim() ||
      (monthlyTarget?.period ? `(${monthlyTarget.period})` : '');
    if (!period) return '';
    return period.startsWith('(') ? period : `(${period})`;
  }, [monthlyTarget]);

  const monthlyAchievedLabel = useMemo(() => {
    const fromApi =
      monthlyTarget?.achieved_label?.trim() ||
      monthlyTarget?.amount_label?.trim();
    if (fromApi) return fromApi.replace(/^₹\s*/, '₹ ');
    return formatCurrencyLabel(
      monthlyTarget?.achieved ?? monthlyTarget?.amount,
      { decimals: true },
    );
  }, [monthlyTarget]);

  const monthlyTargetLabel = useMemo(() => {
    const fromApi = monthlyTarget?.target_label?.trim();
    if (fromApi) return fromApi.replace(/^₹\s*/, '₹ ');
    return formatCurrencyLabel(monthlyTarget?.target);
  }, [monthlyTarget]);

  const monthlyRemainingLabel = useMemo(() => {
    if (monthlyTarget?.remaining_label?.trim()) {
      return monthlyTarget.remaining_label.trim().replace(/^₹\s*/, '₹ ');
    }
    if (monthlyTarget?.remaining != null) {
      return formatCurrencyLabel(monthlyTarget.remaining);
    }
    const target = Number(monthlyTarget?.target ?? 0);
    const achieved = Number(
      monthlyTarget?.achieved ?? monthlyTarget?.amount ?? 0,
    );
    if (Number.isFinite(target) && Number.isFinite(achieved)) {
      return formatCurrencyLabel(Math.max(target - achieved, 0));
    }
    return '₹ 0';
  }, [monthlyTarget]);

  const monthlyPercentValue = Math.round(progressValue);
  const progressFillWidth = `${Math.max(
    0,
    Math.min(progressValue, 100),
  )}%` as DimensionValue;

  const fetchMonthlyTarget = useCallback(async () => {
    if (!showMonthlyTarget) {
      setMonthlyTarget(null);
      return;
    }

    try {
      const response = await dashboardApi.getMonthlyTarget();
      if (response.success && response.data) {
        setMonthlyTarget(response.data);
      } else {
        setMonthlyTarget(null);
      }
    } catch {
      setMonthlyTarget(null);
    }
  }, [showMonthlyTarget]);



  const tabNavigation =
    useNavigation<BottomTabNavigationProp<DashboardTabParamList>>();

  const handleQuickAction = (id: string) => {
    switch (id) {
      case 'leads':
        navigate('AddLeads', {});
        break;

      case 'quotation':
        navigate('AddQuotation', {});
        break;

      case 'upload':
        tabNavigation.navigate('Leads', { openUpload: true });
        break;

      case 'call':
        navigate('CreateTicket', {});
        break;
    }
  };

  const fetchAttendanceStatus = useCallback(async () => {
    try {
      const response = await employeesApi.getAttendanceStatus();

      if (response.success && response.data) {
        const data = response.data as AttendanceData;

        if (data.status === 'checked_in' && data.check_in_at) {
          setCheckInAt(data.check_in_at);
          setCurrentTime(Date.now());
        } else {
          setCheckInAt(null);
        }
      } else {
        setCheckInAt(null);
      }
    } catch (error) {
      console.log('Attendance status error:', error);
    } finally {
      setAttendanceLoaded(true);
    }
  }, []);

  const fetchUnreadCount = useCallback(async () => {
    try {
      const response = await notificationsApi.getNotifications();

      if (response.success && response.data) {
        dispatch(setUnreadCount(getNotificationBadgeCount(response.data)));
      }
    } catch (error) {
      console.log('Unread notification count error:', error);
    }
  }, [dispatch]);

  const applyHomeChatRealtime = useCallback(
    (payload: {
      chat_id?: number;
      message?: Record<string, unknown>;
      eventName?: string;
    }) => {
      if (isChatDeleteEvent(payload.eventName)) {
        return;
      }

      const message = payload.message;
      if (!message) {
        void fetchChatUnreadCountRef.current();
        return;
      }

      if (
        message.deleted ||
        message.is_deleted ||
        message.deleted_for_everyone
      ) {
        return;
      }

      const chatId = Number(
        payload.chat_id ?? message.chat_id ?? message.chatId,
      );

      const mine = isOutgoingHomeMessage(
        {
          mine: Boolean(message.mine),
          sender_type:
            typeof message.sender_type === 'string'
              ? message.sender_type
              : null,
          sender_id:
            message.sender_id != null ? Number(message.sender_id) : null,
        },
        homeChatMeRef.current,
      );

      if (!mine) {
        dispatch(
          incrementChatUnreadCount(
            Number.isFinite(chatId) && chatId > 0
              ? { chatId, by: 1 }
              : { by: 1 },
          ),
        );
      }
    },
    [dispatch],
  );

  const syncHomeChatRealtime = useCallback(
    async (
      chats: ChatListItem[],
      realtime?: {
        channel?: string;
        event?: string;
        me?: ChatRealtimeMe | null;
      } | null,
    ) => {
      homeChatMeRef.current = realtime?.me ?? homeChatMeRef.current;
      homeChatEventRef.current =
        realtime?.event || homeChatEventRef.current || 'message.sent';

      if (realtime) {
        await initChatPusher(realtime);
      }

      const channels = chats.map(
        item => item.channel || chatChannelName(item.id),
      );
      if (realtime?.channel) {
        channels.push(realtime.channel);
      }

      const unique = Array.from(new Set(channels.filter(Boolean)));
      const previous = homeChatChannelsRef.current;
      const toRemove = previous.filter(name => !unique.includes(name));
      if (toRemove.length) {
        await unsubscribeChatChannels(toRemove);
      }

      if (unique.length) {
        await subscribeChatChannels(
          unique,
          homeChatEventRef.current,
          applyHomeChatRealtime,
        );
      }
      homeChatChannelsRef.current = unique;
    },
    [applyHomeChatRealtime],
  );

  const fetchChatUnreadCount = useCallback(async () => {
    try {
      const response = await chatApi.getChats();
      if (response.success && response.data) {
        const merged = mergeChatsUnreadState(
          response.data.chats ?? [],
          perChatUnreadRef.current,
        );
        dispatch(
          syncChatsUnread({
            perChatUnread: merged.perChatUnread,
            unreadCount: merged.unreadCount,
          }),
        );
        await syncHomeChatRealtime(merged.chats, response.data.realtime);
      }
    } catch (error) {
      console.log('Unread chat count error:', error);
    }
  }, [dispatch, syncHomeChatRealtime]);

  fetchChatUnreadCountRef.current = fetchChatUnreadCount;

  useFocusEffect(
    useCallback(() => {
      fetchDashboard();
      fetchMonthlyTarget();
      fetchAttendanceStatus();
      fetchUnreadCount();
      fetchChatUnreadCount();
      return () => {
        const channels = homeChatChannelsRef.current;
        homeChatChannelsRef.current = [];
        void unsubscribeChatChannels(channels);
      };
    }, [
      fetchDashboard,
      fetchMonthlyTarget,
      fetchAttendanceStatus,
      fetchUnreadCount,
      fetchChatUnreadCount,
    ]),
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);

    try {
      await Promise.all([
        fetchDashboard(),
        fetchMonthlyTarget(),
        fetchAttendanceStatus(),
        fetchUnreadCount(),
        fetchChatUnreadCount(),
      ]);
    } finally {
      setRefreshing(false);
    }
  }, [
    fetchDashboard,
    fetchMonthlyTarget,
    fetchAttendanceStatus,
    fetchUnreadCount,
    fetchChatUnreadCount,
  ]);

  const handleCheckIn = async () => {
    if (attendanceLoading) return;

    try {
      setAttendanceLoading(true);

      const response = await employeesApi.markAttendance('check_in');

      if (response.success) {
        const data = response.data as AttendanceData;

        setCheckInAt(data.check_in_at);
        setCurrentTime(Date.now());

        dispatch(
          showToast({
            message: response.message || 'Checked in successfully.',
            type: 'success',
          }),
        );
      } else {
        dispatch(
          showToast({
            message: response.message || 'Unable to check in.',
            type: 'error',
          }),
        );
      }
    } catch (error: any) {
      dispatch(
        showToast({
          message: error?.message || 'Something went wrong while checking in.',
          type: 'error',
        }),
      );
    } finally {
      setAttendanceLoading(false);
    }
  };

  const handleCheckOut = async () => {
    if (attendanceLoading) return;

    try {
      setAttendanceLoading(true);

      const response = await employeesApi.markAttendance('check_out');

      if (response.success) {
        setCheckInAt(null);

        dispatch(
          showToast({
            message: response.message || 'Checked out successfully.',
            type: 'success',
          }),
        );
      } else {
        dispatch(
          showToast({
            message: response.message || 'Unable to check out.',
            type: 'error',
          }),
        );
      }
    } catch (error: any) {
      dispatch(
        showToast({
          message: error?.message || 'Something went wrong while checking out.',
          type: 'error',
        }),
      );
    } finally {
      setAttendanceLoading(false);
    }
  };

  const getTeamAvatarColor = (name: string) => {
    const colors = COLORS.PROFILE_COLORS;
    return colors[name.length % colors.length];
  };

  return (
    <SafeAreaView
      style={styles.screen}
      edges={['top']}
    >
      <View style={styles.container}>
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Pressable
              style={[styles.avatar, { backgroundColor: getTeamAvatarColor(user?.name || '') }]}
              onPress={() => navigate('Profile', {})}
            >
              <Text style={styles.avatarText}>
                {avatarInitial}
              </Text>
            </Pressable>

            <View style={styles.greetingContainer}>
              <Text style={styles.greeting}>
                {greeting}
              </Text>

              <Text style={styles.userName} numberOfLines={1}>
                {dashboard?.welcome?.user_name || user?.name?.trim() || 'User'}
              </Text>
            </View>
          </View>

          <View style={styles.headerActions}>
            <Pressable style={styles.headerIconWrap} onPress={() => navigate('Notification', {})}>
              <BellIcon width={24} height={24} color="#4C4C5C" />
              {unreadCount > 0 && (
                <View style={styles.notificationBadge}>
                  <Text style={styles.notificationBadgeText}>
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </Text>
                </View>
              )}
              {/* <View style={styles.notificationBadge}>
                <Text style={styles.notificationBadgeText}>
                  10
                </Text>
              </View> */}
            </Pressable>
            <Pressable
              style={styles.headerIconWrap}
              onPress={() => navigate('Chat', {})}
            >
              <Icon
                family="Ionicons"
                name="chatbubble-ellipses-outline"
                size={25}
                color="#30343B"
              />
              {chatUnreadCount > 0 ? (
                <View style={styles.notificationBadge}>
                  <Text style={styles.notificationBadgeText}>
                    {chatUnreadCount > 99 ? '99+' : chatUnreadCount}
                  </Text>
                </View>
              ) : null}
            </Pressable>
          </View>
        </View>
        <View style={styles.bottomShadow} />


        {/* CONTENT */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#0565C9']}
              tintColor="#0565C9"
            />
          }
        >
          {/* SEARCH */}
          <View style={styles.searchContainer}>
            <Icon
              family="Ionicons"
              name="search-outline"
              size={23}
              color="#707985"
            />

            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Quick Search..."
              placeholderTextColor="#A2ADBD"
              style={styles.searchInput}
            />
          </View>

          {/* ATTENDANCE */}
          <View style={styles.card}>
            <View style={styles.left}>
              <View style={styles.iconContainer}>
                <Icon
                  family="Ionicons"
                  name="time-outline"
                  size={25}
                  color="#0565C9"
                />
              </View>

              <View style={styles.info}>
                <Text style={styles.title}>
                  {isCheckedIn ? 'You are checked in' : 'Attendance'}
                </Text>

                {isCheckedIn ? (
                  <>
                    <Text style={styles.checkInTime}>
                      Check-in time: {formatCheckInTime(checkInAt!)}
                    </Text>

                    <Text style={styles.timer}>
                      {formatDuration(elapsedSeconds)}
                    </Text>
                  </>
                ) : (
                  <Text style={styles.subtitle}>
                    You haven't checked in yet
                  </Text>
                )}
              </View>
            </View>

            <Pressable
              style={[
                styles.button,
                isCheckedIn && styles.checkOutButton,
                (attendanceLoading || !attendanceLoaded) &&
                styles.disabledButton,
              ]}
              disabled={attendanceLoading || !attendanceLoaded}
              onPress={isCheckedIn ? handleCheckOut : handleCheckIn}
            >
              <Text style={styles.buttonText}>
                {attendanceLoading
                  ? 'Please wait...'
                  : isCheckedIn
                    ? 'Check Out'
                    : 'Check In'}
              </Text>
            </Pressable>
          </View>

          {showMonthlyTarget && monthlyTarget ? (
            <LinearGradient
              colors={['#024A96', '#0355AC', '#0B6BCB']}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={styles.monthlyTargetCard}
            >
              <View style={styles.monthlyTargetHeaderRow}>
                <Text style={styles.monthlyTargetTitle}>
                  {monthlyTarget.title?.trim() || 'Monthly Target'}
                </Text>
                {monthlyTargetPeriodLabel ? (
                  <Text style={styles.monthlyTargetPeriod}>
                    {monthlyTargetPeriodLabel}
                  </Text>
                ) : null}
              </View>

              <View style={styles.monthlyTargetBody}>
                <View style={styles.monthlyTargetLeft}>
                  <View style={styles.monthlyTargetAchievedBlock}>
                    <Text style={styles.monthlyTargetAchievedLabel}>
                      Achieved
                    </Text>
                    <Text style={styles.monthlyTargetAmount}>
                      {monthlyAchievedLabel}
                    </Text>
                  </View>

                  <View style={styles.monthlyTargetMetaRow}>
                    <View style={styles.monthlyTargetMetaItem}>
                      <Text style={styles.monthlyTargetMetaLabel}>Target</Text>
                      <Text
                        style={styles.monthlyTargetMetaValue}
                        numberOfLines={1}
                      >
                        {monthlyTargetLabel}
                      </Text>
                    </View>
                    <View style={styles.monthlyTargetMetaItem}>
                      <Text style={styles.monthlyTargetMetaLabel}>
                        Remaining
                      </Text>
                      <Text
                        style={styles.monthlyTargetMetaValue}
                        numberOfLines={1}
                      >
                        {monthlyRemainingLabel}
                      </Text>
                    </View>
                  </View>
                </View>

                <View style={styles.monthlyTargetPercentWrap}>
                  <Text style={styles.monthlyTargetPercent}>
                    {monthlyPercentValue}
                  </Text>
                  <Text style={styles.monthlyTargetPercentSymbol}>%</Text>
                </View>
              </View>

              <View style={styles.monthlyTargetProgressWrap}>
                <View style={styles.monthlyTargetProgressTrack} />
                <View
                  style={[
                    styles.monthlyTargetProgressFill,
                    { width: progressFillWidth },
                  ]}
                />
                {progressValue > 0 ? (
                  <View
                    pointerEvents="none"
                    style={[
                      styles.monthlyTargetProgressDot,
                      { left: progressFillWidth },
                    ]}
                  />
                ) : null}
              </View>
            </LinearGradient>
          ) : null}

          {/* TODAY'S SUMMARY */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Today's Summary
            </Text>
          </View>

          <View style={styles.summaryGrid}>
            {dashboard?.account_summary?.map(item => {
              const iconMap: Record<string, string> = {
                total_leads: 'people-outline',
                pending_follow_ups: 'clipboard-outline',
                pending_quotations: 'time-outline',
                meetings_scheduled: 'calendar-outline',
                overdue_tasks: 'alert-circle-outline',
              };

              const colorMap: Record<string, { color: string; bg: string }> = {
                blue: { color: '#0565C9', bg: '#EAF4FF' },
                green: { color: '#00BFA6', bg: '#E6FBF7' },
                yellow: { color: '#FFB42B', bg: '#FFF7E8' },
                purple: { color: '#8B78FF', bg: '#F0EDFF' },
                red: { color: '#FF5B7F', bg: '#FFF0F4' },
              };

              const appearance = colorMap[item.tone] || colorMap.blue;

              return (
                <Pressable
                  key={item.key}
                  style={styles.summaryCard}
                >
                  <View
                    style={[
                      styles.summaryIcon,
                      { backgroundColor: appearance.bg },
                    ]}
                  >
                    <Icon
                      family="Ionicons"
                      name={iconMap[item.key] || 'stats-chart-outline'}
                      size={23}
                      color={appearance.color}
                    />
                  </View>

                  <Text style={styles.summaryValue}>
                    {item.value}
                  </Text>

                  <Text style={styles.summaryLabel}>
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* PENDING APPROVALS */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              {dashboard?.pending_approvals?.title || 'Pending Approvals'}
            </Text>

            <Pressable
              onPress={() =>
                navigate(
                  canViewFollowUps ? 'Followup' : 'Quotation',
                  {},
                )
              }
            >
              <Text style={styles.viewAll}>
                {dashboard?.pending_approvals?.view_all?.label ||
                  'View All Tasks'}
              </Text>
            </Pressable>
          </View>

          <View style={styles.taskContainer}>
            {dashboard?.pending_approvals?.items?.map(item => {
              const ApprovalIcon = getPendingApprovalIcon(
                item.key,
                item.label,
              );

              return (
                <Pressable
                  key={item.key}
                  style={styles.taskRow}
                  onPress={() =>
                    handlePendingApprovalPress(item.key, item.label)
                  }
                >
                  <View style={styles.taskIcon}>
                    <ApprovalIcon width={36} height={36} />
                  </View>

                  <Text style={styles.taskTitle}>{item.label}</Text>

                  <Text style={styles.taskValue}>{item.value}</Text>
                </Pressable>
              );
            })}
          </View>

          {/* QUICK ACTION */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Quick Action
            </Text>
          </View>

          <View style={styles.quickActionRow}>
            {quickActions.map(action => {
              const ActionIcon = action.Icon;
              return (
                <Pressable
                  key={action.id}
                  style={({ pressed }) => [
                    styles.quickAction,
                    { opacity: pressed ? 0.65 : 1 },
                  ]}
                  onPress={() => handleQuickAction(action.id)}
                >
                  <View style={styles.quickActionIcon}>
                    <ActionIcon width={36} height={36} />
                  </View>

                  <Text style={styles.quickActionTitle}>
                    {action.title}
                  </Text>

                  <Text style={styles.quickActionSubtitle}>
                    {action.subtitle}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* TEAM PERFORMANCE */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Team Performance
            </Text>

            <Pressable onPress={() => navigate('Reports', {})}>
              <Text style={styles.viewAll}>
                View All
              </Text>
            </Pressable>
          </View>

          {/* FILTERS */}
          <View style={styles.filterRow}>
            {[
              { label: 'Today', value: 'today' },
              { label: 'Last 7 days', value: '7d' },
              { label: 'Last Month', value: 'month' },
            ].map(period => {
              const isActive = selectedPeriod === period.value;

              return (
                <Pressable
                  key={period.value}
                  style={[
                    styles.filterButton,
                    isActive && styles.filterButtonActive,
                  ]}
                  onPress={() => setSelectedPeriod(period.value)}
                >
                  <Text
                    style={
                      isActive
                        ? styles.filterTextActive
                        : styles.filterText
                    }
                  >
                    {period.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* TEAM CARDS */}
          {dashboard?.team_performance?.members?.slice(0, 5).map(member => (
            <View
              key={member.id}
              style={styles.teamCard}
            >
              <View style={styles.teamHeader}>
                <View style={[
                  styles.teamAvatar,
                  {
                    backgroundColor:
                      getTeamAvatarColor(member.name),
                  },
                ]}>
                  <Text style={styles.teamAvatarText}>
                    {member.initial || member.name.charAt(0)}
                  </Text>
                </View>

                <View style={styles.teamInfo}>
                  <Text style={styles.teamName}>
                    {member.name}
                  </Text>

                  <Text style={styles.teamDesignation}>
                    {member.role}
                  </Text>
                </View>
              </View>

              <View style={styles.performanceRow}>
                <View style={styles.performanceItem}>
                  <Text style={styles.performanceValue}>
                    {member.leads}
                  </Text>
                  <Text style={styles.performanceLabel}>LEADS</Text>
                </View>

                <View style={styles.performanceItem}>
                  <Text style={styles.performanceValue}>
                    {member.calling}
                  </Text>
                  <Text style={styles.performanceLabel}>CALLS</Text>
                </View>

                <View style={styles.performanceItem}>
                  <Text style={styles.performanceValue}>
                    {member.deals}
                  </Text>
                  <Text style={styles.performanceLabel}>DEALS</Text>
                </View>

                <View style={styles.performanceItem}>
                  <Text style={styles.performanceValue}>
                    {member.conversion ?? member.conv}%
                  </Text>
                  <Text style={styles.performanceLabel}>CONV.</Text>
                </View>
              </View>
            </View>
          ))}

          {/* RECENT ACTIVITIES */}
          <View style={[styles.sectionHeader, { marginTop: 16 }]}>
            <Text style={styles.sectionTitle}>
              Recent Activities
            </Text>

            {canViewLeads && <Pressable onPress={() => navigate('Leads', {})}>
              <Text style={styles.viewAll}>
                View All
              </Text>
            </Pressable>}
          </View>

          <View style={styles.activitiesCard}>
            {dashboard?.recent_activities?.items?.length ? (
              dashboard.recent_activities.items.map((activity, index) => {
                const ActivityIcon = getRecentActivityIcon(activity.message);
                const isLast =
                  index === dashboard.recent_activities.items.length - 1;

                return (
                  <Pressable
                    key={activity.id}
                    style={styles.activityItem}
                    onPress={() =>
                      navigate('LeadDetails', { leadId: activity.id })
                    }
                  >
                    <View style={styles.activityTimeline}>
                      {!isLast && <View style={styles.activityLine} />}

                      <View style={styles.activityIconWrap}>
                        <ActivityIcon width={32} height={32} />
                      </View>
                    </View>

                    <View style={styles.activityContent}>
                      <Text style={styles.activityMessage}>
                        {activity.message.trim()}
                      </Text>

                      <Text style={styles.activityTime}>
                        {activity.time}
                      </Text>
                    </View>
                  </Pressable>
                );
              })
            ) : (
              <Text style={styles.activityTime}>
                No recent activities found.
              </Text>
            )}
          </View>

          <View style={styles.bottomSpace} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}