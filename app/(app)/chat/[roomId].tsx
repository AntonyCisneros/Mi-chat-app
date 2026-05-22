import { useAuthStore } from "@features/auth/presentation/store/authStore";
import { Message } from "@features/chat/domain/entities/Message";
import { useChat } from "@features/chat/presentation/hooks/useChat";
import { colors, typography, spacing, borderRadius } from "@shared/design/theme";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";

export default function ChatScreen() {
  const { roomId } = useLocalSearchParams<{ roomId: string }>();
  const { messages, sendMessage, uploadImage, isUploading, isLoading } = useChat(roomId);
  const user = useAuthStore((s) => s.user);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [input, setInput] = useState("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const listRef = useRef<FlatList>(null);

  useEffect(() => {
    if (messages.length > 0) listRef.current?.scrollToEnd({ animated: true });
  }, [messages.length]);

  const pickImage = useCallback(async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.7,
      allowsEditing: true,
    });
    if (!result.canceled && result.assets[0]) {
      setSelectedImage(result.assets[0].uri);
    }
  }, []);

  const handleSend = useCallback(async () => {
    const text = input.trim();
    if (!text && !selectedImage) return;

    let imageUrl: string | undefined;
    if (selectedImage) {
      imageUrl = await uploadImage(selectedImage);
    }

    sendMessage({ content: text, imageUrl });
    setInput("");
    setSelectedImage(null);
  }, [input, selectedImage, sendMessage, uploadImage]);

  if (isLoading) {
    return (
      <View style={[styles.centered, { paddingTop: insets.top + 60 }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
    >
      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <View style={styles.topBarInner}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.7}>
            <MaterialCommunityIcons name="arrow-left" size={24} color={colors.onSurface} />
          </TouchableOpacity>
          <View style={styles.topBarInfo}>
            <Text style={styles.topBarTitle}>Room</Text>
            <Text style={styles.topBarSub}>online</Text>
          </View>
          <TouchableOpacity style={styles.topBarRight} activeOpacity={0.7}>
            <MaterialCommunityIcons name="dots-vertical" size={24} color={colors.onSurface} />
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(m) => m.id}
        renderItem={({ item }) => <MessageBubble msg={item} isOwn={item.userId === user?.id} />}
        contentContainerStyle={styles.list}
        style={styles.listStyle}
      />

      {/* Image preview */}
      {selectedImage && (
        <View style={styles.previewWrap}>
          <Image source={{ uri: selectedImage }} style={styles.preview} />
          <TouchableOpacity style={styles.removePreview} onPress={() => setSelectedImage(null)}>
            <MaterialCommunityIcons name="close-circle" size={22} color={colors.error} />
          </TouchableOpacity>
        </View>
      )}

      <View style={[styles.inputBar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
        <View style={styles.inputRow}>
          <TouchableOpacity style={styles.attachBtn} onPress={pickImage} activeOpacity={0.7}>
            <MaterialCommunityIcons
              name="image-plus"
              size={24}
              color={isUploading ? colors.onSurfaceVariant + "50" : colors.secondaryFixedDim}
            />
          </TouchableOpacity>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder={selectedImage ? "Add a caption..." : "Escribe..."}
            placeholderTextColor={colors.onSurfaceVariant + "80"}
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            style={[styles.sendBtn, (!input.trim() && !selectedImage) && { opacity: 0.4 }]}
            onPress={handleSend}
            disabled={(!input.trim() && !selectedImage) || isUploading}
            activeOpacity={0.8}
          >
            {isUploading ? (
              <ActivityIndicator color={colors.white} size="small" />
            ) : (
              <MaterialCommunityIcons name="send" size={20} color={colors.white} />
            )}
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

function MessageBubble({ msg, isOwn }: { msg: Message; isOwn: boolean }) {
  return (
    <View style={[styles.msgRow, isOwn && styles.msgRowOwn]}>
      <View style={[styles.bubble, isOwn ? styles.bubbleOwn : styles.bubbleOther]}>
        {!isOwn && msg.authorUsername && (
          <Text style={styles.author}>{msg.authorUsername}</Text>
        )}
        {msg.imageUrl && (
          <Image source={{ uri: msg.imageUrl }} style={styles.msgImage} />
        )}
        {msg.content ? (
          <Text style={[styles.msgText, isOwn && styles.msgTextOwn]}>{msg.content}</Text>
        ) : null}
        <Text style={[styles.time, isOwn && styles.timeOwn]}>
          {msg.createdAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },

  // TopBar
  topBar: {
    backgroundColor: colors.surface + "B0",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.08)",
    paddingHorizontal: spacing.sm,
    paddingBottom: 12,
  },
  topBarInner: { flexDirection: "row", alignItems: "center" },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    justifyContent: "center", alignItems: "center",
  },
  topBarInfo: { flex: 1, marginLeft: 4 },
  topBarTitle: { ...typography.headlineMd, color: colors.onSurface },
  topBarSub: { ...typography.labelSm, color: colors.secondaryFixedDim },
  topBarRight: {
    width: 40, height: 40, borderRadius: 20,
    justifyContent: "center", alignItems: "center",
  },

  // Messages
  listStyle: { flex: 1 },
  list: { padding: spacing.md, paddingBottom: spacing.md },

  // Message bubble
  msgRow: { flexDirection: "row", marginVertical: 3 },
  msgRowOwn: { justifyContent: "flex-end" },
  bubble: {
    maxWidth: "78%",
    borderRadius: borderRadius.lg,
    padding: 10,
    paddingBottom: 6,
  },
  bubbleOwn: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: 4,
  },
  bubbleOther: {
    backgroundColor: colors.surfaceContainerHigh,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
  },
  author: { ...typography.labelSm, color: colors.secondaryFixedDim, marginBottom: 2, fontWeight: "600" },
  msgImage: {
    width: 200,
    height: 200,
    borderRadius: borderRadius.md,
    marginBottom: 4,
    resizeMode: "cover",
  },
  msgText: { ...typography.bodyMd, color: colors.onSurface },
  msgTextOwn: { color: colors.onPrimary },
  time: {
    ...typography.labelSm,
    color: colors.onSurfaceVariant + "99",
    marginTop: 4,
    alignSelf: "flex-end",
  },
  timeOwn: { color: colors.onPrimary + "99" },

  // Image preview
  previewWrap: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    backgroundColor: colors.surfaceContainerLow,
  },
  preview: {
    width: 80,
    height: 80,
    borderRadius: borderRadius.md,
    resizeMode: "cover",
  },
  removePreview: {
    position: "absolute",
    top: spacing.sm - 6,
    right: spacing.md - 6,
  },

  // Input
  inputBar: {
    backgroundColor: colors.surfaceContainerLow,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.05)",
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: spacing.sm,
  },
  attachBtn: {
    width: 40, height: 40, borderRadius: 20,
    justifyContent: "center", alignItems: "center",
  },
  input: {
    ...typography.bodyMd,
    color: colors.onSurface,
    flex: 1,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 10,
    maxHeight: 100,
    backgroundColor: colors.surfaceContainer,
  },
  sendBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: colors.primary,
    justifyContent: "center", alignItems: "center",
  },
});
