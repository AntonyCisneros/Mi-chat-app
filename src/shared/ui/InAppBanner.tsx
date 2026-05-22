import { useEffect, useRef } from "react";
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useInAppStore } from "@shared/infrastructure/notifications/inAppStore";
import { colors, typography, spacing, borderRadius } from "@shared/design/theme";
import { MaterialCommunityIcons } from "@expo/vector-icons";

const AUTO_DISMISS_MS = 4000;

export default function InAppBanner({ onTap }: { onTap: (roomId: string) => void }) {
  const { current, dismiss } = useInAppStore();
  const insets = useSafeAreaInsets();
  const translateY = useRef(new Animated.Value(-120)).current;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (current) {
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: true,
        speed: 14,
        bounciness: 4,
      }).start();

      timerRef.current = setTimeout(() => {
        Animated.timing(translateY, {
          toValue: -120,
          duration: 200,
          useNativeDriver: true,
        }).start(() => dismiss());
      }, AUTO_DISMISS_MS);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [current]);

  if (!current) return null;

  return (
    <Animated.View
      style={[
        styles.banner,
        { paddingTop: insets.top + 8, transform: [{ translateY }] },
      ]}
    >
      <TouchableOpacity
        style={styles.inner}
        activeOpacity={0.85}
        onPress={() => {
          Animated.timing(translateY, {
            toValue: -120, duration: 150, useNativeDriver: true,
          }).start(() => {
            onTap(current.roomId);
            dismiss();
          });
        }}
      >
        <View style={styles.iconWrap}>
          <MaterialCommunityIcons
            name="chat-processing"
            size={20}
            color={colors.primary}
          />
        </View>
        <View style={styles.textWrap}>
          <Text style={styles.title} numberOfLines={1}>{current.title}</Text>
          <Text style={styles.body} numberOfLines={1}>{current.body}</Text>
        </View>
        <TouchableOpacity
          style={styles.closeBtn}
          onPress={() => {
            Animated.timing(translateY, {
              toValue: -120, duration: 150, useNativeDriver: true,
            }).start(() => dismiss());
          }}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <MaterialCommunityIcons name="close" size={18} color={colors.onSurfaceVariant} />
        </TouchableOpacity>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  banner: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 9999,
    paddingHorizontal: spacing.sm,
  },
  inner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceContainerHigh,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 10,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primaryContainer + "20",
    justifyContent: "center",
    alignItems: "center",
    marginRight: spacing.sm,
  },
  textWrap: { flex: 1 },
  title: {
    ...typography.labelMd,
    color: colors.onSurface,
  },
  body: {
    ...typography.bodySm,
    color: colors.onSurfaceVariant,
    marginTop: 1,
  },
  closeBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: spacing.sm,
  },
});
