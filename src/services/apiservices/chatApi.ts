import { apiClient, buildQuery } from './api';

export type ChatRealtimeMe = {
  id: number | string;
  type: string;
};

export type ChatRealtimeConfig = {
  mode?: string;
  driver?: string;
  key?: string;
  cluster?: string;
  force_tls?: boolean;
  auth_endpoint_api?: string;
  event?: string;
  /** Optional delete broadcast name; defaults include message.deleted */
  delete_event?: string;
  channel?: string;
  me?: ChatRealtimeMe | null;
};

export type ChatListItem = {
  id: number;
  title: string;
  kind: string;
  employee_id?: number | null;
  lead_id?: number | null;
  initials?: string;
  color?: string;
  preview?: string | null;
  time?: string | null;
  unread?: boolean;
  unread_count?: number | null;
  pinned?: boolean;
  online?: boolean;
  /** Optional Pusher channel; defaults to private-crm.chat.{id} */
  channel?: string;
};

export type ChatSearchUser = {
  id: number;
  name: string;
  role?: string | null;
  role_label?: string | null;
  email?: string | null;
  is_dummy?: boolean;
  initials?: string;
  color?: string;
};

export type ChatMessage = {
  id: number;
  sender_type?: string | null;
  sender_id?: number | null;
  name?: string | null;
  message?: string | null;
  attachment_url?: string | null;
  attachment_name?: string | null;
  attachment_image?: boolean;
  time?: string | null;
  day?: string | null;
  clock?: string | null;
  mine?: boolean;
  created_at?: string | null;
  deleted?: boolean;
  is_deleted?: boolean;
  deleted_for_everyone?: boolean;
  /** Id of the message this one replies to */
  reply_to_id?: number | null;
  /** Nested parent when API includes it */
  reply_to?: ChatMessage | null;
  replied_message?: ChatMessage | null;
};

export type ChatDetail = {
  id: number;
  lead_id?: number | null;
  employee_id?: number | null;
  title: string;
  initials?: string;
  color?: string;
  kind?: string;
  online?: boolean;
  messages: ChatMessage[];
  realtime?: ChatRealtimeConfig;
};

export type ChatListData = {
  chats: ChatListItem[];
  realtime?: ChatRealtimeConfig;
};

export type ChatSearchData = {
  q: string;
  chats: ChatListItem[];
  users: ChatSearchUser[];
  realtime?: ChatRealtimeConfig;
};

export type CreateChatPayload =
  | { employee_id: number }
  | { lead_id: number }
  | { dummy: true };

export type SendMessageResponseData = {
  message: ChatMessage;
  chat?: Partial<ChatDetail>;
  realtime?: ChatRealtimeConfig;
};

export type ChatAttachmentUpload = {
  uri: string;
  name: string;
  type: string;
};

/** Delete visibility: "me" (default) or "everyone". */
export type ChatDeleteScope = 'me' | 'everyone';

