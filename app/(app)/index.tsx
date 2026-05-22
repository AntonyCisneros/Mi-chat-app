import { useAuth } from "@features/auth/presentation/hooks/useAuth";
import { Room } from "@features/chat/domain/entities/Message";
import { useRooms } from "@features/chat/presentation/hooks/useRooms";
import { colors, typography, spacing, borderRadius } from "@shared/design/theme";
import { useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";

const ROOM_ICONS: Record<string, { icon: string; color: string }> = {
  design: { icon: "palette", color: colors.primaryFixedDim },
  tech: { icon: "code-tags", color: colors.secondaryFixedDim },
  gaming: { icon: "gamepad-variant", color: colors.tertiaryFixedDim },
  crypto: { icon: "bitcoin", color: colors.onSurfaceVariant },
};

function getRoomMeta(name: string) {
  const lower = name.toLowerCase();
  if (lower.includes("design") || lower.includes("diseño") || lower.includes("hub")) return ROOM_ICONS.design;
  if (lower.includes("tech") || lower.includes("tech") || lower.includes("dev")) return ROOM_ICONS.tech;
  if (lower.includes("game") || lower.includes("gaming") || lower.includes("juego")) return ROOM_ICONS.gaming;
  if (lower.includes("crypto") || lower.includes("bitcoin") || lower.includes("eth")) return ROOM_ICONS.crypto;
  return { icon: "forum", color: colors.primaryFixedDim };
}

export default function RoomsScreen() {
  const { rooms, isLoading, createRoom, isCreating, createError } = useRooms();
  const { logout } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [modalVisible, setModalVisible] = useState(false);
  const [roomName, setRoomName] = useState("");

  const handleCreate = useCallback(() => {
    if (!roomName.trim() || isCreating) return;
    createRoom(roomName.trim(), {
      onSuccess: () => {
        setRoomName("");
        setModalVisible(false);
      },
    });
  }, [roomName, isCreating, createRoom]);

  if (isLoading) {
    return (
      <View style={[styles.centered, { paddingTop: insets.top + 60 }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* TopAppBar */}
      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <View style={styles.topBarInner}>
          <Text style={styles.logo}>VIBECHAT</Text>
          <TouchableOpacity style={styles.logoutBtn} onPress={logout} activeOpacity={0.7}>
            <MaterialCommunityIcons name="logout" size={20} color={colors.error} />
            <Text style={styles.logoutText}>Salir</Text>
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={rooms}
        keyExtractor={(r) => r.id}
        renderItem={({ item }) => <RoomCard room={item} onPress={() => router.push(`/chat/${item.id}`)} />}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + 100 },
          rooms.length === 0 && { flex: 1 },
        ]}
        ListHeaderComponent={
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Rooms</Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.centered}>
            <MaterialCommunityIcons name="forum-outline" size={48} color={colors.onSurfaceVariant} />
            <Text style={styles.emptyTitle}>No rooms yet</Text>
            <Text style={styles.emptySub}>Create the first one!</Text>
          </View>
        }
      />

      {/* FAB */}
      <TouchableOpacity style={[styles.fab, { bottom: insets.bottom + 88 }]} onPress={() => setModalVisible(true)} activeOpacity={0.85}>
        <MaterialCommunityIcons name="plus" size={28} color={colors.onPrimaryContainer} />
      </TouchableOpacity>

      {/* Create Room Modal */}
      <Modal visible={modalVisible} transparent animationType="fade" onRequestClose={() => setModalVisible(false)}>
        <Pressable style={styles.overlay} onPress={() => setModalVisible(false)}>
          <Pressable style={styles.dialog}>
            <Text style={styles.dialogTitle}>New room</Text>
            {createError && <Text style={styles.dialogError}>{createError}</Text>}
            <TextInput
              style={styles.dialogInput}
              placeholder="Room name"
              placeholderTextColor={colors.onSurfaceVariant + "80"}
              value={roomName}
              onChangeText={setRoomName}
              autoFocus
              maxLength={50}
            />
            <View style={styles.dialogActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.createBtn, isCreating && { opacity: 0.6 }]} onPress={handleCreate} disabled={isCreating}>
                {isCreating ? (
                  <ActivityIndicator color={colors.white} size="small" />
                ) : (
                  <Text style={styles.createText}>Create</Text>
                )}
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

function RoomCard({ room, onPress }: { room: Room; onPress: () => void }) {
  const meta = getRoomMeta(room.name);
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.9}>
      <View style={styles.cardTop}>
        <View style={[styles.cardIcon, { backgroundColor: meta.color + "20" }]}>
          <MaterialCommunityIcons name={meta.icon as any} size={22} color={meta.color} />
        </View>
        <View style={styles.cardInfo}>
          <Text style={styles.cardTitle}>{room.name}</Text>
          <Text style={styles.cardLastMsg} numberOfLines={1}>Tap to join the conversation</Text>
        </View>
        <MaterialCommunityIcons name="chevron-right" size={20} color={colors.onSurfaceVariant + "60"} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  centered: { flex: 1, justifyContent: "center", alignItems: "center", gap: 8 },
  emptyTitle: { ...typography.headlineMd, color: colors.onSurface, marginTop: 12 },
  emptySub: { ...typography.bodyMd, color: colors.onSurfaceVariant },

  // TopBar
  topBar: {
    backgroundColor: colors.surface + "B0",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.08)",
    paddingHorizontal: spacing.marginMobile,
    paddingBottom: 12,
  },
  topBarInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  logo: {
    ...typography.headlineLgMobile,
    color: colors.primaryFixedDim,
    letterSpacing: -0.5,
  },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.errorContainer + "40",
  },
  logoutText: { ...typography.labelSm, color: colors.error },

  // List
  listContent: { paddingHorizontal: spacing.marginMobile, paddingTop: 8 },
  sectionHeader: { marginBottom: spacing.md },
  sectionTitle: { ...typography.headlineMd, color: colors.onSurface },

  // Card
  card: {
    backgroundColor: "rgba(30,41,59,0.4)",
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  cardIcon: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.lg,
    justifyContent: "center",
    alignItems: "center",
  },
  cardInfo: { flex: 1 },
  cardTitle: { ...typography.headlineMd, color: colors.onSurface },
  cardLastMsg: { ...typography.bodySm, color: colors.onSurfaceVariant, marginTop: 1 },

  // FAB
  fab: {
    position: "absolute",
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },

  // Modal
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    padding: 24,
  },
  dialog: {
    backgroundColor: colors.surfaceContainerHigh,
    borderRadius: borderRadius.lg,
    padding: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  dialogTitle: { ...typography.headlineMd, color: colors.onSurface, marginBottom: 12 },
  dialogError: { ...typography.bodySm, color: colors.error, marginBottom: 8 },
  dialogInput: {
    ...typography.bodyMd,
    color: colors.onSurface,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: borderRadius.md,
    padding: 12,
    marginBottom: 16,
    backgroundColor: colors.surfaceContainerLow,
  },
  dialogActions: { flexDirection: "row", justifyContent: "flex-end", gap: 10 },
  cancelBtn: { padding: 10 },
  cancelText: { ...typography.bodyMd, color: colors.onSurfaceVariant },
  createBtn: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  createText: { ...typography.bodyMd, fontWeight: "600", color: colors.onPrimary },
});
