import { Message, Room } from "@features/chat/domain/entities/Message";
import { IChatRepository } from "@features/chat/domain/repositories/IChatRepository";
import { supabase } from "@shared/infrastructure/supabase/client";
import { File } from "expo-file-system";

export class SupabaseChatRepository implements IChatRepository {
 
  async getRooms(): Promise<Room[]> {
    const { data, error } = await supabase
      .from('rooms').select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []).map(this.mapRoom);
  }
 
  async createRoom(name: string, userId: string): Promise<Room> {
    const { data, error } = await supabase
      .from('rooms').insert({ name, created_by: userId })
      .select().single();
    if (error) throw error;
    return this.mapRoom(data);
  }
 
  async getMessages(roomId: string): Promise<Message[]> {
    const { data, error } = await supabase
      .from('messages')
      .select('id, room_id, user_id, content, image_url, created_at, profiles(username)')
      .eq('room_id', roomId)
      .order('created_at', { ascending: true })
      .limit(50);
    if (error) throw error;
    return (data ?? []).map(this.mapMessage);
  }
 
  async sendMessage(roomId: string, userId: string, content: string, imageUrl?: string): Promise<Message> {
    const payload: Record<string, any> = { room_id: roomId, user_id: userId, content };
    if (imageUrl) payload.image_url = imageUrl;
    const { data, error } = await supabase
      .from('messages')
      .insert(payload)
      .select('id, room_id, user_id, content, image_url, created_at, profiles(username)')
      .single();
    if (error) throw error;
    return this.mapMessage(data);
  }

  async uploadImage(uri: string, userId: string): Promise<string> {
    const ext = (uri.split('.').pop() ?? 'jpg').toLowerCase();
    const mime = ext === 'png' ? 'image/png' : ext === 'gif' ? 'image/gif' : 'image/jpeg';
    const fileName = `${userId}/${Date.now()}.${ext}`;
    const buffer = await new File(uri).arrayBuffer();

    const { error } = await supabase.storage
      .from('Imagenes')
      .upload(fileName, buffer, { contentType: mime, upsert: true });
    if (error) throw error;

    const { data: { publicUrl } } = supabase.storage
      .from('Imagenes')
      .getPublicUrl(fileName);

    return publicUrl;
  }
 
  subscribeToAllMessages(onMessage: (msg: Message) => void): () => void {
    const channel = supabase
      .channel(`global:messages:${Date.now()}`)
      .on('postgres_changes', {
          event: 'INSERT', schema: 'public',
          table: 'messages',
        },
        async (payload) => {
          const { data: profile } = await supabase
            .from('profiles').select('username')
            .eq('id', payload.new.user_id).single();
          onMessage({
            id:             payload.new.id,
            roomId:         payload.new.room_id,
            userId:         payload.new.user_id,
            content:        payload.new.content,
            createdAt:      new Date(payload.new.created_at),
            authorUsername: profile?.username,
            imageUrl:       payload.new.image_url ?? undefined,
          });
        }
      ).subscribe();
    return () => { supabase.removeChannel(channel); };
  }

  subscribeToRoom(roomId: string, onMessage: (msg: Message) => void): () => void {
    const channel = supabase
      .channel(`room:${roomId}`)
      .on('postgres_changes', {
          event: 'INSERT', schema: 'public',
          table: 'messages', filter: `room_id=eq.${roomId}`,
        },
        async (payload) => {
          const { data: profile } = await supabase
            .from('profiles').select('username')
            .eq('id', payload.new.user_id).single();
          onMessage({
            id:             payload.new.id,
            roomId:         payload.new.room_id,
            userId:         payload.new.user_id,
            content:        payload.new.content,
            createdAt:      new Date(payload.new.created_at),
            authorUsername: profile?.username,
            imageUrl:       payload.new.image_url ?? undefined,
          });
        }
      ).subscribe();
 
    return () => { supabase.removeChannel(channel); };
  }
 
  private mapRoom = (raw: any): Room => ({
    id: raw.id, name: raw.name,
    createdBy: raw.created_by, createdAt: new Date(raw.created_at),
  });
 
  private mapMessage = (raw: any): Message => ({
    id: raw.id, roomId: raw.room_id, userId: raw.user_id,
    content: raw.content, createdAt: new Date(raw.created_at),
    authorUsername: raw.profiles?.username,
    imageUrl: raw.image_url ?? undefined,
  });
}