export const chatApi = {
  getChats: () => apiClient.get<ChatListData>('/chat'),

  searchChats: (q: string, limit = 20) =>
    apiClient.get<ChatSearchData>(
      `/chat/search${buildQuery({ q: q.trim(), limit })}`,
    ),

  createChat: (payload: CreateChatPayload) =>
    apiClient.post<ChatDetail>('/chat/create', payload),

  getChatById: (chatId: number | string) =>
    apiClient.get<ChatDetail>(
      `/chat/${encodeURIComponent(String(chatId))}`,
    ),

  markChatRead: (chatId: number | string) =>
    apiClient.post<unknown>(
      `/chat/${encodeURIComponent(String(chatId))}/read`,
    ),

  /** Single pin — POST /chat/{id}/pin */
  pinChat: (chatId: number | string) =>
    apiClient.post<unknown>(
      `/chat/${encodeURIComponent(String(chatId))}/pin`,
    ),

  /** Single unpin — DELETE /chat/{id}/pin */
  unpinChat: (chatId: number | string) =>
    apiClient.delete<unknown>(
      `/chat/${encodeURIComponent(String(chatId))}/pin`,
    ),

  /** Bulk pin — POST /chat/pin { chat_ids } */
  pinChats: (chatIds: Array<number | string>) =>
    apiClient.post<unknown>('/chat/pin', {
      chat_ids: chatIds.map(Number),
    }),

  /** Bulk unpin — POST /chat/unpin { chat_ids } */
  unpinChats: (chatIds: Array<number | string>) =>
    apiClient.post<unknown>('/chat/unpin', {
      chat_ids: chatIds.map(Number),
    }),

  /** Single message delete — POST /chat/{chatId}/messages/{messageId}/delete */
  deleteMessage: (
    chatId: number | string,
    messageId: number | string,
    scope: ChatDeleteScope = 'me',
  ) =>
    apiClient.post<unknown>(
      `/chat/${encodeURIComponent(String(chatId))}/messages/${encodeURIComponent(String(messageId))}/delete`,
      { scope },
    ),

  /** Bulk message delete — POST /chat/{chatId}/messages/delete */
  deleteMessages: (
    chatId: number | string,
    messageIds: Array<number | string>,
    scope: ChatDeleteScope = 'me',
  ) =>
    apiClient.post<unknown>(
      `/chat/${encodeURIComponent(String(chatId))}/messages/delete`,
      {
        message_ids: messageIds.map(Number),
        scope,
      },
    ),

  /** Single chat delete — POST /chat/{chatId}/delete (no scope body) */
  deleteChat: (chatId: number | string) =>
    apiClient.post<unknown>(
      `/chat/${encodeURIComponent(String(chatId))}/delete`,
    ),

  /** Bulk chat delete — POST /chat/delete (chat_ids only, no scope) */
  deleteChats: (chatIds: Array<number | string>) =>
    apiClient.post<unknown>('/chat/delete', {
      chat_ids: chatIds.map(Number),
    }),

  sendMessage: (
    chatId: number | string,
    payload: { message?: string; attachment?: ChatAttachmentUpload },
  ) => {
    const hasAttachment = Boolean(payload.attachment);
    if (!hasAttachment) {
      return apiClient.post<SendMessageResponseData>(
        `/chat/${encodeURIComponent(String(chatId))}/message`,
        { message: payload.message ?? '' },
      );
    }

    const formData = new FormData();
    if (payload.message?.trim()) {
      formData.append('message', payload.message.trim());
    }
    formData.append('attachment', {
      uri: payload.attachment!.uri,
      name: payload.attachment!.name,
      type: payload.attachment!.type,
    } as any);

    return apiClient.post<SendMessageResponseData>(
      `/chat/${encodeURIComponent(String(chatId))}/message`,
      formData,
    );
  },

  /** Reply — POST /chat/{chatId}/reply { message, reply_to_id } (multipart OK) */
  replyMessage: (
    chatId: number | string,
    payload: {
      reply_to_id: number | string;
      message?: string;
      attachment?: ChatAttachmentUpload;
    },
  ) => {
    const hasAttachment = Boolean(payload.attachment);
    if (!hasAttachment) {
      return apiClient.post<SendMessageResponseData>(
        `/chat/${encodeURIComponent(String(chatId))}/reply`,
        {
          message: payload.message ?? '',
          reply_to_id: Number(payload.reply_to_id),
        },
      );
    }

    const formData = new FormData();
    formData.append('reply_to_id', String(Number(payload.reply_to_id)));
    if (payload.message?.trim()) {
      formData.append('message', payload.message.trim());
    }
    formData.append('attachment', {
      uri: payload.attachment!.uri,
      name: payload.attachment!.name,
      type: payload.attachment!.type,
    } as any);

    return apiClient.post<SendMessageResponseData>(
      `/chat/${encodeURIComponent(String(chatId))}/reply`,
      formData,
    );
  },
};
