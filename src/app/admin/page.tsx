import React from "react";
import { redirect } from "next/navigation";
import { getAdminSessionFromCookies } from "@/lib/auth";
import { getCmsContent } from "@/lib/cms";
import AdminDashboardClient from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getAdminSessionFromCookies();
  if (!session) {
    redirect("/admin/login/");
  }

  const initialContent = await getCmsContent();

  return (
    <AdminDashboardClient
      user={{
        username: session.username,
        displayName: session.displayName,
      }}
      initialContent={initialContent}
    />
  );
}
