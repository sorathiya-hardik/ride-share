import { NextResponse } from "next/server";
import { exportUserChatData, deleteUserChatData } from "@/lib/actions/chat.actions";

export const dynamic = "force-dynamic";

export async function GET() {
  const result = await exportUserChatData();
  if (!result.success) {
    return NextResponse.json(
      { success: false, error: result.error ?? "Failed to export chat data" },
      { status: 400 },
    );
  }

  return NextResponse.json({
    success: true,
    data: result.data,
  });
}

export async function DELETE() {
  const result = await deleteUserChatData();
  if (!result.success) {
    return NextResponse.json(
      { success: false, error: result.error ?? "Failed to delete chat data" },
      { status: 400 },
    );
  }

  return NextResponse.json({
    success: true,
    data: result.data,
  });
}
