export function AuthHeading({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8">
      <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
      {children && <p className="mt-2 text-text-secondary">{children}</p>}
    </div>
  );
}

export function AuthFooter({ children }: { children: React.ReactNode }) {
  return <div className="mt-8 border-t border-border-subtle pt-6 text-sm text-text-secondary">{children}</div>;
}

export const textLink = "font-semibold text-accent underline-offset-4 hover:underline";
