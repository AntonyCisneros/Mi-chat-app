# CHANGELOG — VIBECHAT

## 1. Corrección de errores iniciales

### 1.1 Navegación antes de montar el Root Layout
- **Archivo:** `app/_layout.tsx`
- **Problema:** `router.replace()` se ejecutaba antes de que el árbol de navegación estuviera listo porque `useSegments()` retorna `[]` en el primer render.
- **Solución:** Se agregó `if (segments.length === 0) return;` en el `useEffect` del `AuthGuard`.

### 1.2 FK constraints en Supabase
- **Tablas:** `rooms.created_by` y `messages.user_id` apuntaban a `profiles(id)`.
- **Problema:** Si el perfil no se creaba (error en registro), el insert fallaba por FK violada.
- **Solución:** Cambiar las FKs a `auth.users(id)`:

```sql
ALTER TABLE rooms DROP CONSTRAINT rooms_created_by_fkey,
  ADD CONSTRAINT rooms_created_by_fkey FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE messages DROP CONSTRAINT messages_user_id_fkey,
  ADD CONSTRAINT messages_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
```

- **Trigger** para crear perfil automáticamente en registros futuros:

```sql
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO profiles (id, username) VALUES (NEW.id, SPLIT_PART(NEW.email, '@', 1));
  RETURN NEW;
END;
$$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
```

---

## 2. Sistema de diseño (Design Tokens)

- **Archivo:** `src/shared/design/theme.ts`
- **Contenido:** Colores (Material Design 3 dark), tipografía (Inter), espaciado, border radius.
- **Uso:** Importado como `import { colors, typography, spacing, borderRadius } from "@shared/design/theme"`.
- **Path alias:** `@shared/*` → `src/shared/*`

---

## 3. Rediseño de pantallas

### 3.1 Layout de la app — `app/(app)/_layout.tsx`
- Bottom navbar con dos tabs: **Rooms** y **Me**
- Navbar oculta en la pantalla de chat (`segments.includes("chat")`)
- Navegación con `router.replace("/(app)")` y `router.replace("/(app)/me")`

### 3.2 Rooms — `app/(app)/index.tsx`
- TopAppBar con logo "VIBECHAT" + botón "Salir"
- Lista de salas con tarjetas estilo glass (fondo semi-transparente, borde sutil)
- FAB para crear sala
- Modal de creación con diseño dark
- Sin fotos de perfil, sin Active Now section

### 3.3 Chat — `app/(app)/chat/[roomId].tsx`
- TopBar con back, nombre de sala, menú
- Burbujas de mensaje (propias = primary, otras = surfaceContainerHigh)
- Timestamp con color contrastante (`onPrimary` para mensajes propios)
- Input bar con botón de imagen y envío
- Preview de imagen antes de enviar

### 3.4 Me — `app/(app)/me.tsx`
- Icono de usuario (sin foto)
- Username y email desde `useAuthStore`
- Botón "Cerrar sesión"

