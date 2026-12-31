import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/admin-auth";
import { workspaceManualPanelUrl } from "@/lib/workspace-manual-panel";

export async function GET() {
  const auth = await requirePermission("nodes");
  if ("response" in auth) {
    return auth.response;
  }

  const url = workspaceManualPanelUrl();
  if (!url) {
    return NextResponse.json({ error: "not_configured" }, { status: 404 });
  }

  return NextResponse.redirect(url);
}
