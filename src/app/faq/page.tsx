import { redirect } from "next/navigation";

export default function LegacyFaqRedirectPage() {
  redirect("/help");
}
