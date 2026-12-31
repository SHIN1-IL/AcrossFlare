import { describe, expect, it } from "vitest";
import { workspaceManualPanelUrl } from "@/lib/workspace-manual-panel";

describe("workspaceManualPanelUrl", () => {
  it("returns null when the panel URL is missing", () => {
    expect(workspaceManualPanelUrl("")).toBeNull();
    expect(workspaceManualPanelUrl("   ")).toBeNull();
  });

  it("accepts http and https panel URLs", () => {
    expect(workspaceManualPanelUrl("http://203.0.113.10:2053/secret/panel/clients")).toBe(
      "http://203.0.113.10:2053/secret/panel/clients"
    );
    expect(workspaceManualPanelUrl("https://panel.example/panel/clients")).toBe(
      "https://panel.example/panel/clients"
    );
  });

  it("rejects credentials and non-http schemes", () => {
    expect(workspaceManualPanelUrl("javascript:alert(1)")).toBeNull();
    expect(workspaceManualPanelUrl("http://user:pass@203.0.113.10:2053/panel")).toBeNull();
    expect(workspaceManualPanelUrl("not a url")).toBeNull();
  });
});
