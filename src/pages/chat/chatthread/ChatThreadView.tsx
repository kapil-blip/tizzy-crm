import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Linking,
  Modal,
  Platform,
  Pressable,
  StatusBar,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute } from '@react-navigation/native';
import {
  errorCodes,
  isErrorWithCode,
  pick,
  types,
} from '@react-native-documents/picker';

import Pdf from 'react-native-pdf';

import Header from '../../../components/Header';
import Icon from '../../../components/Icon';
import PdfViewer from '../../../components/PdfViewer';
import { goBack } from '../../../navigation/NavigationService';
import { chatApi } from '../../../services/apiservices/chatApi';
import type {
  ChatAttachmentUpload,
  ChatDeleteScope,
  ChatMessage,
  ChatRealtimeMe,
} from '../../../services/apiservices/chatApi';
import {
  initChatPusher,
  isChatDeleteEvent,
  subscribeChatChannel,
  unsubscribeChatChannel,
} from '../../../services/chat/pusherClient';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { showToast } from '../../../store/slices/viewSlice';
import { clearChatUnread } from '../../../store/slices/chatSlice';
import { COLORS } from '../../../assets/themes/colors';
import SendIcon from '../../../assets/images/send-icon.svg';
import styles from './ChatThreadStyle';

const MAX_ATTACHMENT_SIZE = 1 * 1024 * 1024;

const normalizeSenderType = (value?: string | null) =>
  (value || '').trim().toLowerCase();

