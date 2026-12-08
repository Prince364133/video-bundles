import { Container } from "@/components/layout/Container";
import { SectionWrapper } from "@/components/layout/SectionWrapper";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <SectionWrapper surface="canvas" spacing="spacious">
      <Container variant="reading" className="space-y-6 py-8">
        <Badge tone="brand">Page Not Found • 404</Badge>
        <h1 className="font-serif text-[length:var(--text-h1)] font-semibold leading-[var(--leading-heading)]">
          This page could not be located.
        </h1>
        <p className="text-[length:var(--text-lead)] leading-relaxed text-[var(--color-ink-secondary)]">
          Only the main Crimson Romance homepage preview is active right now.
          Return to the homepage to view our editorial standards and safe
          preview items.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <ButtonLink href="/">Return Home</ButtonLink>
        </div>
      </Container>
    </SectionWrapper>
  );
}
