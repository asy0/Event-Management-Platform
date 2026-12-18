import { PageShell } from "@/components/page-shell";

export default function ContentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <PageShell>{children}</PageShell>;
}
