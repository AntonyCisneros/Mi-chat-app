import { useEffect, useRef } from "react";
import { useSegments } from "expo-router";
import * as Notifications from "expo-notifications";
import { useAuthStore } from "@features/auth/presentation/store/authStore";
import { SupabaseChatRepository } from "@features/chat/infrastructure/repositories/SupabaseChatRepository";
import { Message } from "@features/chat/domain/entities/Message";
import { useInAppStore } from "./inAppStore";
import { requestNotificationPermissions, showLocalNotification } from "./notificationService";

const chatRepo = new SupabaseChatRepository();

export function useNotifications(onNotificationTap?: (roomId: string) => void) {
  const user = useAuthStore((s) => s.user);
  const segments = useSegments();
  const currentRoomId = useRef<string | null>(null);
  const onTapRef = useRef(onNotificationTap);
  onTapRef.current = onNotificationTap;
  const showInApp = useInAppStore((s) => s.show);

  // Track the current chat room from segments
  useEffect(() => {
    const chatIdx = segments.indexOf("chat");
    if (chatIdx !== -1 && chatIdx + 1 < segments.length) {
      currentRoomId.current = segments[chatIdx + 1];
    } else {
      currentRoomId.current = null;
    }
  }, [segments]);

  // Handle expo-notification tap (works in dev builds)
  useEffect(() => {
    if (!user) return;

    let sub: { remove: () => void } | undefined;
    try {
      sub = Notifications.addNotificationResponseReceivedListener((response) => {
        const roomId = response.notification.request.content.data?.roomId as string | undefined;
        if (roomId && onTapRef.current) {
          onTapRef.current(roomId);
        }
      });
    } catch {}

    return () => sub?.remove();
  }, [user]);

  // Subscribe to all messages for notifications (in-app + fallback local)
  useEffect(() => {
    if (!user) return;

    let unsub: (() => void) | undefined;

    // Try to request expo-notifications permissions (may fail in Expo Go)
    let permitted = false;
    (async () => {
      try {
        permitted = await requestNotificationPermissions();
      } catch {}
    })();

    unsub = chatRepo.subscribeToAllMessages((msg: Message) => {
      if (msg.userId === user.id) return;
      if (msg.roomId === currentRoomId.current) return;

      const title = msg.authorUsername ?? "Someone";
      const body = msg.imageUrl && !msg.content ? "📷 Image" : msg.content;

      // In-app banner (works everywhere)
      showInApp({ id: msg.id, title, body, roomId: msg.roomId });

      // Local notification fallback (only in dev builds)
      if (permitted) {
        try {
          showLocalNotification(title, body, { roomId: msg.roomId });
        } catch {}
      }
    });

    return () => unsub?.();
  }, [user]);
}
