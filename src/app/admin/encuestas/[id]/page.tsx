import PollDetailAdmin from "./poll-detail-admin";

export default async function AdminPollDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <div className="space-y-6">
      <PollDetailAdmin pollId={id} />
    </div>
  );
}