### 3.5 Auth — `app/(auth)/login.tsx` y `register.tsx`
- Logo VIBECHAT en morado (#8b5cf6) con icono rocket
- Subtítulo "Step into the high-energy digital space."
- Glass card con inputs (icono leading + placeholder oscuro)
- Botón gradiente morado
- Link inferior con highlight en secondary
- ScrollView centrado verticalmente

### 3.6 Auth Layout — `app/(auth)/_layout.tsx`
- Fondo `colors.background`, header oculto

---

## 4. Notificaciones push locales

### Dependencia
```
npx expo install expo-notifications
```

### Archivos creados
| Archivo | Propósito |
|---------|-----------|
| `src/shared/infrastructure/notifications/notificationService.ts` | Permisos + canal Android + `showLocalNotification()` |
| `src/shared/infrastructure/notifications/useNotifications.ts` | Hook que se suscribe a mensajes globales y dispara notificaciones |

### Flujo
1. `useNotifications` se ejecuta en `app/_layout.tsx` → `AuthGuard`
2. Pide permisos de notificación
3. Se suscribe a **todos** los INSERTs en `messages` (sin filtro de sala)
4. Si el mensaje es de otro usuario y no estás en esa sala → muestra notificación local
5. Al tocar la notificación → navega al chat correspondiente
6. El body muestra "📷 Image" si el mensaje solo contiene imagen

### Cambios en repositorio
- `IChatRepository` → nuevo método `subscribeToAllMessages`
- `SupabaseChatRepository` → implementación con canal `global:messages:{timestamp}`

---

## 5. Envío de imágenes

### Dependencias
```
npx expo install expo-image-picker
```

### Cambios en entidad
- `src/features/chat/domain/entities/Message.ts` — nuevo campo opcional `imageUrl`

### Cambios en repositorio
- `IChatRepository` — nuevo método `uploadImage(uri, userId)`, `sendMessage` acepta `imageUrl`
- `SupabaseChatRepository`:
  - `uploadImage()` lee el archivo como ArrayBuffer (`new File(uri).arrayBuffer()`) y sube a Storage
  - `sendMessage()` incluye `image_url` en el insert
  - `getMessages()` selecciona `image_url`
  - `mapMessage()` mapea `image_url` a `imageUrl`
  - `subscribeToAllMessages` y `subscribeToRoom` incluyen `image_url` del payload

### Cambios en useChat hook
- `sendMessage` ahora acepta `{ content: string; imageUrl?: string }`
- Nuevo `uploadImage(uri)` como `mutateAsync`
- Optimistic update incluye `imageUrl` en el temp message

### Cambios en chat screen
- Botón `image-plus` para abrir la galería (`ImagePicker.launchImageLibraryAsync`)
- Preview de la imagen seleccionada con botón para quitarla
- Las imágenes se muestran dentro de la burbuja del mensaje
- Upload se hace antes de enviar, el mutation manda la URL

### Base de datos
```sql
ALTER TABLE messages ADD COLUMN IF NOT EXISTS image_url TEXT;
```

### Políticas RLS para Storage
```sql
CREATE POLICY "Usuarios autenticados pueden subir imagenes"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'Imagenes');

CREATE POLICY "Cualquiera puede ver imagenes"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'Imagenes');
```

> **Nota:** El bucket debe estar configurado como **público** en Supabase Dashboard → Storage → Buckets → Imagenes → "Make public". Si no, `<Image>` no podrá cargar las URLs porque React Native no envía headers de autenticación.

---

## Resumen de archivos modificados/creados

| Archivo | Cambio |
|---------|--------|
| `app/_layout.tsx` | AuthGuard fix + integración `useNotifications` |
| `app/(app)/_layout.tsx` | BottomNavBar (Rooms/Me) |
| `app/(app)/index.tsx` | Rediseño completo |
| `app/(app)/chat/[roomId].tsx` | Rediseño + image picker + image display |
| `app/(app)/me.tsx` | **Nuevo** — pantalla Me |
| `app/(auth)/_layout.tsx` | Fondo dark |
| `app/(auth)/login.tsx` | Rediseño completo |
| `app/(auth)/register.tsx` | Rediseño completo |
| `src/shared/design/theme.ts` | **Nuevo** — design tokens |
| `src/shared/infrastructure/notifications/notificationService.ts` | **Nuevo** |
| `src/shared/infrastructure/notifications/useNotifications.ts` | **Nuevo** |
| `src/features/chat/domain/entities/Message.ts` | +`imageUrl` |
| `src/features/chat/domain/repositories/IChatRepository.ts` | +`uploadImage` +`subscribeToAllMessages` |
| `src/features/chat/infrastructure/repositories/SupabaseChatRepository.ts` | Storage upload, image_url en queries, global subscription |
| `src/features/chat/application/use-cases/SendMessageUseCase.ts` | +`imageUrl` param |
| `src/features/chat/presentation/hooks/useChat.ts` | Mutation con image, uploadImage |
