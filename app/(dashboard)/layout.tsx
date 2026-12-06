import { Suspense, type ReactNode } from "react";
import { connection } from "next/server";
import { SiteHeader } from "@/app/site-header";
import { requireUser } from "@/lib/auth";
import { getDataNotices, getNotices } from "@/lib/notices";

export const instant = false;

/** Notices need several queries; stream them in so the page itself is never blocked by them. */
async function HeaderWithNotices({ displayName, canReview }: { displayName: string; canReview: boolean }) {
  const [notices, dataNotices] = await Promise.all([getNotices(canReview), getDataNotices()]);
  return <SiteHeader displayName={displayName} notices={notices} dataIssues={dataNotices.length} />;
}

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  await connection();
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
