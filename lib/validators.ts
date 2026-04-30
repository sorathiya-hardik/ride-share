import { z } from "zod";

export const LoginSchema = z.object({
  identifier: z.string().min(1, "Mobile or email is required"),
  password: z.string().min(1, "Password is required"),
});

export const UserRegisterSchema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    mobile: z
      .string()
      .length(10, "Mobile number must be exactly 10 digits")
      .regex(/^\d+$/, "Mobile number must contain only digits"),
    email: z.string().email("Invalid email address").optional().or(z.literal("")),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const RideCreateSchema = z.object({
  origin: z.string().min(2, "Origin is required"),
  destination: z.string().min(2, "Destination is required"),
  departAt: z
    .string()
    .min(1, "Departure time is required")
    .refine((val) => new Date(val) > new Date(), "Departure time must be in the future"),
  pricePerSeat: z.number().min(1, "Price must be at least ₹1"),
});

export const JoinRequestSchema = z.object({
  rideId: z.string().cuid("Invalid ride ID"),
  offeredPrice: z.number().min(1, "Price must be at least ₹1"),
});

export const CounterOfferSchema = z.object({
  requestId: z.string().cuid("Invalid request ID"),
  counterPrice: z.number().min(1, "Counter price must be at least ₹1"),
});

export type LoginInput = z.infer<typeof LoginSchema>;
export type UserRegisterInput = z.infer<typeof UserRegisterSchema>;
export type RideCreateInput = z.infer<typeof RideCreateSchema>;
export type JoinRequestInput = z.infer<typeof JoinRequestSchema>;
export type CounterOfferInput = z.infer<typeof CounterOfferSchema>;

// ---------------------------------------------------------------------------
// Chat / Messaging Schemas
// ---------------------------------------------------------------------------
const MessageTypeEnum = z.enum(["TEXT", "SYSTEM", "COUNTER_OFFER", "ACCEPT_OFFER", "REJECT_OFFER"]);

export const SendMessagePayloadSchema = z.object({
  joinRequestId: z.string().min(1, "Invalid join request ID"),
  content: z
    .string()
    .min(1, "Message cannot be empty")
    .max(1000, "Message must be at most 1000 characters"),
  messageType: MessageTypeEnum.default("TEXT"),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export const JoinRoomSchema = z.object({
  joinRequestId: z.string().min(1, "Invalid join request ID"),
});

export const MarkReadSchema = z.object({
  joinRequestId: z.string().min(1, "Invalid join request ID"),
  messageIds: z
    .array(z.string().min(1, "Invalid message ID"))
    .min(1, "At least one message ID required"),
});

export const TypingIndicatorSchema = z.object({
  joinRequestId: z.string().min(1, "Invalid join request ID"),
  isTyping: z.boolean(),
});

export type SendMessagePayload = z.infer<typeof SendMessagePayloadSchema>;
export type JoinRoomPayload = z.infer<typeof JoinRoomSchema>;
export type MarkReadPayload = z.infer<typeof MarkReadSchema>;
export type TypingIndicatorPayload = z.infer<typeof TypingIndicatorSchema>;
