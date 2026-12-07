import { StudioProvider } from "@/components/studio/studio-context";
import { StudioShell } from "@/components/studio/studio-shell";

export default function StudioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <StudioProvider>
      <StudioShell>{children}</StudioShell>
    </StudioProvider>
  );
}
