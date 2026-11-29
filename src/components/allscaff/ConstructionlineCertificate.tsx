/**
 * ConstructionlineCertificate
 * Thin wrapper around AccreditationCertificate for the Constructionline Gold
 * certificate. Keeps existing import paths in index.tsx and about-us.tsx
 * working without changes.
 */
import AccreditationCertificate from './AccreditationCertificate';

interface Props {
  variant?: 'inline' | 'compact';
}

export default function ConstructionlineCertificate({ variant = 'inline' }: Props) {
  return (
    <AccreditationCertificate
      filePath="/assets/constructionline-gold-certificate.pdf"
      label="Constructionline Gold Member Certificate — All Scaffolding Services Kent Ltd, Registration No. 1394354, issued 1 October 2026"
      downloadName="Constructionline-Gold-Certificate-All-Scaffolding-Services-Kent"
      title="Constructionline Gold"
      meta="Registration No. 1394354 — Issued 1 October 2026"
      variant={variant}
    />
  );
}
