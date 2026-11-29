import { createFileRoute } from "@tanstack/react-router";
import PackagesPage from "../pages/PackagesPage";

export const Route = createFileRoute("/packages")({
  component: PackagesPage,
});
