import React from "react";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { EcmdSupabaseVisualPanel } from "../components/EcmdSupabaseVisualPanel";

describe("EcmdSupabaseVisualPanel", () => {
  it("renders machine-readable #ecmd-supabase-live-json node for 0ms Chrome Side Panel visuals", () => {
    const { container } = render(<EcmdSupabaseVisualPanel />);
    const pre = container.querySelector("#ecmd-supabase-live-json");
    expect(pre).toBeInTheDocument();
    const parsed = JSON.parse(pre?.textContent || "{}");
    expect(parsed.projectRef).toBe("lvynkeuceiqxafgpgdvs");
    expect(parsed.counts).toBeDefined();
  });
});
