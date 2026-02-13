"use client";

import { Button } from "@/src/components/ui/button/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/src/components/ui/dialog/dialog";
import type { User } from "@/types/users";

type DeleteUserDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user?: User | null;
  isDeleting?: boolean;
  onConfirm: () => Promise<void> | void;
};

function toDisplayName(user?: User | null) {
  if (!user) {
    return "";
  }

  const fullName = `${user.firstName} ${user.lastName}`.trim();
  return fullName || user.username || `User #${user.id}`;
}

export default function DeleteUserDialog({
  open,
  onOpenChange,
  user,
  isDeleting = false,
  onConfirm
}: DeleteUserDialogProps) {
  const label = toDisplayName(user);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Delete user</DialogTitle>
          <DialogDescription>
            This action removes <span className="font-medium text-foreground">{label}</span>.
            You can&apos;t undo this action.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <Button
            variant="secondary"
            onClick={() => onOpenChange(false)}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button
            className="bg-red-600 hover:bg-red-700"
            onClick={() => {
              void onConfirm();
            }}
            disabled={isDeleting}
          >
            {isDeleting ? "Deleting..." : "Delete User"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

