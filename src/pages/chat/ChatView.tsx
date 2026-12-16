import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Pressable,
  RefreshControl,
  StatusBar,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';

import Header from '../../components/Header';
import Icon from '../../components/Icon';
import { goBack, navigate } from '../../navigation/NavigationService';
import { chatApi } from '../../services/apiservices/chatApi';
import type {
  ChatListItem,
  ChatRealtimeMe,
  ChatSearchUser,
} from '../../services/apiservices/chatApi';
import {
  chatChannelName,
  initChatPusher,
  isChatDeleteEvent,
  subscribeChatChannels,
  unsubscribeChatChannels,
} from '../../services/chat/pusherClient';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { showToast } from '../../store/slices/viewSlice';
import {
  clearChatUnread,
  getChatItemUnreadCount,
  incrementChatUnreadCount,
  mergeChatsUnreadState,
  syncChatsUnread,
} from '../../store/slices/chatSlice';
import { COLORS } from '../../assets/themes/colors';
import styles from './ChatStyle';

const SEARCH_DEBOUNCE_MS = 350;

type ChatTab = 'recent' | 'unread';

const getUnreadCount = getChatItemUnreadCount;

const isPinnedChat = (item: ChatListItem) => Boolean(item.pinned);

const normalizeSenderType = (value?: string | null) =>
  (value || '').trim().toLowerCase();

