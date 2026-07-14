import type { Metadata } from "next";
import { LoginForm } from "@/components/admin/LoginForm";
import { LogoMark } from "@/components/brand/Logo";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2.5">
          <LogoMark className="h-6 w-6" />
          <span className="text-xs font-bold uppercase tracking-[0.14em]">
            Unknown Movement
          </span>
        </div>

        <h1 className="mt-8 text-2xl font-semibold tracking-tight">Admin sign in</h1>
        <p className="mt-2 text-sm text-fog">
          Staff only. Everything on the storefront is managed from here.
        </p>

        <LoginForm next={next} />
      </div>
    </div>
  );
}
