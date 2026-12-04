import React from 'react';
import * as RadixDialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { cn } from '../../utils/cn';

export function Dialog({ open, onOpenChange, children }) {
  return (
    <RadixDialog.Root open={open} onOpenChange={onOpenChange}>
      {children}
    </RadixDialog.Root>
  );
}

export function DialogContent({ className, title, description, icon: Icon, children, onClose }) {
  return (
    <RadixDialog.Portal>
      <RadixDialog.Overlay className="fixed inset-0 z-50 bg-black/50 dark:bg-black/70 backdrop-blur-[2px] transition-opacity" />
      <RadixDialog.Content
        className={cn(
          'fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2 w-[calc(100%-2rem)] max-w-lg max-h-[90vh] overflow-y-auto rounded-lg bg-surface border border-line shadow-popover p-6 text-fg focus:outline-none',
          className
        )}
      >
        {(title || onClose) && (
          <div className="flex items-start justify-between gap-4 pb-4 mb-4 border-b border-line">
            <div className="flex items-start gap-2.5 min-w-0">
              {Icon && (
                <div className="mt-0.5 p-1.5 rounded-md bg-subtle border border-line text-fg-secondary shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
              )}
              <div className="min-w-0">
                {title && (
                  <RadixDialog.Title className="text-sm font-semibold text-fg leading-snug">
                    {title}
                  </RadixDialog.Title>
                )}
                {description && (
                  <RadixDialog.Description className="text-xs text-fg-secondary mt-0.5">
                    {description}
                  </RadixDialog.Description>
                )}
              </div>
            </div>
            <RadixDialog.Close asChild>
              <button
                type="button"
                aria-label="Close dialog"
                onClick={onClose}
                className="p-1.5 rounded-md text-fg-muted hover:text-fg hover:bg-subtle transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/50"
              >
                <X className="w-4 h-4" />
              </button>
            </RadixDialog.Close>
          </div>
        )}
        {children}
      </RadixDialog.Content>
    </RadixDialog.Portal>
  );
}
