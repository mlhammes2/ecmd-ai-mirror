import { createFileRoute } from "@tanstack/react-router";
import CmsStudio from "../pages/CmsStudio";

export const Route = createFileRoute("/cms")({
  component: CmsStudio,
});
