import { redirect } from "next/navigation";

export default function LegacyCopyrightRedirectPage() {
  redirect("/legal-notices");
}
