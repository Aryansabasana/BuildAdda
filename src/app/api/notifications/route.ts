import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { Notification } from "@/models/Notification";

export async function PATCH(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    await connectDB();

    if (body.markAll) {
      await Notification.updateMany({ userId: user.id, read: false }, { read: true });
    } else if (body.notificationId) {
      await Notification.updateOne(
        { _id: body.notificationId, userId: user.id },
        { read: true }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Notifications PATCH error:", err);
    return NextResponse.json({ error: "Failed to update notifications" }, { status: 500 });
  }
}
