import { createFileRoute } from "@tanstack/react-router";
import Errors from "../pages/Errors";
import { EcmdSupabaseVisualPanel } from "../components/EcmdSupabaseVisualPanel";

function ErrorsWithSupabaseRoute() {
  return (
    <>
      <Errors />
      <EcmdSupabaseVisualPanel />
    </>
  );
}

export const Route = createFileRoute("/errors")({
  component: ErrorsWithSupabaseRoute,
});
