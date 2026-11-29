import { Suspense, type ReactNode } from "react";
import { SiteHeader } from "@/app/site-header";
import { requireUser } from "@/lib/auth";
import { getNotices } from "@/lib/notices";

export const instant = false;

/** Notices need several queries; stream them in so the page itself is never blocked by them. */
async function HeaderWithNotices({ displayName, canReview }: { displayName: string; canReview: boolean }) {
  const notices = await getNotices(canReview);
  return <SiteHeader displayName={displayName} notices={notices} />;
}

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  return (
    <>
      <Suspense fallback={<SiteHeader displayName={user.displayName} notices={[]} />}>
        <HeaderWithNotices displayName={user.displayName} canReview={user.canReview} />
      </Suspense>
      {children}
    </>
  );
}
