import { useAuth } from "@features/auth/presentation/hooks/useAuth";
import { colors, typography, spacing, borderRadius } from "@shared/design/theme";
import { Link } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";

const GRADIENT_PURPLE = "#8b5cf6";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { login, isLoading, error } = useAuth();
  const insets = useSafeAreaInsets();

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24, flexGrow: 1, justifyContent: "center" }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Logo Section */}
        <View style={styles.logoSection}>
          <View style={styles.iconBox}>
            <MaterialCommunityIcons name="rocket-launch" size={36} color={colors.white} />
          </View>
          <Text style={styles.brand}>VIBECHAT</Text>
          <Text style={styles.subtitle}>Step into the high-energy digital space.</Text>
        </View>

        {/* Glass Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Welcome Back</Text>

          {error && (
            <View style={styles.errorBox}>
              <MaterialCommunityIcons name="alert-circle-outline" size={16} color={colors.error} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <View style={styles.form}>
            <View style={styles.field}>
              <Text style={styles.label}>Email or Username</Text>
              <View style={styles.inputWrap}>
                <MaterialCommunityIcons name="email-outline" size={20} color={colors.onSurfaceVariant} />
                <TextInput
                  style={styles.input}
                  placeholder="alex.rivers@vibe.com"
                  placeholderTextColor={colors.onSurfaceVariant + "40"}
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                />
              </View>
            </View>

            <View style={styles.field}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>Password</Text>
              </View>
              <View style={styles.inputWrap}>
                <MaterialCommunityIcons name="lock-outline" size={20} color={colors.onSurfaceVariant} />
                <TextInput
                  style={styles.input}
                  placeholder="••••••••"
                  placeholderTextColor={colors.onSurfaceVariant + "40"}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                />
              </View>
            </View>

            <TouchableOpacity
              style={[styles.signInBtn, isLoading && { opacity: 0.7 }]}
              onPress={() => login({ email, password })}
              disabled={isLoading}
              activeOpacity={0.85}
            >
              {isLoading ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <Text style={styles.signInText}>Sign In</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Register Link */}
        <Link href="/(auth)/register" style={styles.link}>
          <Text style={styles.linkText}>
            Don't have an account?{" "}
            <Text style={styles.linkHighlight}>Create an account</Text>
          </Text>
        </Link>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { alignItems: "center", paddingHorizontal: spacing.marginMobile },

  // Logo
  logoSection: { alignItems: "center", marginBottom: spacing.lg },
  iconBox: {
    width: 64,
    height: 64,
    borderRadius: borderRadius.lg,
    backgroundColor: GRADIENT_PURPLE,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.sm,
    shadowColor: GRADIENT_PURPLE,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 8,
  },
  brand: {
    ...typography.headlineLgMobile,
    color: GRADIENT_PURPLE,
    letterSpacing: -0.5,
  },
  subtitle: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
    opacity: 0.8,
    textAlign: "center",
    marginTop: spacing.xs,
  },

  // Card
  card: {
    width: "100%",
    maxWidth: 440,
    backgroundColor: "rgba(30,41,59,0.4)",
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  cardTitle: {
    ...typography.headlineMd,
    color: colors.primaryFixedDim,
    marginBottom: spacing.md,
  },

  // Error
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: colors.errorContainer + "20",
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.errorContainer + "40",
  },
  errorText: { ...typography.bodySm, color: colors.error, flex: 1 },

  // Form
  form: { gap: spacing.md },

  // Field
  field: { gap: spacing.xs },
  labelRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  label: {
    ...typography.labelMd,
    color: colors.onSurfaceVariant,
    marginLeft: spacing.xs,
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    height: 56,
    backgroundColor: colors.surfaceContainerLow + "80",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
    borderRadius: borderRadius.md,
  },
  input: {
    ...typography.bodyMd,
    color: colors.onSurface,
    flex: 1,
    height: "100%",
  },

  // Sign In button
  signInBtn: {
    width: "100%",
    height: 56,
    backgroundColor: GRADIENT_PURPLE,
    borderRadius: borderRadius.md,
    justifyContent: "center",
    alignItems: "center",
    marginTop: spacing.xs,
    shadowColor: GRADIENT_PURPLE,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  signInText: {
    ...typography.headlineMd,
    color: colors.white,
  },

  // Link
  link: { marginTop: spacing.lg, alignItems: "center" },
  linkText: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
    textAlign: "center",
  },
  linkHighlight: {
    color: colors.secondary,
    fontWeight: "700",
  },
});
