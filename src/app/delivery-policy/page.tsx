import { redirect } from "next/navigation";

export default function LegacyDeliveryPolicyRedirectPage() {
  redirect("/terms");
}
