import { handle } from "@/lib/api";
import { requireUser } from "@/lib/guard";
import { collectReminders } from "@/lib/reminders-server";

// GET /api/reminders/due — reminders due today or overdue for the signed-in user.
// Cron seam: shared hosting can't run a persistent node-cron, so a scheduled
// external HTTP ping (Hostinger cron) hits this to drive notifications later.
// ponytail: returns the current user's due items; a system-token variant that
// sweeps ALL users lands with the notifications slice.
export async function GET() {
  return handle(async () => {
    const user = await requireUser();
    const all = await collectReminders(user.id, new Date());
    const due = all
      .filter((r) => r.overdue || r.daysUntil === 0)
      .sort((a, b) => a.daysUntil - b.daysUntil);
    return { due };
  });
}
