import React, { useState } from 'react';
import { api } from '../services/api';
import { AlertTriangle, Trash2, RefreshCw } from 'lucide-react';
import { Dialog, DialogContent } from './ui/Dialog';
import { Button } from './ui/Button';

export default function DeleteServerModal({ server, isOpen, onClose, onDeleted }) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!server) return null;

  const handleDelete = async () => {
    setErrorMsg('');
    setIsDeleting(true);

    try {
      await api.deleteServer(server._id);
      if (onDeleted) {
        onDeleted(server._id);
      }
      onClose();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to delete server');
      setIsDeleting(false);
    }
  };

  return (
    <Dialog open={Boolean(isOpen)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        title="Delete Server"
        description="Permanently revoke host access and remove telemetry"
        icon={AlertTriangle}
        onClose={onClose}
        className="max-w-md"
      >
        <div className="space-y-4">
          <div className="p-3.5 rounded-md bg-subtle border border-line space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-fg-secondary">Server Name</span>
              <span className="font-semibold text-fg">{server.name}</span>
            </div>
            <div className="flex items-center justify-between font-mono">
              <span className="text-fg-secondary">Address</span>
              <span className="text-fg">
                {server.hostname}:{server.port || 22}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-fg-secondary">OS</span>
              <span className="text-fg capitalize">
                {server.os?.distroName || server.os?.distro || 'Linux'}
              </span>
            </div>
          </div>

          <p className="text-xs text-fg-secondary leading-relaxed">
            This will immediately stop telemetry collection for this host, remove all historical CPU, RAM, and disk metrics, and delete associated alert rules.
          </p>

          {errorMsg && (
            <div className="p-3 rounded-md bg-rose-500/10 border border-rose-500/25 text-rose-600 dark:text-rose-400 text-xs">
              {errorMsg}
            </div>
          )}

          <div className="pt-2 flex items-center justify-end gap-2 border-t border-line">
            <Button variant="ghost" size="sm" onClick={onClose} disabled={isDeleting}>
              Cancel
            </Button>
            <Button variant="danger" size="sm" onClick={handleDelete} disabled={isDeleting}>
              {isDeleting ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Deleting...</span>
                </>
              ) : (
                <>
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Server</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
