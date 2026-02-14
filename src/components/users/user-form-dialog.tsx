"use client";

import { useEffect, useMemo, useState } from "react";
import { Lightbulb } from "lucide-react";
import { z } from "zod";
import { Button } from "@/src/components/ui/button/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/src/components/ui/dialog/dialog";
import AdvancedSelect, { type AdvancedSelectItem } from "@/src/components/ui/advanced-select/advanced-select";
import { Input } from "@/src/components/ui/input/input";
import type { CreateUserPayload, UpdateUserPayload, User } from "@/types/users";

type UserFormDialogMode = "create" | "edit";

type UserFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: UserFormDialogMode;
  user?: User | null;
  isSubmitting?: boolean;
  onSubmit: (payload: CreateUserPayload | UpdateUserPayload) => Promise<void> | void;
};

const userFormSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required."),
  lastName: z.string().trim().min(1, "Last name is required."),
  email: z.string().trim().email("Enter a valid email."),
  phone: z.string().trim().min(3, "Phone is required."),
  gender: z.enum(["male", "female"], {
    message: "Select a gender.",
  }),
  age: z.coerce.number().int().min(1, "Age must be at least 1.").max(120, "Age must be below 121."),
  username: z.string().trim().min(3, "Username must be at least 3 characters."),
  role: z.enum(["admin", "moderator", "user"]).optional(),
  companyName: z.string().trim().optional(),
  companyTitle: z.string().trim().optional(),
});

type UserFormValues = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  gender: "male" | "female";
  age: string;
  username: string;
  role: "" | "admin" | "moderator" | "user";
  companyName: string;
  companyTitle: string;
};

type UserFormErrors = Partial<Record<keyof UserFormValues, string>>;

const NO_ROLE_VALUE = "__none_role__";
const GENDER_ITEMS: AdvancedSelectItem[] = [
  { label: "Female", value: "female" },
  { label: "Male", value: "male" },
];
const ROLE_ITEMS: AdvancedSelectItem[] = [
  { label: "No role", value: NO_ROLE_VALUE },
  { label: "Admin", value: "admin" },
  { label: "Moderator", value: "moderator" },
  { label: "User", value: "user" },
];

function resolveSingleValue(value: string | string[]): string {
  return Array.isArray(value) ? (value[0] ?? "") : value;
}

function resolveDefaultGender(user?: User | null): "male" | "female" {
  return user?.gender === "female" ? "female" : "male";
}

function toInitialValues(user?: User | null): UserFormValues {
  return {
    firstName: user?.firstName ?? "",
    lastName: user?.lastName ?? "",
    email: user?.email ?? "",
    phone: user?.phone ?? "",
    gender: resolveDefaultGender(user),
    age: typeof user?.age === "number" ? String(user.age) : "",
    username: user?.username ?? "",
    role: user?.role === "admin" || user?.role === "moderator" || user?.role === "user" ? user.role : "",
    companyName: user?.company?.name ?? "",
    companyTitle: user?.company?.title ?? "",
  };
}

