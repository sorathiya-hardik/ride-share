import { notFound } from "next/navigation";
import { verifySession } from "@/lib/session";
import { getRideById } from "@/lib/actions/ride.actions";
import RideDetailClient from "@/components/shared/RideDetailClient";

interface Props {
  params: Promise<{ rideId: string }>;
}

export default async function RideDetailPage({ params }: Props) {
  const { rideId } = await params;
  const { userId, userName } = await verifySession();
  const ride = await getRideById(rideId);

  if (!ride) notFound();

  return <RideDetailClient ride={ride} currentUserId={userId} currentUserName={userName} />;
}
