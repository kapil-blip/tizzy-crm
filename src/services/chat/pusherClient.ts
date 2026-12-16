import { Pusher, type PusherEvent } from '@pusher/pusher-websocket-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { API_HOST, apiClient } from '../apiservices/api';
import type { ChatRealtimeConfig } from '../apiservices/chatApi';

const CHAT_REALTIME_KEY = 'com.tizzycrm.chat.realtime';
const LOG_PREFIX = '[ChatPusher]';

export type ChatRealtimePayload = {
  chat_id?: number;
  message_id?: number;
  message?: Record<string, unknown>;
  eventName?: string;
};

type MessageHandler = (payload: ChatRealtimePayload) => void;

const DEFAULT_DELETE_EVENTS = [
  'message.deleted',
  'message.deleted.everyone',
];

export const isChatDeleteEvent = (eventName?: string | null) => {
  const name = (eventName || '').replace(/^\./, '').toLowerCase();
  if (!name) return false;
  return (
    DEFAULT_DELETE_EVENTS.includes(name) ||
    name.includes('message.deleted') ||
    name.endsWith('.deleted')
  );
};

const resolveChannelEvents = (
  eventName?: string | string[],
  deleteEvent?: string | null,
) => {
  const base = Array.isArray(eventName)
    ? eventName
    : [eventName || 'message.sent'];
  const extras = [
    ...DEFAULT_DELETE_EVENTS,
    ...(deleteEvent ? [deleteEvent] : []),
    ...(currentConfig?.delete_event ? [currentConfig.delete_event] : []),
  ];
  return Array.from(
    new Set(
      [...base, ...extras]
        .map(name => (name || '').replace(/^\./, '').trim())
        .filter(Boolean),
    ),
  );
};

const subscribedChannels = new Set<string>();
let initializedKey: string | null = null;
let currentConfig: ChatRealtimeConfig | null = null;

const log = (...args: unknown[]) => {
  console.log(LOG_PREFIX, ...args);
};

const logError = (...args: unknown[]) => {
  console.log(LOG_PREFIX, 'ERROR', ...args);
};

export const saveChatRealtimeConfig = async (
  config?: ChatRealtimeConfig | null,
) => {
  if (!config?.key || !config?.cluster) {
    // log('saveChatRealtimeConfig skipped — missing key/cluster', config);
    await AsyncStorage.removeItem(CHAT_REALTIME_KEY);
    currentConfig = null;
    return;
  }
  currentConfig = config;
  await AsyncStorage.setItem(CHAT_REALTIME_KEY, JSON.stringify(config));
  // log('saveChatRealtimeConfig saved', {
  //   key: config.key,
  //   cluster: config.cluster,
  //   auth_endpoint_api: config.auth_endpoint_api,
  //   event: config.event,
  //   channel: config.channel,
  //   me: config.me,
  // });
};

export const loadChatRealtimeConfig =
  async (): Promise<ChatRealtimeConfig | null> => {
    if (currentConfig) {
      // log('loadChatRealtimeConfig from memory');
      return currentConfig;
    }
    try {
      const raw = await AsyncStorage.getItem(CHAT_REALTIME_KEY);
      if (!raw) {
        // log('loadChatRealtimeConfig — no stored config');
        return null;
      }
      currentConfig = JSON.parse(raw) as ChatRealtimeConfig;
      // log('loadChatRealtimeConfig from storage', {
      //   key: currentConfig?.key,
      //   cluster: currentConfig?.cluster,
      // });
      return currentConfig;
    } catch (error) {
      // logError('loadChatRealtimeConfig failed', error);
      return null;
    }
  };

const authorizeChannel = async (channelName: string, socketId: string) => {
  const config = currentConfig ?? (await loadChatRealtimeConfig());
  const endpoint =
    config?.auth_endpoint_api ||
    `${API_HOST}/api/crm/chat/broadcasting/auth`;

  // log('onAuthorizer called', { channelName, socketId, endpoint });

  const token = await apiClient.getToken();
  // log('onAuthorizer token present', Boolean(token));

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        socket_id: socketId,
        channel_name: channelName,
      }),
    });

    const responseText = await response.text();
    log('onAuthorizer response', {
      status: response.status,
      ok: response.ok,
      body: responseText,
    });

    if (!response.ok) {
      throw new Error(`Pusher auth failed (${response.status}): ${responseText}`);
    }

    const data = JSON.parse(responseText);
    // log('onAuthorizer parsed auth keys', Object.keys(data || {}));
    return data;
  } catch (error) {
    logError('onAuthorizer failed', error);
    throw error;
  }
};

