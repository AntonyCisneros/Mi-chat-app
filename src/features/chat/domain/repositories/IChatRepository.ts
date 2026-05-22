import { Message, Room } from "../entities/Message";

export interface IChatRepository {
  getRooms(): Promise<Room[]>;
  createRoom(name: string, userId: string): Promise<Room>;
  getMessages(roomId: string): Promise<Message[]>;
  sendMessage(
    roomId: string,
    userId: string,
    content: string,
    imageUrl?: string,
  ): Promise<Message>;
  uploadImage(uri: string, userId: string): Promise<string>;
  subscribeToRoom(
    roomId: string,
    onMessage: (msg: Message) => void,
  ): () => void;

  subscribeToAllMessages(onMessage: (msg: Message) => void): () => void;
}