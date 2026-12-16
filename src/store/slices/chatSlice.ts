import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { ChatListItem } from '../../services/apiservices/chatApi';

type ChatState = {
  unreadCount: number;
  /** chatId -> unread message count (keeps realtime totals when API only sends unread:true) */
  perChatUnread: Record<string, number>;
};

const initialState: ChatState = {
  unreadCount: 0,
  perChatUnread: {},
};

const sumPerChat = (perChat: Record<string, number>) =>
  Object.values(perChat).reduce((sum, value) => sum + Math.max(0, value), 0);

export const getChatItemUnreadCount = (
  item: ChatListItem,
  fallbackPerChat?: Record<string, number>,
) => {
  if (typeof item.unread_count === 'number' && item.unread_count >= 0) {
    return item.unread_count;
  }
  const tracked = fallbackPerChat?.[String(item.id)];
  if (typeof tracked === 'number' && tracked > 0) {
    return tracked;
  }
  return item.unread ? 1 : 0;
};

export const getTotalChatUnreadCount = (
  chats: ChatListItem[],
  fallbackPerChat?: Record<string, number>,
) =>
  chats.reduce(
    (sum, item) => sum + getChatItemUnreadCount(item, fallbackPerChat),
    0,
  );

/** Merge API chat list with previously tracked realtime unread counts. */
export const mergeChatsUnreadState = (
  chats: ChatListItem[],
  previousPerChat: Record<string, number> = {},
) => {
  const perChatUnread: Record<string, number> = {};

  chats.forEach(chat => {
    const key = String(chat.id);
    if (typeof chat.unread_count === 'number') {
      if (chat.unread_count > 0) {
        perChatUnread[key] = chat.unread_count;
      }
      return;
    }
    if (chat.unread) {
      // API flag only — preserve higher realtime count instead of collapsing to 1.
      perChatUnread[key] = Math.max(previousPerChat[key] || 0, 1);
    }
  });

  const chatsWithUnread = chats.map(chat => {
    const key = String(chat.id);
    const count = perChatUnread[key] || 0;
    return {
      ...chat,
      unread: count > 0,
      unread_count: count,
    };
  });

  return {
    chats: chatsWithUnread,
    perChatUnread,
    unreadCount: sumPerChat(perChatUnread),
  };
};

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setChatUnreadCount: (state, action: PayloadAction<number>) => {
      state.unreadCount = Math.max(0, action.payload);
    },
    syncChatsUnread: (
      state,
      action: PayloadAction<{
        perChatUnread: Record<string, number>;
        unreadCount: number;
      }>,
    ) => {
      state.perChatUnread = action.payload.perChatUnread;
      state.unreadCount = Math.max(0, action.payload.unreadCount);
    },
    incrementChatUnreadCount: (
      state,
      action: PayloadAction<{ chatId?: number | string; by?: number } | number | undefined>,
    ) => {
      const payload = action.payload;
      const by =
        typeof payload === 'number'
          ? payload
          : typeof payload === 'object' && payload
            ? payload.by ?? 1
            : 1;
      const chatId =
        typeof payload === 'object' && payload
          ? payload.chatId
          : undefined;

      if (chatId != null) {
        const key = String(chatId);
        state.perChatUnread[key] = Math.max(
          0,
          (state.perChatUnread[key] || 0) + by,
        );
        state.unreadCount = sumPerChat(state.perChatUnread);
        return;
      }

      state.unreadCount = Math.max(0, state.unreadCount + by);
    },
    clearChatUnread: (state, action: PayloadAction<number | string>) => {
      const key = String(action.payload);
      delete state.perChatUnread[key];
      state.unreadCount = sumPerChat(state.perChatUnread);
    },
    clearChatUnreadCount: state => {
      state.unreadCount = 0;
      state.perChatUnread = {};
    },
  },
});

export const {
  setChatUnreadCount,
  syncChatsUnread,
  incrementChatUnreadCount,
  clearChatUnread,
  clearChatUnreadCount,
} = chatSlice.actions;

export default chatSlice.reducer;
