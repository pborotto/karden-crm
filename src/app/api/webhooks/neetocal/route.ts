import { NextRequest, NextResponse } from "next/server";
import { getLeads, updateLeadStage, createLead, updateLeadProperties } from "@/lib/notion";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // NeetoCal webhook payload structure
    const event = body.event || body.type;
    const booking = body.data || body.booking || body;

    const clientEmail = booking.client_email || booking.email || "";
    const clientName = booking.client_name || booking.name || "";
    const clientPhone = booking.client_phone || booking.phone || "";
    const hostEmail = booking.host_email || booking.organizer_email || "";
    const meetingTime = booking.start_time || booking.scheduled_at || "";
    const bookingId = booking.id || booking.sid || "";

    if (!clientEmail && !clientPhone) {
      return NextResponse.json({ ok: true, skipped: "no client info" });
    }

    // Try to find matching lead by email or phone
    const allLeads = await getLeads();
    let matchedLead = allLeads.find(
      (l) =>
        (clientEmail && l.email && l.email.toLowerCase() === clientEmail.toLowerCase()) ||
        (clientPhone && l.whatsapp && l.whatsapp.replace(/\D/g, "") === clientPhone.replace(/\D/g, ""))
    );

    if (event === "booking.created" || event === "booking_created" || !event) {
      if (matchedLead) {
        // Update existing lead to "agendado"
        await updateLeadStage(matchedLead.id, "agendado");
        if (meetingTime) {
          await updateLeadProperties(matchedLead.id, {
            "Data Reunião": { date: { start: meetingTime } },
            "NeetoCal ID": { rich_text: [{ text: { content: String(bookingId) } }] },
          });
        }
      } else {
        // Create new lead as "agendado"
        const newLead = await createLead({
          nome: clientName || clientEmail,
          email: clientEmail,
          whatsapp: clientPhone,
          consultor: "", // Will need to match host email to closer
          source: "trafego",
        });

        // Move to agendado
        await updateLeadStage(newLead.id, "agendado");
        if (meetingTime) {
          await updateLeadProperties(newLead.id, {
            "Data Reunião": { date: { start: meetingTime } },
            "NeetoCal ID": { rich_text: [{ text: { content: String(bookingId) } }] },
          });
        }
      }
    }

    if (event === "booking.cancelled" || event === "booking_cancelled") {
      if (matchedLead && matchedLead.stage === "agendado") {
        await updateLeadStage(matchedLead.id, "lead");
      }
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("NeetoCal webhook error:", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