export const initChatPusher = async (config?: ChatRealtimeConfig | null) => {
  // log('initChatPusher called with', {
  //   hasArg: Boolean(config),
  //   key: config?.key,
  //   cluster: config?.cluster,
  //   channel: config?.channel,
  //   event: config?.event,
  // });

  const nextConfig = config ?? (await loadChatRealtimeConfig());
  if (!nextConfig?.key || !nextConfig?.cluster) {
    // logError('initChatPusher aborted — missing key/cluster', nextConfig);
    return false;
  }

  await saveChatRealtimeConfig(nextConfig);

  const pusher = Pusher.getInstance();
  const identity = `${nextConfig.key}:${nextConfig.cluster}`;
  // log('initChatPusher identity', {
  //   identity,
  //   alreadyInitialized: initializedKey === identity,
  //   connectionState: pusher.connectionState,
  // });

  if (initializedKey !== identity) {
    // log('initChatPusher running pusher.init');
    await pusher.init({
      apiKey: nextConfig.key,
      cluster: nextConfig.cluster,
      onAuthorizer: authorizeChannel,
      onConnectionStateChange: (currentState, previousState) => {
        // log('connection state', { currentState, previousState });
      },
      onSubscriptionSucceeded: (channelName, data) => {
        // log('onSubscriptionSucceeded', { channelName, data });
      },
      onSubscriptionError: (channelName, message, error) => {
        // logError('onSubscriptionError', { channelName, message, error });
      },
      onError: (message, code, error) => {
        logError('onError', { message, code, error });
      },
      onEvent: (event: PusherEvent) => {
        log('global onEvent', {
          channelName: event.channelName,
          eventName: event.eventName,
          data: event.data,
        });
      },
    });
    initializedKey = identity;
    // log('initChatPusher init complete');
  } else {
    // log('initChatPusher skipped re-init (same key/cluster)');
  }

  try {
    log('initChatPusher connecting...');
    await pusher.connect();
    log('initChatPusher connect called', {
      connectionState: pusher.connectionState,
    });
  } catch (error) {
    logError('initChatPusher connect failed', error);
    return false;
  }

  return true;
};

export const subscribeChatChannel = async (
  channelName: string,
  eventName: string | string[] | undefined,
  onMessage: MessageHandler,
) => {
  if (!channelName) {
    return;
  }

  const ready = await initChatPusher();
  if (!ready) {
    return;
  }

  const pusher = Pusher.getInstance();
  const allowedEvents = resolveChannelEvents(eventName);
  const existing = pusher.getChannel(channelName);

  if (subscribedChannels.has(channelName) || existing) {
    try {
      await pusher.unsubscribe({ channelName });
    } catch {
      // ignore
    }
    subscribedChannels.delete(channelName);
  }

  try {
    await pusher.subscribe({
      channelName,
      onSubscriptionSucceeded: () => {},
      onSubscriptionError: () => {},
      onEvent: (pusherEvent: PusherEvent) => {
        const name = (pusherEvent.eventName || '').replace(/^\./, '');
        const allowed =
          allowedEvents.includes(name) ||
          isChatDeleteEvent(name) ||
          allowedEvents.includes(pusherEvent.eventName || '');

        if (!allowed) {
          return;
        }

        try {
          const raw = pusherEvent.data;
          const data =
            typeof raw === 'string'
              ? JSON.parse(raw)
              : ((raw as Record<string, unknown>) || {});
          onMessage({
            ...(data as ChatRealtimePayload),
            eventName: name || pusherEvent.eventName,
          });
        } catch (error) {
          logError('message parse error', error);
        }
      },
    });

    subscribedChannels.add(channelName);
  } catch (error) {
    logError('subscribeChatChannel subscribe failed', error);
  }
};

export const unsubscribeChatChannel = async (channelName?: string | null) => {
  if (!channelName) return;
  // log('unsubscribeChatChannel', channelName);
  try {
    const pusher = Pusher.getInstance();
    await pusher.unsubscribe({ channelName });
  } catch (error) {
    // logError('unsubscribeChatChannel failed', error);
  }
  subscribedChannels.delete(channelName);
};

export const chatChannelName = (chatId: number | string) =>
  `private-crm.chat.${chatId}`;

/** Subscribe to many chat channels with the same message handler (CRM chat list). */
export const subscribeChatChannels = async (
  channelNames: string[],
  eventName: string | undefined,
  onMessage: MessageHandler,
) => {
  const unique = Array.from(
    new Set(channelNames.filter(name => Boolean(name?.trim()))),
  );
  for (const channelName of unique) {
    await subscribeChatChannel(channelName, eventName, onMessage);
  }
  return unique;
};

export const unsubscribeChatChannels = async (channelNames: string[]) => {
  await Promise.all(
    channelNames.map(channelName => unsubscribeChatChannel(channelName)),
  );
};

export const disconnectChatPusher = async () => {
  log('disconnectChatPusher');
  try {
    const pusher = Pusher.getInstance();
    for (const channelName of Array.from(subscribedChannels)) {
      try {
        await pusher.unsubscribe({ channelName });
      } catch {
        // ignore
      }
    }
    subscribedChannels.clear();
    await pusher.disconnect();
  } catch (error) {
    logError('disconnectChatPusher failed', error);
  }
  initializedKey = null;
  currentConfig = null;
  await AsyncStorage.removeItem(CHAT_REALTIME_KEY);
};
