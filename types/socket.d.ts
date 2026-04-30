// Socket.IO event types for type-safe event handling

export interface RideNewEvent {
  id: string;
  creatorId: string;
  origin: string;
  destination: string;
  departAt: string;
  pricePerSeat: number;
  availableSeats: number;
}

export interface RideUpdatedEvent {
  id: string;
  availableSeats: number;
  status: string;
}

export interface RequestNewEvent {
  id: string;
  rideId: string;
  passengerId: string;
  passengerName: string;
  offeredPrice: number;
  createdAt: string;
}

export interface RequestUpdatedEvent {
  id: string;
  rideId: string;
  status: string;
  counterPrice?: number;
  message: string;
}

export interface NotificationEvent {
  id: string;
  userId: string;
  message: string;
  actionUrl?: string;
  createdAt: string;
  isRead: boolean;
}

export interface WalletUpdateEvent {
  userId: string;
  newBalance: number;
  transactionType: string;
  amount: number;
}

// Server-sent events
export interface ServerToClientEvents {
  "ride:new": (data: RideNewEvent) => void;
  "ride:updated": (data: RideUpdatedEvent) => void;
  "request:new": (data: RequestNewEvent) => void;
  "request:updated": (data: RequestUpdatedEvent) => void;
  "notification:new": (data: NotificationEvent) => void;
  "wallet:update": (data: WalletUpdateEvent) => void;
}

// Client-sent events
export interface ClientToServerEvents {
  "join-user-room": (userId: string) => void;
  "join-ride-room": (rideId: string) => void;
  "leave-ride-room": (rideId: string) => void;
}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface InterServerEvents {}

export interface SocketData {
  userId?: string;
  sessionId?: string;
}
