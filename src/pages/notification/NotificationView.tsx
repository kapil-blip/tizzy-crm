import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import Icon from '../../components/Icon';
import Header from '../../components/Header';
import { goBack, navigate } from '../../navigation/NavigationService';
import { COLORS } from '../../assets/themes/colors';
import notificationsApi, {
  CrmNotification,
  NotificationsData,
  getNotificationList,
} from '../../services/apiservices/notificationApi';
import { useAppDispatch } from '../../store/hooks';
import { setUnreadCount } from '../../store/slices/notificationSlice';
import styles from './NotificationStyle';

type NotificationTab = 'all' | 'unread';

const getNotificationIcon = (item: CrmNotification) => {
  const key = `${item.type || ''} ${item.module_key || ''} ${item.ref_type || ''}`.toLowerCase();
  if (key.includes('discount')) return 'pricetag-outline';
  if (key.includes('quotation')) return 'document-text-outline';
  if (key.includes('follow')) return 'calendar-outline';
  if (key.includes('lead')) return 'person-outline';
  return 'notifications-outline';
};

const getNotificationBody = (item: CrmNotification) =>
  item.message?.trim() ||
  item.subtitle?.trim() ||
  item.meta?.trim() ||
  '';

const getNotificationMeta = (item: CrmNotification) =>
  item.created_at_label?.trim() ||
  item.time?.trim() ||
  item.meta?.trim() ||
  item.created_at?.trim() ||
  '';

const getTypeLabel = (item: CrmNotification) =>
  item.label?.trim() ||
  item.type?.replace(/_/g, ' ')?.trim() ||
  item.module_key?.replace(/_/g, ' ')?.trim() ||
  '';

export default function NotificationView() {
  const dispatch = useAppDispatch();
  const [activeTab, setActiveTab] = useState<NotificationTab>('all');
  const [notificationData, setNotificationData] =
    useState<NotificationsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const syncUnreadBadge = useCallback(
    (data: NotificationsData) => {
      const unread = getNotificationList(data).filter(
        item => !item.is_read,
      ).length;
      const badge =
        typeof data.badge_count === 'number'
          ? data.badge_count
          : typeof data.notification_count === 'number'
            ? data.notification_count
            : unread;
      dispatch(setUnreadCount(badge));
    },
    [dispatch],
  );

  const getNotifications = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        const response = await notificationsApi.getNotifications();

        if (response.success && response.data) {
          setNotificationData(response.data);
        }
      } catch (error) {
        console.log('Notifications error:', error);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [],
  );

  useEffect(() => {
    getNotifications();
  }, [getNotifications]);

  const filteredNotifications = useMemo(() => {
    const items = getNotificationList(notificationData);

    if (activeTab === 'unread') {
      return items.filter(item => !item.is_read);
    }

    return items;
  }, [activeTab, notificationData]);

  const markLocalRead = (id: number) => {
    setNotificationData(prev => {
      if (!prev) return prev;

      const nextNotifications = getNotificationList(prev).map(notification =>
        notification.id === id
          ? { ...notification, is_read: true }
          : notification,
      );
      const unread = nextNotifications.filter(item => !item.is_read).length;

      return {
        ...prev,
        notifications: nextNotifications,
        items: nextNotifications,
        badge_count: unread,
        notification_count: unread,
      };
    });
  };

  useEffect(() => {
    if (!notificationData) return;
    syncUnreadBadge(notificationData);
  }, [notificationData, syncUnreadBadge]);

  const handleNotificationPress = async (item: CrmNotification) => {
    try {
      if (!item.is_read) {
        const response = await notificationsApi.markAsRead(item.id);
        if (response.success) {
          markLocalRead(item.id);
        }
      }
    } catch (error) {
      console.log('Mark notification as read error:', error);
    } finally {
      const refType = (item.ref_type || '').toLowerCase();
      const refId = item.ref_id;

      if (refId == null || refId === '') {
        return;
      }

      if (refType === 'lead') {
        navigate('LeadDetail', { leadId: refId });
        return;
      }

      if (refType === 'quotation') {
        navigate('QuotationDetail', { quotationId: refId });
        return;
      }

      if (refType === 'followup' || refType === 'follow_up') {
        navigate('FollowupDetail', { id: refId });
      }
    }
  };

  const renderNotificationItem = (item: CrmNotification) => {
    const isUnread = !item.is_read;
    const body = getNotificationBody(item);
    const meta = getNotificationMeta(item);
    const typeLabel = getTypeLabel(item);

    return (
      <Pressable
        key={item.id}
        style={[
          styles.notificationRow,
          isUnread && styles.notificationRowUnread,
        ]}
        onPress={() => handleNotificationPress(item)}
      >
        <View style={styles.avatarWrap}>
          <Icon
            family="Ionicons"
            name={getNotificationIcon(item)}
            size={22}
            color={COLORS.PRIMARY}
          />
        </View>

        <View style={styles.contentWrap}>
          <View style={styles.titleRow}>
            <Text style={styles.notificationTitle} numberOfLines={2}>
              {item.title || 'Notification'}
            </Text>

            {isUnread && <View style={styles.unreadDot} />}
          </View>

          {typeLabel ? (
            <View style={styles.labelRow}>
              <View style={[styles.statusBadge, styles.dueBadge]}>
                <Text style={[styles.statusText, styles.dueText]}>
                  {typeLabel}
                </Text>
              </View>
            </View>
          ) : null}

          {body ? <Text style={styles.subtitle}>{body}</Text> : null}

          {meta ? (
            <View style={styles.metaRow}>
              <Icon
                family="Ionicons"
                name="time-outline"
                size={14}
                color={COLORS.GREY_400}
              />

              <Text style={styles.metaText}>{meta}</Text>
            </View>
          ) : null}
        </View>

        <Icon
          family="Ionicons"
          name="chevron-forward"
          size={20}
          color={COLORS.GREY_400}
        />
      </Pressable>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyWrap}>
      <View style={styles.emptyIconWrap}>
        <Icon
          family="Ionicons"
          name="notifications-off-outline"
          size={48}
          color={COLORS.PRIMARY}
        />
      </View>

      <Text style={styles.emptyTitle}>No Notifications</Text>

      <Text style={styles.emptySubtitle}>
        You currently have no notifications to show.
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <Header title="Notifications" leftIconType="back" onLeftPress={goBack} />

      <View style={styles.bottomShadow} />

      <View style={styles.tabRow}>
        <Pressable
          style={[
            styles.tabBtn,
            activeTab === 'all' && styles.tabBtnActive,
          ]}
          onPress={() => setActiveTab('all')}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'all' && styles.tabTextActive,
            ]}
          >
            All
          </Text>
        </Pressable>

        <Pressable
          style={[
            styles.tabBtn,
            activeTab === 'unread' && styles.tabBtnActive,
          ]}
          onPress={() => setActiveTab('unread')}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'unread' && styles.tabTextActive,
            ]}
          >
            Unread
          </Text>
        </Pressable>
      </View>

      {loading ? (
        <View style={styles.loaderWrap}>
          <ActivityIndicator size="large" color={COLORS.PRIMARY} />
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => getNotifications(true)}
              colors={[COLORS.PRIMARY]}
              tintColor={COLORS.PRIMARY}
            />
          }
        >
          {filteredNotifications.length
            ? filteredNotifications.map(renderNotificationItem)
            : renderEmptyState()}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
