import { MessageList } from "@/components/admin/MessageList";
import { formatWhen } from "@/lib/destry/click-report";
import { readInbox } from "@/lib/destry/message-store";
import { requireAdmin } from "@/lib/destry/session";

export default async function MessagesRoute() {
  await requireAdmin();
  const { messages, now } = await readInbox();
  return <MessageList messages={messages.map((message) => ({ ...message, when: formatWhen(message.time, now) }))} />;
}