const isOutgoingListMessage = (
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

export default function ChatView() {
  const dispatch = useAppDispatch();
  const perChatUnread = useAppSelector(state => state.chat.perChatUnread);
  const searchInputRef = useRef<TextInput>(null);
  const [chats, setChats] = useState<ChatListItem[]>([]);
  const [searchUsers, setSearchUsers] = useState<ChatSearchUser[]>([]);
  const [searchChats, setSearchChats] = useState<ChatListItem[]>([]);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<ChatTab>('recent');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searching, setSearching] = useState(false);
  const [creatingId, setCreatingId] = useState<number | null>(null);
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [actionChat, setActionChat] = useState<ChatListItem | null>(null);
  const [pinBusy, setPinBusy] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const requestIdRef = useRef(0);
  const hasLoadedRef = useRef(false);
  const listChannelsRef = useRef<string[]>([]);
  const meRef = useRef<ChatRealtimeMe | null>(null);
  const eventNameRef = useRef<string | undefined>('message.sent');
  const fetchChatsRef = useRef<(mode?: 'initial' | 'refresh' | 'silent') => Promise<void>>(
    async () => {},
  );
  const perChatUnreadRef = useRef(perChatUnread);
  perChatUnreadRef.current = perChatUnread;

  const isSearching = search.trim().length > 0;

  const clearSelection = useCallback(() => {
    setSelectionMode(false);
    setSelectedIds([]);
  }, []);

  const setChatsPinned = useCallback((chatIds: number[], pinned: boolean) => {
    const idSet = new Set(chatIds);
    setChats(prev =>
      prev.map(item =>
        idSet.has(item.id) ? { ...item, pinned } : item,
      ),
    );
  }, []);

  const toggleSelected = useCallback((chatId: number) => {
    setSelectedIds(prev =>
      prev.includes(chatId)
        ? prev.filter(id => id !== chatId)
        : [...prev, chatId],
    );
  }, []);

  const runBulkPin = useCallback(
    async (chatIds: number[], pinned: boolean) => {
      if (!chatIds.length || pinBusy) return;
      setPinBusy(true);
      setChatsPinned(chatIds, pinned);
      try {
        const response = pinned
          ? await chatApi.pinChats(chatIds)
          : await chatApi.unpinChats(chatIds);
        if (!response.success) {
          setChatsPinned(chatIds, !pinned);
          dispatch(
            showToast({
              message:
                response.message ||
                (pinned ? 'Unable to pin chat(s).' : 'Unable to unpin chat(s).'),
              type: 'error',
            }),
          );
        } else {
          dispatch(
            showToast({
              message: pinned ? 'Chat(s) pinned.' : 'Chat(s) unpinned.',
              type: 'success',
            }),
          );
        }
      } catch {
        setChatsPinned(chatIds, !pinned);
        dispatch(
          showToast({
            message: pinned
              ? 'Something went wrong while pinning.'
              : 'Something went wrong while unpinning.',
            type: 'error',
          }),
        );
      } finally {
        setPinBusy(false);
        setActionChat(null);
        clearSelection();
      }
    },
    [clearSelection, dispatch, pinBusy, setChatsPinned],
  );

  const runDeleteChats = useCallback(
    async (chatIds: number[]) => {
      if (!chatIds.length || deleteBusy) return;
      setDeleteBusy(true);
      const previous = chats;
      setChats(prev => prev.filter(item => !chatIds.includes(item.id)));
      chatIds.forEach(id => dispatch(clearChatUnread(id)));
      setActionChat(null);
      clearSelection();

      try {
        const response =
          chatIds.length === 1
            ? await chatApi.deleteChat(chatIds[0])
            : await chatApi.deleteChats(chatIds);

        if (!response.success) {
          setChats(previous);
          dispatch(
            showToast({
              message: response.message || 'Unable to delete chat(s).',
              type: 'error',
            }),
          );
        } else {
          dispatch(
            showToast({
              message: 'Chat(s) deleted.',
              type: 'success',
            }),
          );
        }
      } catch {
        setChats(previous);
        dispatch(
          showToast({
            message: 'Something went wrong while deleting chat(s).',
            type: 'error',
          }),
        );
      } finally {
        setDeleteBusy(false);
      }
    },
    [chats, clearSelection, deleteBusy, dispatch],
  );

  const confirmDeleteChats = useCallback(
    (chatIds: number[]) => {
      if (!chatIds.length) return;
      Alert.alert(
        chatIds.length === 1 ? 'Delete chat' : 'Delete chats',
        chatIds.length === 1
          ? 'Remove this chat from your list?'
          : `Remove ${chatIds.length} chats from your list?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: () => void runDeleteChats(chatIds),
          },
        ],
      );
    },
    [runDeleteChats],
  );

  const applyRealtimeMessage = useCallback(
    (payload: {
      chat_id?: number;
      message?: Record<string, unknown>;
      eventName?: string;
      message_id?: number;
    }) => {
      const message = payload.message;
      const chatId = Number(
        payload.chat_id ?? message?.chat_id ?? message?.chatId,
      );
      if (!chatId) return;

      const isDelete =
        isChatDeleteEvent(payload.eventName) ||
        Boolean(
          message?.deleted ||
            message?.is_deleted ||
            message?.deleted_for_everyone,
        );

      if (isDelete) {
        setChats(prev => {
          const index = prev.findIndex(item => item.id === chatId);
          if (index < 0) return prev;
          const existing = prev[index];
          const updated: ChatListItem = {
            ...existing,
            preview: 'This message was deleted',
          };
          const next = [...prev];
          next[index] = updated;
          return next;
        });
        return;
      }

      if (!message) return;

      const previewText =
        typeof message.message === 'string' && message.message.trim()
          ? message.message.trim()
          : typeof message.attachment_name === 'string'
            ? message.attachment_name
            : null;
      const timeText =
        (typeof message.clock === 'string' && message.clock) ||
        (typeof message.time === 'string' && message.time) ||
        'Just now';
      const mine = isOutgoingListMessage(
        {
          mine: Boolean(message.mine),
          sender_type:
            typeof message.sender_type === 'string'
              ? message.sender_type
              : null,
          sender_id:
            message.sender_id != null ? Number(message.sender_id) : null,
        },
        meRef.current,
      );

      setChats(prev => {
        const index = prev.findIndex(item => item.id === chatId);
        if (index < 0) {
          // New/unknown chat — refresh list from API.
          void fetchChatsRef.current('silent');
          return prev;
        }

        const existing = prev[index];
        const currentUnread = getChatItemUnreadCount(
          existing,
          perChatUnreadRef.current,
        );
        const nextUnreadCount = mine ? currentUnread : currentUnread + 1;

        const updated: ChatListItem = {
          ...existing,
          preview: previewText || existing.preview,
          time: timeText,
          unread: nextUnreadCount > 0,
          unread_count: nextUnreadCount,
        };

        const next = [...prev];
        next.splice(index, 1);
        // Keep pinned chats visually grouped by leaving pin flag; still bump to top of list order.
        const ordered = [updated, ...next];
        if (!mine) {
          dispatch(incrementChatUnreadCount({ chatId, by: 1 }));
        }
        return ordered;
      });
    },
    [dispatch],
  );

  const syncListRealtime = useCallback(
    async (
      nextChats: ChatListItem[],
      realtime?: {
        channel?: string;
        event?: string;
        me?: ChatRealtimeMe | null;
      } | null,
    ) => {
      meRef.current = realtime?.me ?? meRef.current;
      eventNameRef.current = realtime?.event || eventNameRef.current || 'message.sent';

      const channels = nextChats.map(
        item => item.channel || chatChannelName(item.id),
      );
      if (realtime?.channel) {
        channels.push(realtime.channel);
      }

      const unique = Array.from(new Set(channels.filter(Boolean)));
      const previous = listChannelsRef.current;
      const toRemove = previous.filter(name => !unique.includes(name));
      if (toRemove.length) {
        await unsubscribeChatChannels(toRemove);
      }

      if (unique.length) {
        await subscribeChatChannels(
          unique,
          eventNameRef.current,
          applyRealtimeMessage,
        );
      }
      listChannelsRef.current = unique;
    },
    [applyRealtimeMessage],
  );

  const fetchChats = useCallback(
    async (mode: 'initial' | 'refresh' | 'silent' = 'initial') => {
      if (mode === 'initial') setLoading(true);
      if (mode === 'refresh') setRefreshing(true);

      try {
        const response = await chatApi.getChats();
        if (response.success && response.data) {
          const merged = mergeChatsUnreadState(
            response.data.chats ?? [],
            perChatUnreadRef.current,
          );
          setChats(merged.chats);
          dispatch(
            syncChatsUnread({
              perChatUnread: merged.perChatUnread,
              unreadCount: merged.unreadCount,
            }),
          );
          hasLoadedRef.current = true;
          if (response.data.realtime) {
            await initChatPusher(response.data.realtime);
          }
          await syncListRealtime(merged.chats, response.data.realtime);
        } else {
          dispatch(
            showToast({
              message: response.message || 'Unable to fetch chats.',
              type: 'error',
            }),
          );
        }
      } catch {
        dispatch(
          showToast({
            message: 'Something went wrong while fetching chats.',
            type: 'error',
          }),
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [dispatch, syncListRealtime],
  );

  fetchChatsRef.current = fetchChats;

  useFocusEffect(
    useCallback(() => {
      fetchChats(hasLoadedRef.current ? 'silent' : 'initial');
      return () => {
        const channels = listChannelsRef.current;
        listChannelsRef.current = [];
        void unsubscribeChatChannels(channels);
      };
    }, [fetchChats]),
  );

  useEffect(() => {
    const query = search.trim();
    if (!query) {
      setSearchChats([]);
      setSearchUsers([]);
      setSearching(false);
      return;
    }

    const requestId = ++requestIdRef.current;
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const response = await chatApi.searchChats(query);
        if (requestId !== requestIdRef.current) return;
        if (response.success && response.data) {
          setSearchChats(response.data.chats ?? []);
          setSearchUsers(response.data.users ?? []);
          if (response.data.realtime) {
            await initChatPusher(response.data.realtime);
          }
        }
      } catch {
        if (requestId === requestIdRef.current) {
          dispatch(
            showToast({
              message: 'Unable to search chats.',
              type: 'error',
            }),
          );
        }
      } finally {
        if (requestId === requestIdRef.current) {
          setSearching(false);
        }
      }
    }, SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [dispatch, search]);

  const filteredChats = useMemo(() => {
    if (tab === 'unread') {
      return chats.filter(item => getUnreadCount(item) > 0);
    }
    return chats;
  }, [chats, tab]);

  const pinnedChats = useMemo(
    () => filteredChats.filter(isPinnedChat),
    [filteredChats],
  );

  const regularChats = useMemo(
    () => filteredChats.filter(item => !isPinnedChat(item)),
    [filteredChats],
  );

  const openChat = (
    chatId: number,
    title?: string,
    meta?: { initials?: string; color?: string; online?: boolean; kind?: string },
  ) => {
    if (selectionMode) {
      toggleSelected(chatId);
      return;
    }
    navigate('ChatThread', {
      chatId,
      title,
      initials: meta?.initials,
      color: meta?.color,
      online: meta?.online,
      kind: meta?.kind,
    });
  };

  const startChatWithUser = async (user: ChatSearchUser) => {
    if (creatingId != null) return;
    setCreatingId(user.id);
    try {
      const payload =
        user.is_dummy || user.id === 0
          ? ({ dummy: true } as const)
          : ({ employee_id: user.id } as const);
      const response = await chatApi.createChat(payload);
      if (response.success && response.data?.id != null) {
        if (response.data.realtime) {
          await initChatPusher(response.data.realtime);
        }
        openChat(response.data.id, response.data.title || user.name, {
          initials: response.data.initials || user.initials,
          color: response.data.color || user.color,
          kind: response.data.kind,
        });
      } else {
        dispatch(
          showToast({
            message: response.message || 'Unable to start chat.',
            type: 'error',
          }),
        );
      }
    } catch {
      dispatch(
        showToast({
          message: 'Something went wrong while creating chat.',
          type: 'error',
        }),
      );
    } finally {
      setCreatingId(null);
    }
  };

  const renderChatRow = (item: ChatListItem) => {
    const unreadCount = getUnreadCount(item);
    const hasUnread = unreadCount > 0;
    const isGroup = item.kind === 'group';
    const pinned = isPinnedChat(item);
    const selected = selectedIds.includes(item.id);

    return (
      <Pressable
        key={`chat-${item.id}`}
        style={({ pressed }) => [
          styles.chatRow,
          selected && styles.chatRowSelected,
          { opacity: pressed ? 0.72 : 1 },
        ]}
        onPress={() =>
          openChat(item.id, item.title, {
            initials: item.initials,
            color: item.color,
            online: item.online,
            kind: item.kind,
          })
        }
        onLongPress={() => {
          setActionChat(item);
        }}
        delayLongPress={350}
      >
        {selectionMode ? (
          <View
            style={[
              styles.selectionCheck,
              selected && styles.selectionCheckActive,
            ]}
          >
            {selected ? (
              <Icon family="Feather" name="check" size={14} color="#FFFFFF" />
            ) : null}
          </View>
        ) : null}

        <View style={styles.avatarWrap}>
          <View
            style={[
              styles.avatar,
              { backgroundColor: item.color || COLORS.PRIMARY },
            ]}
          >
            {isGroup ? (
              <Icon family="Feather" name="briefcase" size={20} color="#FFFFFF" />
            ) : (
              <Text style={styles.avatarText}>{item.initials || '?'}</Text>
            )}
          </View>
          {!isGroup ? (
            <View
              style={[
                styles.statusDot,
                item.online ? styles.statusOnline : styles.statusOffline,
              ]}
            />
          ) : null}
        </View>

        <View style={styles.chatBody}>
          <View style={styles.chatTopRow}>
            <Text style={styles.chatTitle} numberOfLines={1}>
              {item.title}
            </Text>
            {pinned ? (
              <Icon
                family="Ionicons"
                name="pin"
                size={14}
                color={COLORS.PRIMARY}
              />
            ) : null}
          </View>
          <Text
            style={[
              styles.chatPreview,
              hasUnread && styles.chatPreviewUnread,
            ]}
            numberOfLines={1}
          >
            {item.preview || 'No messages yet'}
          </Text>
        </View>

        <View style={styles.chatMeta}>
          <Text
            style={[styles.chatTime, hasUnread && styles.chatTimeUnread]}
          >
            {item.time || ''}
          </Text>
          {hasUnread ? (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadBadgeText}>
                {unreadCount > 99 ? '99+' : unreadCount}
              </Text>
            </View>
          ) : null}
        </View>
      </Pressable>
    );
  };

  const renderUserRow = (item: ChatSearchUser) => (
    <Pressable
      key={`user-${item.id}-${item.name}`}
      style={({ pressed }) => [styles.chatRow, { opacity: pressed ? 0.72 : 1 }]}
      onPress={() => startChatWithUser(item)}
      disabled={creatingId != null}
    >
      <View style={styles.avatarWrap}>
        <View
          style={[
            styles.avatar,
            { backgroundColor: item.color || COLORS.PRIMARY },
          ]}
        >
          <Text style={styles.avatarText}>{item.initials || '?'}</Text>
        </View>
      </View>
      <View style={styles.chatBody}>
        <Text style={styles.chatTitle} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.chatPreview} numberOfLines={1}>
          {item.role_label || item.role || (item.is_dummy ? 'Dummy' : 'Employee')}
        </Text>
      </View>
      {creatingId === item.id ? (
        <ActivityIndicator size="small" color={COLORS.PRIMARY} />
      ) : (
        <Icon family="Feather" name="message-circle" size={18} color="#0561B9" />
      )}
    </Pressable>
  );

  const listHeader = isSearching ? (
    <View>
      {searching ? (
        <ActivityIndicator
          style={{ marginVertical: 12 }}
          color={COLORS.PRIMARY}
        />
      ) : null}
      {searchChats.length ? (
        <>
          <Text style={styles.sectionLabel}>CHATS</Text>
          {searchChats.map(renderChatRow)}
        </>
      ) : null}
      {searchUsers.length ? (
        <>
          <Text style={styles.sectionLabel}>PEOPLE</Text>
          {searchUsers.map(renderUserRow)}
        </>
      ) : null}
      {!searching && !searchChats.length && !searchUsers.length ? (
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyText}>No results found.</Text>
        </View>
      ) : null}
    </View>
  ) : (
    <View>
      {pinnedChats.length ? (
        <>
          <Text style={styles.sectionLabel}>PINNED</Text>
          {pinnedChats.map(renderChatRow)}
        </>
      ) : null}
      {regularChats.length ? (
        <Text style={styles.sectionLabel}>ALL MESSAGES</Text>
      ) : null}
    </View>
  );

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <StatusBar backgroundColor={COLORS.BACKGROUND_COLOR} barStyle="dark-content" />
      <Header
        title="CRM Chat"
        leftIconType="back"
        onLeftPress={() => goBack()}
        rightIconName="create-outline"
        onRightPress={() => {
          searchInputRef.current?.focus();
        }}
      />
      <View style={styles.bottomShadow} />
      <View style={styles.container}>
      <View style={styles.searchWrap}>
        <View style={styles.searchBox}>
          <Icon
            family="Ionicons"
            name="search-outline"
            size={18}
            color={COLORS.GREY_400}
          />
          <TextInput
            ref={searchInputRef}
            style={styles.searchInput}
            placeholder="Search Message..."
            placeholderTextColor={COLORS.GREY_400}
            value={search}
            onChangeText={setSearch}
            returnKeyType="search"
            autoCorrect={false}
          />
          {search.length > 0 ? (
            <Pressable onPress={() => setSearch('')} hitSlop={8}>
              <Icon family="Feather" name="x" size={16} color={COLORS.GREY_400} />
            </Pressable>
          ) : null}
        </View>
      </View>

      {!isSearching ? (
        <View style={styles.tabsWrap}>
          {([
            { key: 'recent', label: 'Recent' },
            { key: 'unread', label: 'Unread' },
          ] as const).map(item => {
            const active = tab === item.key;
            return (
              <Pressable
                key={item.key}
                style={styles.tabItem}
                onPress={() => setTab(item.key)}
              >
                <Text
                  style={[styles.tabText, active && styles.tabTextActive]}
                >
                  {item.label}
                </Text>
                {active ? <View style={styles.tabUnderline} /> : null}
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {loading && !isSearching ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={COLORS.PRIMARY} />
        </View>
      ) : (
        <FlatList
          data={isSearching ? [] : regularChats}
          keyExtractor={item => String(item.id)}
          contentContainerStyle={styles.listContent}
          refreshControl={
            isSearching || selectionMode ? undefined : (
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => fetchChats('refresh')}
                colors={[COLORS.PRIMARY]}
              />
            )
          }
          ListHeaderComponent={listHeader}
          renderItem={({ item }) => renderChatRow(item)}
          ListEmptyComponent={
            isSearching || pinnedChats.length > 0 ? null : (
              <View style={styles.emptyWrap}>
                <Text style={styles.emptyText}>
                  {tab === 'unread'
                    ? 'No unread messages.'
                    : 'No chats yet. Search a person to start messaging.'}
                </Text>
              </View>
            )
          }
        />
      )}

      {selectionMode ? (
        <View style={styles.selectionBar}>
          <Text style={styles.selectionBarLabel}>
            {selectedIds.length} selected
          </Text>
          {selectedIds.length > 0 &&
          selectedIds.every(id => {
            const chat = chats.find(item => item.id === id);
            return chat ? isPinnedChat(chat) : false;
          }) ? (
            <Pressable
              style={styles.selectionBarBtn}
              disabled={pinBusy}
              onPress={() => runBulkPin(selectedIds, false)}
            >
              <Icon
                family="Ionicons"
                name="pin-outline"
                size={16}
                color={COLORS.PRIMARY}
              />
              <Text style={styles.selectionBarBtnText}>Unpin</Text>
            </Pressable>
          ) : (
            <Pressable
              style={styles.selectionBarBtn}
              disabled={pinBusy || !selectedIds.length}
              onPress={() => runBulkPin(selectedIds, true)}
            >
              <Icon
                family="Ionicons"
                name="pin"
                size={16}
                color={COLORS.PRIMARY}
              />
              <Text style={styles.selectionBarBtnText}>Pin</Text>
            </Pressable>
          )}
          <Pressable
            style={styles.selectionBarBtn}
            disabled={deleteBusy || !selectedIds.length}
            onPress={() => confirmDeleteChats(selectedIds)}
          >
            <Icon
              family="Feather"
              name="trash-2"
              size={16}
              color={COLORS.ERROR}
            />
            <Text
              style={[styles.selectionBarBtnText, { color: COLORS.ERROR }]}
            >
              Delete
            </Text>
          </Pressable>
          <Pressable style={styles.selectionBarBtn} onPress={clearSelection}>
            <Text style={styles.selectionBarBtnText}>Cancel</Text>
          </Pressable>
        </View>
      ) : null}
      </View>

      <Modal
        visible={Boolean(actionChat)}
        transparent
        animationType="fade"
        onRequestClose={() => setActionChat(null)}
      >
        <Pressable
          style={styles.actionSheetOverlay}
          onPress={() => setActionChat(null)}
        >
          <Pressable
            style={styles.actionSheetCard}
            onPress={e => e.stopPropagation()}
          >
            <View style={styles.actionSheetHandle} />
            <Text style={styles.actionSheetTitle} numberOfLines={1}>
              {actionChat?.title || 'Chat'}
            </Text>
            <Text style={styles.actionSheetSubtitle}>
              Choose an action
            </Text>

            {actionChat && isPinnedChat(actionChat) ? (
              <Pressable
                style={styles.actionSheetBtn}
                disabled={pinBusy}
                onPress={() => {
                  void runBulkPin([actionChat.id], false);
                }}
              >
                <Icon
                  family="Ionicons"
                  name="pin-outline"
                  size={18}
                  color={COLORS.PRIMARY}
                />
                <Text style={styles.actionSheetBtnText}>Unpin chat</Text>
              </Pressable>
            ) : (
              <Pressable
                style={styles.actionSheetBtn}
                disabled={pinBusy}
                onPress={() => {
                  if (!actionChat) return;
                  void runBulkPin([actionChat.id], true);
                }}
              >
                <Icon
                  family="Ionicons"
                  name="pin"
                  size={18}
                  color={COLORS.PRIMARY}
                />
                <Text style={styles.actionSheetBtnText}>Pin chat</Text>
              </Pressable>
            )}

            <Pressable
              style={styles.actionSheetBtn}
              onPress={() => {
                if (!actionChat) return;
                setSelectionMode(true);
                setSelectedIds([actionChat.id]);
                setActionChat(null);
              }}
            >
              <Icon
                family="Feather"
                name="check-square"
                size={18}
                color={COLORS.GREY_800}
              />
              <Text style={styles.actionSheetBtnText}>Select chats</Text>
            </Pressable>

            <Pressable
              style={styles.actionSheetBtn}
              disabled={deleteBusy}
              onPress={() => {
                if (!actionChat) return;
                const id = actionChat.id;
                setActionChat(null);
                confirmDeleteChats([id]);
              }}
            >
              <Icon
                family="Feather"
                name="trash-2"
                size={18}
                color={COLORS.ERROR}
              />
              <Text
                style={[styles.actionSheetBtnText, styles.actionSheetBtnDanger]}
              >
                Delete chat
              </Text>
            </Pressable>

            <Pressable
              style={styles.actionSheetCancel}
              onPress={() => setActionChat(null)}
            >
              <Text style={styles.actionSheetCancelText}>Cancel</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}
