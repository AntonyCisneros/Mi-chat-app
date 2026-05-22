import { colors, typography } from "@shared/design/theme";
import { Stack, useRouter, useSegments } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";

function BottomNavBar() {
  const insets = useSafeAreaInsets();
  const segments = useSegments();
  const router = useRouter();
  const isRooms = !segments.includes("me");
  const isMe = segments.includes("me");

  return (
    <View style={[styles.bottomNav, { paddingBottom: insets.bottom + 8 }]}>
      <TouchableOpacity style={styles.navItem} activeOpacity={0.7} onPress={() => router.replace("/(app)")}>
        <MaterialCommunityIcons
          name={isRooms ? "chat-processing" : "chat-processing-outline"}
          size={24}
          color={isRooms ? colors.secondaryFixedDim : colors.onSurfaceVariant}
        />
        <Text style={[styles.navLabel, isRooms && styles.navLabelActive]}>Rooms</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.navItem} activeOpacity={0.7} onPress={() => router.replace("/(app)/me")}>
        <MaterialCommunityIcons
          name={isMe ? "account" : "account-outline"}
          size={24}
          color={isMe ? colors.secondaryFixedDim : colors.onSurfaceVariant}
        />
        <Text style={[styles.navLabel, isMe && styles.navLabelActive]}>Me</Text>
      </TouchableOpacity>
    </View>
  );
}

export default function AppLayout() {
  const insets = useSafeAreaInsets();
  const segments = useSegments();
  const isChat = segments.includes("chat");

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="me" />
        <Stack.Screen name="chat/[roomId]" />
      </Stack>

      {!isChat && <BottomNavBar />}
    </View>
  );
}

const styles = StyleSheet.create({
  bottomNav: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    backgroundColor: colors.surfaceContainerLowest + "CC",
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.05)",
    paddingTop: 8,
    paddingHorizontal: 8,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  navItem: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  navLabel: {
    ...typography.labelSm,
    color: colors.onSurfaceVariant,
    marginTop: 2,
  },
  navLabelActive: {
    color: colors.secondaryFixedDim,
  },
});
