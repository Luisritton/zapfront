import { intakeFromFormData, intakeToConfig, validateIntake } from "@/lib/intake";
import { rateLimit } from "@/lib/rate-limit";
import { saveIntake, storeEnabled } from "@/lib/store";

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`intake:${ip}`, 10)) return Response.json({ error: "Too many submissions" }, { status: 429 });

  const fd = await request.formData().catch(() => null);
  if (!fd) return Response.json({ error: "Invalid form" }, { status: 400 });

  const intake = intakeFromFormData(fd, fd.get("formLanguage") === "en" ? "en" : "pt");
  const errors = validateIntake(intake);
  if (errors.length) return Response.json({ errors }, { status: 400 });

  const id = `${new Date().toISOString().slice(0, 10)}_${intake.company.businessName.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40)}_${Math.random().toString(36).slice(2, 6)}`;
  const record = { id, intake, config: intakeToConfig(intake) };

  if (!storeEnabled()) {
    console.warn("Intake store not configured; returning data for manual download.");
    return Response.json({ saved: false, intake }, { status: 503 });
  }
  try {
    await saveIntake(id, record);
    return Response.json({ saved: true, id });
  } catch (err) {
    console.error("Failed to save intake", err);
    return Response.json({ saved: false, intake }, { status: 503 });
  }
}
