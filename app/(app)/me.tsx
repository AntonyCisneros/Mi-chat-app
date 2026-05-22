import { useAuth } from "@features/auth/presentation/hooks/useAuth";
import { useAuthStore } from "@features/auth/presentation/store/authStore";
import { colors, typography, spacing, borderRadius } from "@shared/design/theme";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";

export default function MeScreen() {
  const user = useAuthStore((s) => s.user);
  const { logout } = useAuth();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <Text style={styles.logo}>VIBECHAT</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.avatarCircle}>
          <MaterialCommunityIcons name="account" size={48} color={colors.primary} />
        </View>
        <Text style={styles.username}>{user?.username ?? "Unknown"}</Text>
        <Text style={styles.email}>{user?.email}</Text>

        <View style={styles.divider} />

        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <MaterialCommunityIcons name="account-outline" size={20} color={colors.onSurfaceVariant} />
            <Text style={styles.infoLabel}>Username</Text>
            <Text style={styles.infoValue}>{user?.username}</Text>
          </View>
          <View style={styles.infoRow}>
            <MaterialCommunityIcons name="email-outline" size={20} color={colors.onSurfaceVariant} />
            <Text style={styles.infoLabel}>Email</Text>
            <Text style={styles.infoValue}>{user?.email}</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={logout} activeOpacity={0.8}>
          <MaterialCommunityIcons name="logout" size={20} color={colors.error} />
          <Text style={styles.logoutText}>Cerrar sesión</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  topBar: {
    backgroundColor: colors.surface + "B0",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.08)",
    paddingHorizontal: spacing.marginMobile,
    paddingBottom: 12,
    alignItems: "center",
  },
  logo: {
    ...typography.headlineLgMobile,
    color: colors.primaryFixedDim,
    letterSpacing: -0.5,
  },
  content: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
  },
  avatarCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.surfaceContainerHigh,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: colors.primaryContainer + "40",
    marginBottom: spacing.md,
  },
  username: {
    ...typography.headlineMd,
    color: colors.onSurface,
  },
  email: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
    marginTop: spacing.xs,
  },
  divider: {
    width: "100%",
    height: 1,
    backgroundColor: "rgba(255,255,255,0.08)",
    marginVertical: spacing.lg,
  },
  infoCard: {
    width: "100%",
    backgroundColor: "rgba(30,41,59,0.4)",
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
    overflow: "hidden",
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.05)",
  },
  infoLabel: {
    ...typography.bodySm,
    color: colors.onSurfaceVariant,
    width: 80,
  },
  infoValue: {
    ...typography.bodyMd,
    color: colors.onSurface,
    flex: 1,
  },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    width: "100%",
    paddingVertical: 14,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.errorContainer + "40",
    marginTop: spacing.lg,
  },
  logoutText: {
    ...typography.bodyMd,
    fontWeight: "600",
    color: colors.error,
  },
});
