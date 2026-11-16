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
  open: boolean;
  options: ConfirmOptions | null;
  returnFocus: HTMLElement | null;
  onSettle: (confirmed: boolean) => void;
}

function canReceiveFocus(element: HTMLElement | null): element is HTMLElement {
  if (!element?.isConnected) {
    return false;
  }
  if (element instanceof HTMLButtonElement || element instanceof HTMLInputElement) {
    return !element.disabled;
  }
  return element.tabIndex >= 0 || element.isContentEditable;
}

export function ConfirmDialog({ open, options, returnFocus, onSettle }: ConfirmDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          onSettle(false);
        }
      }}
    >
      {options !== null && (
        <DialogContent
          role="alertdialog"
          onCloseAutoFocus={(event) => {
            if (canReceiveFocus(returnFocus)) {
              event.preventDefault();
              returnFocus.focus();
            }
          }}
        >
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
