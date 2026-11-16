'use client';

import { chat as chatApi } from '@/api/endpoints';

/*
 * Live chat over Pusher - the store's own Pusher app (Laravel: business pusher_* settings).
 * GET chat answers with realtime: { enabled, key, cluster, channel }; the private channel is
 * authorised by POST chat/broadcast-auth (Bearer token). Events on the channel:
 *   message - a new message (same shape as the messages API)
 *   typing  - { side: 'Customer' | 'User', name }
 *   read    - { reader }
 *   status  - { status, label, blocked }
 * pusher-js is loaded only when a chat opens.
 */
export async function connectChat(realtime, handlers = {}) {
  if (!realtime?.enabled || !realtime.key || !realtime.channel) return null;
  const { default: Pusher } = await import('pusher-js');
  const pusher = new Pusher(realtime.key, {
    cluster: realtime.cluster,
    forceTLS: true,
    channelAuthorization: {
      customHandler: ({ socketId, channelName }, callback) => {
        chatApi.broadcastAuth({ socket_id: socketId, channel_name: channelName })
          .then((auth) => callback(null, auth))
          .catch((err) => callback(err, null));
      },
    },
  });
  const channel = pusher.subscribe(realtime.channel);
  Object.entries(handlers).forEach(([event, fn]) => {
    if (event.startsWith('on')) return;
    channel.bind(event, fn);
  });
  pusher.connection.bind('state_change', ({ current }) => {
    // the live state, readable in the browser console (debugging, tests)
    window.__gvChatState = current;
    handlers.onState?.(current);
  });
  return {
    socketId: () => pusher.connection.socket_id || null,
    disconnect: () => { try { pusher.unsubscribe(realtime.channel); pusher.disconnect(); } catch { /* gone */ } },
  };
}
