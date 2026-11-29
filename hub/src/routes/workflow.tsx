import { createFileRoute } from "@tanstack/react-router";
import Workflow from "../pages/Workflow";
import { EcmdSupabaseVisualPanel } from "../components/EcmdSupabaseVisualPanel";

function WorkflowWithSupabaseRoute() {
  return (
    <>
      <Workflow />
      <EcmdSupabaseVisualPanel />
    </>
  );
}

export const Route = createFileRoute("/workflow")({
  component: WorkflowWithSupabaseRoute,
});