export default function UserFormDialog({ open, onOpenChange, mode, user, isSubmitting = false, onSubmit }: UserFormDialogProps) {
  const initialValues = useMemo(() => toInitialValues(user), [user]);
  const [values, setValues] = useState<UserFormValues>(initialValues);
  const [errors, setErrors] = useState<UserFormErrors>({});

  useEffect(() => {
    if (!open) {
      return;
    }

    setValues(initialValues);
    setErrors({});
  }, [initialValues, open]);

  function updateValue<Key extends keyof UserFormValues>(key: Key, value: UserFormValues[Key]) {
    setValues((previous) => ({
      ...previous,
      [key]: value,
    }));

    if (errors[key]) {
      setErrors((previous) => {
        const next = { ...previous };
        delete next[key];
        return next;
      });
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = userFormSchema.safeParse({
      ...values,
      role: values.role || undefined,
    });

    if (!parsed.success) {
      const nextErrors: UserFormErrors = {};
      const flattened = parsed.error.flatten().fieldErrors;

      for (const [key, messages] of Object.entries(flattened)) {
        const firstMessage = messages?.[0];
        if (!firstMessage) {
          continue;
        }

        nextErrors[key as keyof UserFormValues] = firstMessage;
      }

      setErrors(nextErrors);
      return;
    }

    const payload: CreateUserPayload = {
      firstName: parsed.data.firstName,
      lastName: parsed.data.lastName,
      email: parsed.data.email,
      phone: parsed.data.phone,
      gender: parsed.data.gender,
      age: parsed.data.age,
      username: parsed.data.username,
      role: parsed.data.role,
      company:
        parsed.data.companyName || parsed.data.companyTitle
          ? {
              name: parsed.data.companyName || undefined,
              title: parsed.data.companyTitle || undefined,
            }
          : undefined,
    };

    await Promise.resolve(onSubmit(payload));
  }

  const title = mode === "create" ? "Add user" : "Edit user";
  const description = mode === "create" ? "Create a new user record." : `Update user #${user?.id ?? ""}.`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[88vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
          {mode === "create" ? (
            <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-900 dark:border-amber-900/40 dark:bg-amber-950/30 dark:text-amber-100">
              <Lightbulb className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <p className="text-sm leading-6">
                Adding a new user will not add it into the server.
                <br />
                It will simulate a POST request and will return the new created user with a new id.
              </p>
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="First Name"
              value={values.firstName}
              onChange={(event) => updateValue("firstName", event.target.value)}
              errorText={errors.firstName}
              size="md"
            />
            <Input
              label="Last Name"
              value={values.lastName}
              onChange={(event) => updateValue("lastName", event.target.value)}
              errorText={errors.lastName}
              size="md"
            />
            <Input
              label="Email"
              type="email"
              value={values.email}
              onChange={(event) => updateValue("email", event.target.value)}
              errorText={errors.email}
              size="md"
            />
            <Input
              label="Phone"
              value={values.phone}
              onChange={(event) => updateValue("phone", event.target.value)}
              errorText={errors.phone}
              size="md"
            />
            <div className="space-y-1.5">
              <AdvancedSelect
                label="Gender"
                value={values.gender}
                onChange={(nextValue) => updateValue("gender", resolveSingleValue(nextValue) as "male" | "female")}
                items={GENDER_ITEMS}
                searchable={false}
              />
              {errors.gender ? <p className="text-xs font-medium text-red-500">{errors.gender}</p> : null}
            </div>
            <Input
              label="Age"
              type="number"
              min={1}
              value={values.age}
              onChange={(event) => updateValue("age", event.target.value)}
              errorText={errors.age}
              size="md"
            />
            <Input
              label="Username"
              value={values.username}
              onChange={(event) => updateValue("username", event.target.value)}
              errorText={errors.username}
              size="md"
            />
            <div className="space-y-1.5">
              <AdvancedSelect
                label="Role"
                value={values.role || NO_ROLE_VALUE}
                onChange={(nextValue) => {
                  const resolvedValue = resolveSingleValue(nextValue);
                  updateValue("role", resolvedValue === NO_ROLE_VALUE ? "" : (resolvedValue as UserFormValues["role"]));
                }}
                items={ROLE_ITEMS}
                searchable={false}
              />
              {errors.role ? <p className="text-xs font-medium text-red-500">{errors.role}</p> : null}
            </div>
            <Input
              label="Company Name"
              value={values.companyName}
              onChange={(event) => updateValue("companyName", event.target.value)}
              errorText={errors.companyName}
              size="md"
            />
            <Input
              label="Company Title"
              value={values.companyTitle}
              onChange={(event) => updateValue("companyTitle", event.target.value)}
              errorText={errors.companyTitle}
              size="md"
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="secondary" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : mode === "create" ? "Create User" : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
