import type { ReactNode } from "react";
import { Clarity } from "@/components/sites/htmldemo-destry/Clarity";
import { DestryShell } from "@/components/sites/htmldemo-destry/DestryShell";

/**
 * Saving in the admin refreshes the pages at once. This also catches the changes it does not see: a new version of the
 * site, built with an older catalogue than the server's, and a restored backup.
 */
export const revalidate = 60;

export default function DestryLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <DestryShell>{children}</DestryShell>
      {/* Here and not in the root layout: the admin shows customers' messages, which must not be recorded. */}
      <Clarity />
    </>
  );
}
