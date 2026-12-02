import { TeleconsultJoinClient } from "@/components/teleconsult-join-client";

export default async function TeleconsultJoinPage({
  searchParams,
}: {
  searchParams: Promise<{ room?: string }>;
}) {
  const { room } = await searchParams;

  return (
    <div className="app-canvas flex min-h-screen items-center justify-center px-4 py-10">
      <TeleconsultJoinClient room={room || ""} />
    </div>
  );
}
