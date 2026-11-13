import { Button } from '@wing/ui/components/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@wing/ui/components/dialog';

import type { ConfirmOptions } from '@/shared/providers/confirm-context';

interface ConfirmDialogProps {
  options: ConfirmOptions | null;
  onSettle: (confirmed: boolean) => void;
}

export function ConfirmDialog({ options, onSettle }: ConfirmDialogProps) {
  return (
    <Dialog
      open={options !== null}
      onOpenChange={(open) => {
        if (!open) {
          onSettle(false);
        }
      }}
    >
      {options !== null && (
        <DialogContent role="alertdialog">
          <DialogHeader>
            <DialogTitle>{options.title}</DialogTitle>
            <DialogDescription className="leading-relaxed whitespace-pre-line">{options.description}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                onSettle(false);
              }}
            >
              {options.cancelLabel ?? '취소'}
            </Button>
            <Button
              autoFocus
              variant={options.destructive === true ? 'destructive' : 'default'}
              onClick={() => {
                onSettle(true);
              }}
            >
              {options.confirmLabel}
            </Button>
          </DialogFooter>
        </DialogContent>
      )}
    </Dialog>
  );
}
