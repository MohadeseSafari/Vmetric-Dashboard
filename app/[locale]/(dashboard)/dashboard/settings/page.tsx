export default function SettingsPage() {
  return (
    <section className="space-y-6">
      <article className="rounded-xl border border-border bg-card p-6 shadow-sm">
        <h2 className="text-base font-semibold text-foreground">Workspace settings</h2>
        <p className="mt-1 text-sm text-neutral-500">Manage defaults for your team and billing workflow.</p>

        <form className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="space-y-1">
            <label htmlFor="workspace-name" className="text-sm font-medium text-foreground">
              Workspace name
            </label>
            <input
              id="workspace-name"
              defaultValue="Acme Corp"
              className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground shadow-sm transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="billing-email" className="text-sm font-medium text-foreground">
              Billing email
            </label>
            <input
              id="billing-email"
              defaultValue="finance@acme.com"
              className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground shadow-sm transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            />
          </div>
        </form>
      </article>
    </section>
  );
}
