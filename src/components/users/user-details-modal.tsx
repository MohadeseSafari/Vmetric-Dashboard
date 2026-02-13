"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/src/components/ui/button/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from "@/src/components/ui/dialog/dialog";
import { Empty } from "@/src/components/ui/empty/empty";
import { Skeleton } from "@/src/components/ui/skeleton/skeleton";
import UserDetailsContent from "@/src/components/users/user-details-content";
import { endpointUrls } from "@/lib/endpointUrls";
import type { User } from "@/types/users";

type UserDetailsModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: number | null;
};

function UserDetailsModalSkeleton() {
  return (
    <section className="space-y-6">
      <div className="flex items-center gap-4 rounded-lg border border-border bg-muted/20 p-4">
        <Skeleton className="h-14 w-14 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-24" />
        </div>
      </div>

      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="space-y-3">
          <Skeleton className="h-4 w-24" />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Skeleton className="h-12 w-full rounded-lg" />
            <Skeleton className="h-12 w-full rounded-lg" />
          </div>
        </div>
      ))}
    </section>
  );
}

function resolveErrorMessage(body: unknown, fallback: string) {
  if (typeof body === "string" && body.trim().length > 0) {
    return body;
  }

  if (typeof body === "object" && body !== null) {
    const payload = body as Record<string, unknown>;
    const message = payload.message ?? payload.error;
    if (typeof message === "string" && message.trim().length > 0) {
      return message;
    }
  }

  return fallback;
}

export default function UserDetailsModal({
  open,
  onOpenChange,
  userId
}: UserDetailsModalProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const cacheRef = useRef<Record<number, User>>({});

  useEffect(() => {
    if (!open || !userId) {
      return;
    }

    const targetUserId = userId;
    const cachedUser = cacheRef.current[targetUserId] ?? null;
    setUser(cachedUser);
    setErrorMessage(null);
    setIsLoading(!cachedUser);

    const controller = new AbortController();

    async function loadUserDetails() {
      try {
        const response = await fetch(endpointUrls.internal.users.byId(targetUserId), {
          method: "GET",
          headers: {
            Accept: "application/json"
          },
          cache: "no-store",
          signal: controller.signal
        });

        const body = (await response.json().catch(() => null)) as unknown;

        if (!response.ok) {
          throw new Error(resolveErrorMessage(body, "Unable to load user details."));
        }

        cacheRef.current[targetUserId] = body as User;
        setUser(body as User);
        setErrorMessage(null);
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        if (!cachedUser) {
          setUser(null);
        }

        setErrorMessage(
          error instanceof Error ? error.message : "Unable to load user details."
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void loadUserDetails();

    return () => {
      controller.abort();
    };
  }, [open, reloadToken, userId]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[min(96vw,920px)] max-h-[92vh] overflow-hidden p-0">
        <DialogHeader className="border-b border-border px-6 py-4">
          <DialogTitle>User details</DialogTitle>
          <DialogDescription>
            {userId ? `Complete profile for user #${userId}.` : "Complete user profile."}
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[calc(92vh-88px)] overflow-y-auto px-6 py-5">
          {isLoading && !user ? <UserDetailsModalSkeleton /> : null}

          {!isLoading && !user && errorMessage ? (
            <Empty
              title="Could not load user details"
              description={errorMessage}
              action={
                <Button
                  variant="secondary"
                  onClick={() => setReloadToken((current) => current + 1)}
                >
                  Retry
                </Button>
              }
            />
          ) : null}

          {!isLoading && !user && !errorMessage ? (
            <Empty
              title="User not found"
              description="The selected user could not be loaded."
            />
          ) : null}

          {user ? <UserDetailsContent user={user} /> : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}

