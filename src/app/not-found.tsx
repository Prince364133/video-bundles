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
          This story page could not be located.
        </h1>
        <p className="text-[length:var(--text-lead)] leading-relaxed text-[var(--color-ink-secondary)]">
          The page you requested is unavailable or has moved during our platform
          preview transition. Explore the preview catalogue, Help Centre, or
          return home.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <ButtonLink href="/">Return Home</ButtonLink>
          <ButtonLink href="/catalogue" variant="secondary">
            Explore Catalogue Shell
          </ButtonLink>
          <ButtonLink href="/help" variant="ghost">
            Help Centre
          </ButtonLink>
        </div>
      </Container>
    </SectionWrapper>
  );
}
