import { Brand } from "@/components/shell/brand";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-page items-center px-4 py-5 sm:px-6 lg:px-8">
        <Brand />
      </header>
      <main id="main" tabIndex={-1} className="flex flex-1 justify-center px-4 pt-8 pb-16 focus:outline-none sm:pt-16">
        <div className="w-full max-w-sm">{children}</div>
      </main>
    </div>
  );
}
