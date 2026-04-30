import DashboardShell from "@/components/shared/DashboardShell";
import SessionHydrator from "@/components/shared/SessionHydrator";
import { verifySession } from "@/lib/session";
import { db } from "@/lib/db";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { userId, userName } = await verifySession();

  const user = await db.user.findUnique({
    where: { id: userId },
    select: { email: true, walletBalance: true },
  });

  const notifications = await db.notification.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 30,
  });

  const serializedNotifications = notifications.map((n) => ({
    id: n.id,
    type: n.type,
    message: n.message,
    isRead: n.isRead,
    createdAt: n.createdAt.toISOString(),
    relatedRideId: n.relatedRideId,
    relatedRequestId: n.relatedRequestId,
  }));

  return (
    <>
      <SessionHydrator
        userId={userId}
        userName={userName}
        userEmail={user?.email}
        walletBalance={Number(user?.walletBalance ?? 0)}
        notifications={serializedNotifications}
      />
      <DashboardShell>{children}</DashboardShell>
    </>
  );
}
