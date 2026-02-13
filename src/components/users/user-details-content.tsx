import { ChevronDown } from "lucide-react";
import { Avatar } from "@/src/components/ui/avatar/avatar";
import type { User } from "@/types/users";

type DetailValue = string | number | null | undefined;

type DetailEntry = {
  label: string;
  value: DetailValue;
};

type DetailsGridProps = {
  entries: DetailEntry[];
  hideEmpty?: boolean;
};

function toDisplayName(user: User) {
  const fullName = `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim();
  return fullName || user.username || `User #${user.id}`;
}

function formatDate(value?: string) {
  if (!value) {
    return "N/A";
  }

  const parsedDate = new Date(value);
  if (Number.isNaN(parsedDate.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric"
  }).format(parsedDate);
}

function hasValue(value: DetailValue) {
  if (typeof value === "number") {
    return !Number.isNaN(value);
  }

  if (typeof value === "string") {
    return value.trim().length > 0;
  }

  return false;
}

function toDisplayValue(value: DetailValue) {
  if (typeof value === "number") {
    return String(value);
  }

  if (typeof value === "string") {
    const normalized = value.trim();
    return normalized || "N/A";
  }

  return "N/A";
}

function DetailsGrid({ entries, hideEmpty = false }: DetailsGridProps) {
  const rows = hideEmpty ? entries.filter((entry) => hasValue(entry.value)) : entries;

  if (rows.length === 0) {
    return null;
  }

  return (
    <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
      {rows.map((entry) => (
        <div key={entry.label} className="space-y-1">
          <dt className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
            {entry.label}
          </dt>
          <dd
            className="text-sm font-medium text-foreground break-words"
            title={toDisplayValue(entry.value)}
          >
            {toDisplayValue(entry.value)}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function CollapsibleDetailsSection({
  title,
  entries
}: {
  title: string;
  entries: DetailEntry[];
}) {
  if (!entries.some((entry) => hasValue(entry.value))) {
    return null;
  }

  return (
    <details className="group rounded-lg border border-border bg-muted/20">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-foreground transition-colors duration-150 hover:bg-muted/50">
        <span>{title}</span>
        <ChevronDown
          className="h-4 w-4 text-neutral-500 transition-transform duration-200 group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>
      <div className="border-t border-border px-3 pb-3 pt-3">
        <DetailsGrid entries={entries} hideEmpty />
      </div>
    </details>
  );
}

export default function UserDetailsContent({ user }: { user: User }) {
  const fullName = toDisplayName(user);

  const identityEntries: DetailEntry[] = [
    { label: "Full name", value: fullName },
    { label: "Username", value: user.username },
    { label: "Gender", value: user.gender },
    { label: "Age", value: user.age },
    { label: "Birth date", value: formatDate(user.birthDate) },
    { label: "Role", value: user.role }
  ];

  const contactEntries: DetailEntry[] = [
    { label: "Email", value: user.email },
    { label: "Phone", value: user.phone }
  ];

  const addressEntries: DetailEntry[] = [
    { label: "Address line", value: user.address?.address },
    { label: "City", value: user.address?.city },
    { label: "State", value: user.address?.state },
    { label: "Country", value: user.address?.country },
    { label: "Postal code", value: user.address?.postalCode }
  ];

  const companyEntries: DetailEntry[] = [
    { label: "Company name", value: user.company?.name },
    { label: "Title", value: user.company?.title },
    { label: "Department", value: user.company?.department }
  ];

  const bankEntries: DetailEntry[] = [
    { label: "Card type", value: user.bank?.cardType },
    { label: "Card number", value: user.bank?.cardNumber },
    { label: "Card expire", value: user.bank?.cardExpire },
    { label: "Currency", value: user.bank?.currency },
    { label: "IBAN", value: user.bank?.iban }
  ];

  const cryptoEntries: DetailEntry[] = [
    { label: "Coin", value: user.crypto?.coin },
    { label: "Wallet", value: user.crypto?.wallet },
    { label: "Network", value: user.crypto?.network }
  ];

  const otherEntries: DetailEntry[] = [
    { label: "Blood group", value: user.bloodGroup },
    { label: "Height", value: user.height },
    { label: "Weight", value: user.weight },
    { label: "Eye color", value: user.eyeColor },
    { label: "University", value: user.university },
    { label: "IP", value: user.ip },
    { label: "MAC", value: user.mac },
    { label: "EIN", value: user.ein },
    { label: "SSN", value: user.ssn },
    { label: "User agent", value: user.userAgent }
  ];

  const hasAdditionalDetails = [bankEntries, cryptoEntries, otherEntries].some((entries) =>
    entries.some((entry) => hasValue(entry.value))
  );

  return (
    <div className="space-y-6">
      <header className="flex items-center gap-4 rounded-lg border border-border bg-muted/20 p-4">
        <Avatar
          className="h-14 w-14 border border-border"
          src={user.image}
          name={fullName}
          alt={`${fullName} avatar`}
          fallbackImageSrc="/images/avatar-fallback.png"
        />

        <div className="min-w-0">
          <h3 className="truncate text-lg font-semibold text-foreground" title={fullName}>
            {fullName}
          </h3>
          <p className="truncate text-sm text-neutral-500" title={user.username || "N/A"}>
            @{user.username || "unknown"}
          </p>
        </div>
      </header>

      <section className="space-y-3">
        <h4 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">
          Identity
        </h4>
        <DetailsGrid entries={identityEntries} />
      </section>

      <section className="space-y-3">
        <h4 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">
          Contact
        </h4>
        <DetailsGrid entries={contactEntries} />
      </section>

      <section className="space-y-3">
        <h4 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">
          Address
        </h4>
        <DetailsGrid entries={addressEntries} />
      </section>

      <section className="space-y-3">
        <h4 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">
          Company
        </h4>
        <DetailsGrid entries={companyEntries} />
      </section>

      {hasAdditionalDetails ? (
        <section className="space-y-2">
          <h4 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">
            Additional details
          </h4>
          <CollapsibleDetailsSection title="Bank" entries={bankEntries} />
          <CollapsibleDetailsSection title="Crypto" entries={cryptoEntries} />
          <CollapsibleDetailsSection title="Other" entries={otherEntries} />
        </section>
      ) : null}
    </div>
  );
}