const isOutgoingMessage = (
  message: ChatMessage,
  me?: ChatRealtimeMe | null,
  knownOutgoingIds?: Set<number>,
) => {
  if (message.mine === true) return true;
  if (knownOutgoingIds?.has(Number(message.id))) return true;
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

const initialsFromTitle = (value?: string | null) => {
  const parts = (value || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ''}${parts[1][0] || ''}`.toUpperCase();
};

const IMAGE_EXT_RE = /\.(jpe?g|png|gif|webp|bmp|heic)$/i;
const PDF_EXT_RE = /\.pdf$/i;

const attachmentProbe = (message: ChatMessage) =>
  `${message.attachment_name || ''} ${message.attachment_url || ''}`.trim();

const isImageAttachment = (message: ChatMessage) => {
  if (message.attachment_image === true) return true;
  return IMAGE_EXT_RE.test(attachmentProbe(message));
};

const isPdfAttachment = (message: ChatMessage) =>
  PDF_EXT_RE.test(attachmentProbe(message));

const isLocalImageUpload = (file: ChatAttachmentUpload | null) =>
  Boolean(file && (file.type.startsWith('image/') || IMAGE_EXT_RE.test(file.name)));

const isDeletedMessage = (message?: ChatMessage | null) =>
  Boolean(
    message &&
      (message.deleted || message.is_deleted || message.deleted_for_everyone),
  );

const getReplyParent = (message: ChatMessage): ChatMessage | null =>
  message.reply_to || message.replied_message || null;

const getMessagePreviewText = (message?: ChatMessage | null) => {
  if (!message) return 'Message';
  if (isDeletedMessage(message)) return 'This message was deleted';
  const text = (message.message || '').trim();
  if (text) return text;
  if (isImageAttachment(message)) return 'Photo';
  if (isPdfAttachment(message)) {
    return message.attachment_name || 'PDF';
  }
  if (message.attachment_url || message.attachment_name) {
    return message.attachment_name || 'Attachment';
  }
  return 'Message';
};

const getReplyAuthorLabel = (message: ChatMessage, chatTitle: string) => {
  if (message.mine) return 'You';
  return message.name || chatTitle || 'Contact';
};

type PreviewTarget = {
  url: string;
  name: string;
  kind: 'image' | 'pdf' | 'file';
};

function ChatPdfAttachmentCard({
  url,
  name,
  authToken,
  onPress,
  onLongPress,
}: {
  url: string;
  name: string;
  authToken?: string | null;
  onPress: () => void;
  onLongPress: () => void;
}) {
  const [thumbFailed, setThumbFailed] = useState(false);
  const [pageCount, setPageCount] = useState<number | null>(null);

  return (
    <Pressable
      style={styles.pdfCard}
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={350}
    >
      <View style={styles.pdfPreview}>
        {!thumbFailed ? (
          <Pdf
            source={{
              uri: url,
              cache: true,
              headers: {
                Accept: 'application/pdf',
                ...(authToken
                  ? { Authorization: `Bearer ${authToken}` }
                  : {}),
              },
            }}
            style={styles.pdfPreviewPdf}
            singlePage
            page={1}
            fitPolicy={2}
            spacing={0}
            trustAllCerts={false}
            onLoadComplete={pages => {
              if (typeof pages === 'number' && pages > 0) {
                setPageCount(pages);
              }
            }}
            onError={() => setThumbFailed(true)}
          />
        ) : (
          <View style={styles.pdfPreviewFallback}>
            <Icon
              family="Feather"
              name="file-text"
              size={36}
              color="#9CA3AF"
            />
          </View>
        )}
      </View>
      <View style={styles.pdfFooter}>
        <View style={styles.pdfBadge}>
          <View style={styles.pdfBadgeFold} />
          <Text style={styles.pdfBadgeText}>PDF</Text>
        </View>
        <View style={styles.pdfInfo}>
          <Text style={styles.pdfFileName} numberOfLines={1}>
            {name || 'Document.pdf'}
          </Text>
          <Text style={styles.pdfFileMeta} numberOfLines={1}>
            {pageCount != null ? `${pageCount} pages • PDF` : 'PDF'}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

export default function ChatThreadView() {
  const route = useRoute<any>();
  const chatId = route.params?.chatId as number | string;
  const initialTitle = (route.params?.title as string) || 'Chat';

  const dispatch = useAppDispatch();
  const authToken = useAppSelector(state => state.auth.token);
  const listRef = useRef<FlatList<ChatMessage>>(null);
  const channelRef = useRef<string | null>(null);
  const meRef = useRef<ChatRealtimeMe | null>(null);
  const outgoingIdsRef = useRef<Set<number>>(new Set());
  const pendingOutgoingRef = useRef<{
    text: string;
    attachmentName: string | null;
  } | null>(null);

  const [title, setTitle] = useState(initialTitle);
  const [initials, setInitials] = useState(
    (route.params?.initials as string) || initialsFromTitle(initialTitle),
  );
  const [avatarColor, setAvatarColor] = useState(
    (route.params?.color as string) || COLORS.PRIMARY,
  );
  const [online, setOnline] = useState(Boolean(route.params?.online));
  const [chatKind, setChatKind] = useState(
    (route.params?.kind as string) || '',
  );
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [draft, setDraft] = useState('');
  const [attachment, setAttachment] = useState<ChatAttachmentUpload | null>(
    null,
  );
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [deleting, setDeleting] = useState(false);
  const [replyingTo, setReplyingTo] = useState<ChatMessage | null>(null);
  const [actionMessage, setActionMessage] = useState<ChatMessage | null>(null);
  const [deleteScope, setDeleteScope] = useState<{
    ids: number[];
    allMine: boolean;
  } | null>(null);
  const [imagePreview, setImagePreview] = useState<PreviewTarget | null>(null);
  const [pdfPreview, setPdfPreview] = useState<PreviewTarget | null>(null);
  const inputRef = useRef<TextInput>(null);

  const canSend = Boolean(draft.trim() || attachment) && !sending;

  const clearMessageSelection = useCallback(() => {
    setSelectionMode(false);
    setSelectedIds([]);
  }, []);

  const toggleMessageSelected = useCallback((message: ChatMessage) => {
    setSelectedIds(prev =>
      prev.includes(message.id)
        ? prev.filter(id => id !== message.id)
        : [...prev, message.id],
    );
  }, []);

  const beginMessageSelection = useCallback((message: ChatMessage) => {
    setReplyingTo(null);
    setSelectionMode(true);
    setSelectedIds([message.id]);
  }, []);

  const startReply = useCallback((message: ChatMessage) => {
    if (isDeletedMessage(message)) {
      dispatch(
        showToast({
          message: 'Cannot reply to a deleted message.',
          type: 'error',
        }),
      );
      return;
    }
    clearMessageSelection();
    setReplyingTo(message);
    setTimeout(() => inputRef.current?.focus(), 50);
  }, [clearMessageSelection, dispatch]);

  const clearReply = useCallback(() => {
    setReplyingTo(null);
  }, []);

  const openMessageActions = useCallback(
    (message: ChatMessage) => {
      if (selectionMode) {
        toggleMessageSelected(message);
        return;
      }
      if (isDeletedMessage(message)) {
        setDeleteScope({
          ids: [message.id],
          allMine: Boolean(message.mine),
        });
        return;
      }
      setActionMessage(message);
    },
    [selectionMode, toggleMessageSelected],
  );

  const messagesById = useMemo(() => {
    const map = new Map<number, ChatMessage>();
    messages.forEach(item => {
      map.set(item.id, item);
    });
    return map;
  }, [messages]);

  const resolveReplyTarget = useCallback(
    (message: ChatMessage): ChatMessage | null => {
      const nested = getReplyParent(message);
      if (nested) return nested;
      if (message.reply_to_id != null) {
        return messagesById.get(Number(message.reply_to_id)) || null;
      }
      return null;
    },
    [messagesById],
  );

  // Oldest → newest for sorting; FlatList is inverted with newest-first so
  // the latest messages are visible immediately without scrolling from top.
  const sortedMessages = useMemo(() => {
    return [...messages].sort((a, b) => {
      const aTime = a.created_at ? Date.parse(a.created_at) : a.id;
      const bTime = b.created_at ? Date.parse(b.created_at) : b.id;
      return aTime - bTime;
    });
  }, [messages]);

  const displayMessages = useMemo(
    () => [...sortedMessages].reverse(),
    [sortedMessages],
  );

  const markMessageDeleted = useCallback(
    (messageId: number) => {
      if (!messageId) return;
      setMessages(prev =>
        prev.map(item =>
          item.id === messageId
            ? {
                ...item,
                deleted: true,
                is_deleted: true,
                deleted_for_everyone: true,
                message: null,
                attachment_url: null,
                attachment_name: null,
              }
            : item,
        ),
      );
      setSelectedIds(prev => prev.filter(id => id !== messageId));
    },
    [],
  );

  const appendMessage = useCallback(
    (message: ChatMessage, options?: { forceMine?: boolean }) => {
      const pending = pendingOutgoingRef.current;
      const matchesPending =
        Boolean(pending) &&
        (pending!.text
          ? (message.message || '').trim() === pending!.text
          : Boolean(
              pending!.attachmentName &&
                message.attachment_name === pending!.attachmentName,
            ));

      const mine =
        options?.forceMine === true ||
        matchesPending ||
        isOutgoingMessage(message, meRef.current, outgoingIdsRef.current);

      if (mine) {
        outgoingIdsRef.current.add(Number(message.id));
        if (matchesPending || options?.forceMine) {
          pendingOutgoingRef.current = null;
        }
      }

      const next = {
        ...message,
        mine,
      };
      setMessages(prev => {
        const existingIndex = prev.findIndex(item => item.id === next.id);
        if (existingIndex >= 0) {
          const existing = prev[existingIndex];
          const merged = {
            ...existing,
            ...next,
            mine: Boolean(existing.mine || next.mine),
          };
          if (
            existing.mine === merged.mine &&
            existing.message === merged.message
          ) {
            return prev;
          }
          const copy = [...prev];
          copy[existingIndex] = merged;
          return copy;
        }
        return [...prev, next];
      });
    },
    [],
  );

  const markChatAsRead = useCallback(async () => {
    if (chatId == null) return;
    dispatch(clearChatUnread(chatId));
    try {
      await chatApi.markChatRead(chatId);
    } catch {
      // Non-blocking: unread badge may remain until next list refresh.
    }
  }, [chatId, dispatch]);

  const loadChat = useCallback(async () => {
    if (chatId == null) return;
    setLoading(true);
    outgoingIdsRef.current.clear();
    pendingOutgoingRef.current = null;
    try {
      const response = await chatApi.getChatById(chatId);
      if (response.success && response.data) {
        const nextTitle = response.data.title || initialTitle;
        setTitle(nextTitle);
        setInitials(
          response.data.initials || initialsFromTitle(nextTitle),
        );
        setAvatarColor(response.data.color || COLORS.PRIMARY);
        if (typeof response.data.online === 'boolean') {
          setOnline(response.data.online);
        }
        if (response.data.kind) {
          setChatKind(response.data.kind);
        }

        const realtime = response.data.realtime;
        meRef.current = realtime?.me ?? null;
        setMessages(
          (response.data.messages ?? []).map(message => ({
            ...message,
            mine: isOutgoingMessage(message, meRef.current),
          })),
        );
        // Mark thread as read once messages are loaded.
        void markChatAsRead();
        console.log('[ChatThread] open chat realtime', {
          channel: realtime?.channel,
          event: realtime?.event,
          me: realtime?.me,
        });
        if (realtime) {
          const initReady = await initChatPusher(realtime);
          console.log('[ChatThread] initChatPusher ready', initReady);
          const channel = realtime.channel;
          console.log('[ChatThread] channel to subscribe', channel, realtime.event);
          if (channel) {
            if (channelRef.current && channelRef.current !== channel) {
              await unsubscribeChatChannel(channelRef.current);
            }
            channelRef.current = channel;
            await subscribeChatChannel(
              channel,
              [realtime.event || 'message.sent', realtime.delete_event].filter(
                Boolean,
              ) as string[],
              payload => {
                console.log('[ChatThread] realtime payload', payload);
                if (
                  payload.chat_id != null &&
                  String(payload.chat_id) !== String(chatId)
                ) {
                  console.log('[ChatThread] ignored — chat_id mismatch', {
                    payloadChatId: payload.chat_id,
                    chatId,
                  });
                  return;
                }

                const incoming = payload.message as ChatMessage | undefined;
                const deletedId = Number(
                  incoming?.id ??
                    payload.message_id ??
                    (payload as { id?: number }).id,
                );
                const looksDeleted =
                  isChatDeleteEvent(payload.eventName) ||
                  Boolean(
                    incoming?.deleted ||
                      incoming?.is_deleted ||
                      incoming?.deleted_for_everyone,
                  );

                if (looksDeleted && deletedId) {
                  markMessageDeleted(deletedId);
                  return;
                }

                if (!incoming?.id) {
                  console.log('[ChatThread] ignored — missing message.id', payload);
                  return;
                }

                appendMessage(incoming);
                const isMine = isOutgoingMessage(
                  incoming,
                  meRef.current,
                  outgoingIdsRef.current,
                );
                if (!isMine) {
                  void markChatAsRead();
                }
              },
            );
            console.log('[ChatThread] subscribeChatChannel finished');
          } else {
            console.log('[ChatThread] no channel in realtime config');
          }
        } else {
          console.log('[ChatThread] no realtime object in open chat response');
        }
      } else {
        dispatch(
          showToast({
            message: response.message || 'Unable to open chat.',
            type: 'error',
          }),
        );
      }
    } catch {
      dispatch(
        showToast({
          message: 'Something went wrong while opening chat.',
          type: 'error',
        }),
      );
    } finally {
      setLoading(false);
    }
  }, [
    appendMessage,
    chatId,
    dispatch,
    initialTitle,
    markChatAsRead,
    markMessageDeleted,
  ]);

  useEffect(() => {
    loadChat();
    return () => {
      if (channelRef.current) {
        unsubscribeChatChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [loadChat]);

  const pickAttachment = async () => {
    try {
      const [file] = await pick({
        allowMultiSelection: false,
        type: [types.images, types.pdf, types.doc, types.docx],
      });
      if (!file) return;
      if ((file.size ?? 0) > MAX_ATTACHMENT_SIZE) {
        dispatch(
          showToast({
            message: 'Attachment must be 1 MB or less.',
            type: 'error',
          }),
        );
        return;
      }
      setAttachment({
        uri: file.uri,
        name: file.name ?? 'attachment',
        type: file.type ?? 'application/octet-stream',
      });
    } catch (error) {
      if (isErrorWithCode(error) && error.code === errorCodes.OPERATION_CANCELED) {
        return;
      }
      dispatch(
        showToast({
          message: 'Unable to pick attachment.',
          type: 'error',
        }),
      );
    }
  };

  const deleteSelectedMessages = useCallback(
    async (messageIds: number[], scope: ChatDeleteScope) => {
      if (chatId == null || !messageIds.length || deleting) return;
      setDeleting(true);
      const previous = messages;
      // "me" removes from your view; "everyone" keeps a tombstone locally.
      if (scope === 'me') {
        setMessages(prev => prev.filter(item => !messageIds.includes(item.id)));
      } else {
        setMessages(prev =>
          prev.map(item =>
            messageIds.includes(item.id)
              ? {
                  ...item,
                  deleted: true,
                  is_deleted: true,
                  deleted_for_everyone: true,
                  message: null,
                  attachment_url: null,
                  attachment_name: null,
                }
              : item,
          ),
        );
      }
      clearMessageSelection();
      try {
        const response =
          messageIds.length === 1
            ? await chatApi.deleteMessage(chatId, messageIds[0], scope)
            : await chatApi.deleteMessages(chatId, messageIds, scope);
        if (!response.success) {
          setMessages(previous);
          dispatch(
            showToast({
              message: response.message || 'Unable to delete message(s).',
              type: 'error',
            }),
          );
        }
      } catch {
        setMessages(previous);
        dispatch(
          showToast({
            message: 'Something went wrong while deleting message(s).',
            type: 'error',
          }),
        );
      } finally {
        setDeleting(false);
      }
    },
    [chatId, clearMessageSelection, deleting, dispatch, messages],
  );

  const confirmDeleteSelected = useCallback(() => {
    if (!selectedIds.length) return;

    const selectedMessages = selectedIds
      .map(id => messages.find(item => item.id === id))
      .filter((item): item is ChatMessage => Boolean(item));
    const allMine =
      selectedMessages.length > 0 &&
      selectedMessages.every(item => Boolean(item.mine));

    setDeleteScope({ ids: selectedIds, allMine });
  }, [messages, selectedIds]);

  const openAttachment = useCallback(
    (message: ChatMessage) => {
      const url = message.attachment_url;
      if (!url) return;
      const name = message.attachment_name || 'Attachment';
      if (isImageAttachment(message)) {
        setImagePreview({ url, name, kind: 'image' });
        return;
      }
      if (isPdfAttachment(message)) {
        setPdfPreview({ url, name, kind: 'pdf' });
        return;
      }
      // Docs without an in-app viewer — still try the platform handler.
      void Linking.openURL(url).catch(() => {
        dispatch(
          showToast({
            message: 'Unable to open attachment.',
            type: 'error',
          }),
        );
      });
    },
    [dispatch],
  );

  const scrollToLatestMessage = useCallback(() => {
    requestAnimationFrame(() => {
      listRef.current?.scrollToOffset({
        offset: 0,
        animated: true,
      });
    });
  }, []);

  const handleSend = async () => {
    if (!canSend || chatId == null) return;
    const text = draft.trim();
    const attachmentName = attachment?.name ?? null;
    const replyTarget = replyingTo;
    pendingOutgoingRef.current = { text, attachmentName };
    setSending(true);
    try {
      const response = replyTarget
        ? await chatApi.replyMessage(chatId, {
            reply_to_id: replyTarget.id,
            message: text || undefined,
            attachment: attachment || undefined,
          })
        : await chatApi.sendMessage(chatId, {
            message: text || undefined,
            attachment: attachment || undefined,
          });
      if (response.success && response.data?.message) {
        // Always treat messages we just sent as mine so a faster Pusher echo
        // can't briefly render them on the left.
        const sent = response.data.message;
        appendMessage(
          {
            ...sent,
            reply_to_id: sent.reply_to_id ?? replyTarget?.id ?? null,
            reply_to:
              sent.reply_to ||
              sent.replied_message ||
              (replyTarget
                ? {
                    id: replyTarget.id,
                    name: replyTarget.name,
                    message: replyTarget.message,
                    attachment_name: replyTarget.attachment_name,
                    attachment_url: replyTarget.attachment_url,
                    attachment_image: replyTarget.attachment_image,
                    mine: replyTarget.mine,
                    deleted: replyTarget.deleted,
                    is_deleted: replyTarget.is_deleted,
                    deleted_for_everyone: replyTarget.deleted_for_everyone,
                  }
                : null),
          },
          { forceMine: true },
        );
        setDraft('');
        setAttachment(null);
        setReplyingTo(null);
        scrollToLatestMessage();
      } else {
        pendingOutgoingRef.current = null;
        dispatch(
          showToast({
            message: response.message || 'Unable to send message.',
            type: 'error',
          }),
        );
      }
    } catch {
      pendingOutgoingRef.current = null;
      dispatch(
        showToast({
          message: 'Something went wrong while sending message.',
          type: 'error',
        }),
      );
    } finally {
      setSending(false);
    }
  };

  const renderMessage = ({
    item,
    index,
  }: {
    item: ChatMessage;
    index: number;
  }) => {
    // displayMessages is newest-first; chronological previous is the next index.
    const chronologicalPrev = displayMessages[index + 1];
    const showDay = Boolean(
      item.day && item.day !== chronologicalPrev?.day,
    );
    const mine = Boolean(item.mine);
    const selected = selectedIds.includes(item.id);
    const isDeleted = Boolean(
      item.deleted || item.is_deleted || item.deleted_for_everyone,
    );
    const hasAttachment = Boolean(item.attachment_url);
    const imageAttachment = hasAttachment && isImageAttachment(item);
    const pdfAttachment = hasAttachment && isPdfAttachment(item);
    const messageText = (item.message || '').trim();
    const attachmentLabel = (item.attachment_name || '').trim();
    const caption =
      messageText &&
      !(
        hasAttachment &&
        (messageText === attachmentLabel ||
          IMAGE_EXT_RE.test(messageText) ||
          PDF_EXT_RE.test(messageText))
      )
        ? messageText
        : null;
    const replyTarget = resolveReplyTarget(item);

    return (
      <Pressable
        style={[styles.messageRow, selected && styles.messageRowSelected]}
        onLongPress={() => openMessageActions(item)}
        delayLongPress={350}
        onPress={() => {
          if (selectionMode) {
            toggleMessageSelected(item);
          }
        }}
      >
        {showDay ? <Text style={styles.dayLabel}>{item.day}</Text> : null}
        <View style={[styles.bubbleRow, mine && styles.bubbleRowMine]}>
          <View
            style={[
              styles.bubble,
              mine && styles.bubbleMine,
              !mine && styles.bubbleOther,
              isDeleted && styles.bubbleDeleted,
              imageAttachment && styles.bubbleMedia,
              pdfAttachment && styles.bubblePdf,
            ]}
          >
            {isDeleted ? (
              <Text
                style={[
                  styles.bubbleTextDeleted,
                  mine && styles.bubbleTextMine,
                ]}
              >
                {mine ? 'You deleted this message' : 'This message was deleted'}
              </Text>
            ) : (
              <>
                {!mine && item.name ? (
                  <Text style={styles.bubbleName}>{item.name}</Text>
                ) : null}
                {replyTarget ? (
                  <View
                    style={[styles.replyQuote, mine && styles.replyQuoteMine]}
                  >
                    <View
                      style={[
                        styles.replyQuoteBar,
                        replyTarget.mine
                          ? styles.replyQuoteBarAccentYou
                          : styles.replyQuoteBarAccentOther,
                      ]}
                    />
                    <View style={styles.replyQuoteBody}>
                      <Text
                        style={[
                          styles.replyQuoteAuthor,
                          replyTarget.mine
                            ? styles.replyQuoteAuthorYou
                            : styles.replyQuoteAuthorOther,
                          mine &&
                            (replyTarget.mine
                              ? styles.replyQuoteAuthorMineBubble
                              : styles.replyQuoteAuthorMineBubbleOther),
                        ]}
                        numberOfLines={1}
                      >
                        {getReplyAuthorLabel(replyTarget, title)}
                      </Text>
                      <Text
                        style={[
                          styles.replyQuoteText,
                          mine && styles.replyQuoteTextMine,
                        ]}
                        numberOfLines={2}
                      >
                        {getMessagePreviewText(replyTarget)}
                      </Text>
                    </View>
                  </View>
                ) : null}
                {caption ? (
                  <Text
                    style={[styles.bubbleText, mine && styles.bubbleTextMine]}
                  >
                    {caption}
                  </Text>
                ) : null}
                {imageAttachment ? (
                  <Pressable
                    onPress={() => {
                      if (selectionMode) {
                        toggleMessageSelected(item);
                        return;
                      }
                      openAttachment(item);
                    }}
                    onLongPress={() => openMessageActions(item)}
                  >
                    <Image
                      source={{
                        uri: item.attachment_url!,
                        headers: authToken
                          ? { Authorization: `Bearer ${authToken}` }
                          : undefined,
                      }}
                      style={styles.attachmentImage}
                      resizeMode="cover"
                    />
                  </Pressable>
                ) : null}
                {pdfAttachment ? (
                  <ChatPdfAttachmentCard
                    url={item.attachment_url!}
                    name={item.attachment_name || 'Document.pdf'}
                    authToken={authToken}
                    onPress={() => {
                      if (selectionMode) {
                        toggleMessageSelected(item);
                        return;
                      }
                      openAttachment(item);
                    }}
                    onLongPress={() => openMessageActions(item)}
                  />
                ) : null}
                {hasAttachment && !imageAttachment && !pdfAttachment ? (
                  <Pressable
                    style={[
                      styles.attachmentFileCard,
                      mine && styles.attachmentFileCardMine,
                    ]}
                    onPress={() => {
                      if (selectionMode) {
                        toggleMessageSelected(item);
                        return;
                      }
                      openAttachment(item);
                    }}
                    onLongPress={() => openMessageActions(item)}
                  >
                    <View
                      style={[
                        styles.attachmentFileIconWrap,
                        mine && styles.attachmentFileIconWrapMine,
                      ]}
                    >
                      <Icon
                        family="Feather"
                        name="paperclip"
                        size={16}
                        color={mine ? '#FFFFFF' : '#0561B9'}
                      />
                    </View>
                    <View style={styles.attachmentFileTextCol}>
                      <Text
                        style={[
                          styles.attachmentFileName,
                          mine && styles.attachmentFileNameMine,
                        ]}
                        numberOfLines={2}
                      >
                        {item.attachment_name || 'Attachment'}
                      </Text>
                      <Text
                        style={[
                          styles.attachmentFileMeta,
                          mine && styles.attachmentFileMetaMine,
                        ]}
                      >
                        Tap to open
                      </Text>
                    </View>
                  </Pressable>
                ) : null}
              </>
            )}
            <Text
              style={[styles.bubbleMeta, mine && styles.bubbleMetaMine]}
            >
              {item.clock || item.time || ''}
            </Text>
          </View>
        </View>
      </Pressable>
    );
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <StatusBar backgroundColor="#FFFFFF" barStyle="dark-content" />
      <Header
        title={selectionMode ? `${selectedIds.length} selected` : title}
        titleContent={
          selectionMode ? (
            <Text style={styles.headerSelectionTitle} numberOfLines={1}>
              {selectedIds.length} selected
            </Text>
          ) : (
            <View style={styles.headerIdentity}>
              <View style={styles.headerAvatarWrap}>
                <View
                  style={[
                    styles.headerAvatar,
                    { backgroundColor: avatarColor || COLORS.PRIMARY },
                  ]}
                >
                  {chatKind === 'lead' ? (
                    <Icon
                      family="Feather"
                      name="briefcase"
                      size={16}
                      color="#FFFFFF"
                    />
                  ) : (
                    <Text style={styles.headerAvatarText}>
                      {initials || '?'}
                    </Text>
                  )}
                </View>
                {online ? <View style={styles.headerStatusDot} /> : null}
              </View>
              <View style={styles.headerTextCol}>
                <Text style={styles.headerTitle} numberOfLines={1}>
                  {title}
                </Text>
                {online ? (
                  <Text style={styles.headerSubtitle} numberOfLines={1}>
                    Online
                  </Text>
                ) : null}
              </View>
            </View>
          )
        }
        leftIconType="back"
        onLeftPress={() => {
          if (selectionMode) {
            clearMessageSelection();
            return;
          }
          goBack();
        }}
        rightIconName={selectionMode ? 'trash-outline' : undefined}
        hideRightIcon={!selectionMode}
        onRightPress={
          selectionMode
            ? () => {
                if (!deleting && selectedIds.length) {
                  confirmDeleteSelected();
                }
              }
            : undefined
        }
      />
      <View style={styles.bottomShadow} />

      <KeyboardAvoidingView
        style={{ flex: 1}}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
      >
        {loading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="large" color={COLORS.PRIMARY} />
          </View>
        ) : (
          <FlatList
            ref={listRef}
            data={displayMessages}
            inverted
            keyExtractor={item => String(item.id)}
            contentContainerStyle={styles.messagesContent}
            renderItem={renderMessage}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              <View style={styles.emptyWrap}>
                <Text style={styles.emptyText}>No messages yet.</Text>
              </View>
            }
          />
        )}

        {selectionMode ? (
          <View
            style={[
              styles.selectionBar,
              { paddingBottom: Platform.OS === 'ios' ? 10 : 8 },
            ]}
          >
            <Text style={styles.selectionCount}>
              {selectedIds.length} selected
            </Text>
            <Pressable
              style={styles.selectionCancelBtn}
              onPress={clearMessageSelection}
            >
              <Text style={styles.selectionCancelText}>Cancel</Text>
            </Pressable>
            {selectedIds.length === 1 ? (
              <Pressable
                style={styles.selectionCancelBtn}
                onPress={() => {
                  const target = messages.find(
                    item => item.id === selectedIds[0],
                  );
                  if (target) startReply(target);
                }}
              >
                <Text style={styles.selectionCancelText}>Reply</Text>
              </Pressable>
            ) : null}
            <Pressable
              style={[
                styles.selectionDeleteBtn,
                (!selectedIds.length || deleting) &&
                  styles.selectionDeleteBtnDisabled,
              ]}
              onPress={confirmDeleteSelected}
              disabled={!selectedIds.length || deleting}
            >
              {deleting ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Icon family="Feather" name="trash-2" size={18} color="#FFFFFF" />
              )}
            </Pressable>
          </View>
        ) : (
          <>
            {replyingTo ? (
              <View style={styles.composerReply}>
                <View
                  style={[
                    styles.composerReplyBar,
                    replyingTo.mine
                      ? styles.replyQuoteBarAccentYou
                      : styles.replyQuoteBarAccentOther,
                  ]}
                />
                <View style={styles.composerReplyBody}>
                  <Text
                    style={[
                      styles.composerReplyAuthor,
                      replyingTo.mine
                        ? styles.replyQuoteAuthorYou
                        : styles.replyQuoteAuthorOther,
                    ]}
                    numberOfLines={1}
                  >
                    {getReplyAuthorLabel(replyingTo, title)}
                  </Text>
                  <Text style={styles.composerReplyText} numberOfLines={2}>
                    {getMessagePreviewText(replyingTo)}
                  </Text>
                </View>
                <Pressable
                  style={styles.composerReplyClose}
                  onPress={clearReply}
                  hitSlop={8}
                >
                  <Icon
                    family="Feather"
                    name="x"
                    size={16}
                    color={COLORS.GREY_500}
                  />
                </Pressable>
              </View>
            ) : null}

            {attachment ? (
              <View style={styles.composerPreview}>
                {isLocalImageUpload(attachment) ? (
                  <Image
                    source={{ uri: attachment.uri }}
                    style={styles.composerPreviewImage}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={styles.attachmentFileIconWrap}>
                    <Icon
                      family="Feather"
                      name="paperclip"
                      size={16}
                      color="#0561B9"
                    />
                  </View>
                )}
                <Text style={styles.composerPreviewName} numberOfLines={1}>
                  {attachment.name}
                </Text>
                <Pressable onPress={() => setAttachment(null)} hitSlop={8}>
                  <Icon
                    family="Feather"
                    name="x"
                    size={16}
                    color={COLORS.GREY_500}
                  />
                </Pressable>
              </View>
            ) : null}

            <View
              style={[
                styles.composer,
                { paddingBottom: Platform.OS === 'ios' ? 10 : 8 },
              ]}
            >
              <Pressable style={styles.attachBtn} onPress={pickAttachment}>
                <Icon
                  family="Feather"
                  name="paperclip"
                  size={18}
                  color="#0561B9"
                />
              </Pressable>
              <TextInput
                ref={inputRef}
                style={styles.inputBox}
                value={draft}
                onChangeText={setDraft}
                placeholder={
                  replyingTo ? 'Type a reply' : 'Type a message'
                }
                placeholderTextColor={COLORS.GREY_400}
                multiline
                editable={true}
              />
              <Pressable
                style={[styles.sendBtn, !canSend && styles.sendBtnDisabled]}
                onPress={handleSend}
                disabled={!canSend}
              >
                {sending ? (
                  <ActivityIndicator size="small" color="#0050CB" />
                ) : (
                  <SendIcon width={40} height={38} />
                )}
              </Pressable>
            </View>
          </>
        )}
      </KeyboardAvoidingView>

      <Modal
        visible={Boolean(imagePreview)}
        animationType="fade"
        onRequestClose={() => setImagePreview(null)}
      >
        <SafeAreaView style={styles.imageViewerRoot} edges={['top']}>
          <View style={styles.imageViewerHeader}>
            <Text style={styles.imageViewerTitle} numberOfLines={1}>
              {imagePreview?.name || 'Image'}
            </Text>
            <Pressable
              style={styles.imageViewerCloseBtn}
              onPress={() => setImagePreview(null)}
              hitSlop={8}
            >
              <Icon family="Feather" name="x" size={24} color="#FFFFFF" />
            </Pressable>
          </View>
          <View style={styles.imageViewerBody}>
            {imagePreview ? (
              <Image
                source={{
                  uri: imagePreview.url,
                  headers: authToken
                    ? { Authorization: `Bearer ${authToken}` }
                    : undefined,
                }}
                style={styles.imageViewerImage}
                resizeMode="contain"
              />
            ) : null}
          </View>
        </SafeAreaView>
      </Modal>

      <PdfViewer
        mode="fullscreen"
        visible={Boolean(pdfPreview)}
        onClose={() => setPdfPreview(null)}
        title={pdfPreview?.name || 'PDF'}
        source={
          pdfPreview
            ? {
                uri: pdfPreview.url,
                cache: true,
                headers: {
                  Accept: 'application/pdf',
                  ...(authToken
                    ? { Authorization: `Bearer ${authToken}` }
                    : {}),
                },
              }
            : undefined
        }
        onError={() => {
          dispatch(
            showToast({
              message: 'Unable to load PDF.',
              type: 'error',
            }),
          );
        }}
      />

      <Modal
        visible={Boolean(actionMessage)}
        transparent
        animationType="fade"
        onRequestClose={() => setActionMessage(null)}
      >
        <Pressable
          style={styles.actionSheetOverlay}
          onPress={() => setActionMessage(null)}
        >
          <Pressable
            style={styles.actionSheetCard}
            onPress={e => e.stopPropagation()}
          >
            <View style={styles.actionSheetHandle} />
            <Text style={styles.actionSheetTitle}>Message</Text>
            <Text style={styles.actionSheetSubtitle}>Choose an action</Text>

            <Pressable
              style={styles.actionSheetBtn}
              onPress={() => {
                if (!actionMessage) return;
                const target = actionMessage;
                setActionMessage(null);
                startReply(target);
              }}
            >
              <Icon
                family="Feather"
                name="corner-up-left"
                size={18}
                color={COLORS.PRIMARY}
              />
              <Text style={styles.actionSheetBtnText}>Reply</Text>
            </Pressable>

            <Pressable
              style={styles.actionSheetBtn}
              onPress={() => {
                if (!actionMessage) return;
                const target = actionMessage;
                setActionMessage(null);
                beginMessageSelection(target);
              }}
            >
              <Icon
                family="Feather"
                name="check-square"
                size={18}
                color={COLORS.GREY_800}
              />
              <Text style={styles.actionSheetBtnText}>Select</Text>
            </Pressable>

            <Pressable
              style={styles.actionSheetBtn}
              onPress={() => {
                if (!actionMessage) return;
                const target = actionMessage;
                setActionMessage(null);
                setDeleteScope({
                  ids: [target.id],
                  allMine: Boolean(target.mine),
                });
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
                Delete
              </Text>
            </Pressable>

            <Pressable
              style={styles.actionSheetCancel}
              onPress={() => setActionMessage(null)}
            >
              <Text style={styles.actionSheetCancelText}>Cancel</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      <Modal
        visible={Boolean(deleteScope)}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteScope(null)}
      >
        <Pressable
          style={styles.actionSheetOverlay}
          onPress={() => setDeleteScope(null)}
        >
          <Pressable
            style={styles.actionSheetCard}
            onPress={e => e.stopPropagation()}
          >
            <View style={styles.actionSheetHandle} />
            <Text style={styles.actionSheetTitle}>
              {deleteScope && deleteScope.ids.length > 1
                ? 'Delete messages'
                : 'Delete message'}
            </Text>
            <Text style={styles.actionSheetSubtitle}>
              {deleteScope?.allMine
                ? 'Choose how you want to delete.'
                : 'Selected messages include received ones, so they can only be deleted for you.'}
            </Text>

            <Pressable
              style={styles.actionSheetBtn}
              disabled={deleting}
              onPress={() => {
                if (!deleteScope) return;
                const ids = deleteScope.ids;
                setDeleteScope(null);
                void deleteSelectedMessages(ids, 'me');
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
                Delete for me
              </Text>
            </Pressable>

            {deleteScope?.allMine ? (
              <Pressable
                style={styles.actionSheetBtn}
                disabled={deleting}
                onPress={() => {
                  if (!deleteScope) return;
                  const ids = deleteScope.ids;
                  setDeleteScope(null);
                  void deleteSelectedMessages(ids, 'everyone');
                }}
              >
                <Icon
                  family="Feather"
                  name="trash-2"
                  size={18}
                  color={COLORS.ERROR}
                />
                <Text
                  style={[
                    styles.actionSheetBtnText,
                    styles.actionSheetBtnDanger,
                  ]}
                >
                  Delete for everyone
                </Text>
              </Pressable>
            ) : null}

            <Pressable
              style={styles.actionSheetCancel}
              onPress={() => setDeleteScope(null)}
            >
              <Text style={styles.actionSheetCancelText}>Cancel</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}
