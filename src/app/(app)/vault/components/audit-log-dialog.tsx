'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import type { FileData, AuditLog } from '@/lib/types';
import {
  History,
  FileLock,
  FileCheck,
  FileKey,
  FileX,
  FilePlus,
  User,
  Clock,
} from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface AuditLogDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  file: FileData | null;
  auditLogs: AuditLog[];
}

const actionIcons = {
  created: <FilePlus className="h-4 w-4 text-green-500" />,
  unlocked: <FileCheck className="h-4 w-4 text-blue-500" />,
  locked: <FileLock className="h-4 w-4 text-yellow-500" />,
  'key-changed': <FileKey className="h-4 w-4 text-purple-500" />,
  deleted: <FileX className="h-4 w-4 text-red-500" />,
  'failed-unlock': <FileLock className="h-4 w-4 text-destructive" />,
};

const actionDescriptions = {
  created: 'File created and added to the vault.',
  unlocked: 'File was successfully unlocked.',
  locked: 'File was manually locked.',
  'key-changed': 'Secret key for the file was changed.',
  deleted: 'File was permanently deleted.',
  'failed-unlock': 'A failed attempt was made to unlock the file.',
};


export default function AuditLogDialog({
  isOpen,
  onOpenChange,
  file,
  auditLogs,
}: AuditLogDialogProps) {
  if (!file) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <History /> Audit Log
          </DialogTitle>
          <DialogDescription>
            Showing history for <Badge variant="secondary">{file.name}</Badge>
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="h-96 w-full pr-4">
          <div className="space-y-6">
            <TooltipProvider>
              {auditLogs.length > 0 ? (
                auditLogs.map((log) => (
                  <div key={log.id} className="flex gap-4 items-start">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted">
                        <Tooltip>
                            <TooltipTrigger asChild>
                                {actionIcons[log.action]}
                            </TooltipTrigger>
                            <TooltipContent side="right">
                                <p>{actionDescriptions[log.action]}</p>
                            </TooltipContent>
                        </Tooltip>
                    </div>
                    <div className="flex-grow">
                      <p className="font-semibold capitalize text-sm">{log.action.replace('-', ' ')}</p>
                      <div className="text-xs text-muted-foreground flex items-center gap-4 mt-1">
                        <span className="flex items-center gap-1"><User className="h-3 w-3" /> {log.user}</span>
                        <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {new Date(log.timestamp).toLocaleString()}</span>
                      </div>
                      {log.details && (
                        <p className="text-xs text-muted-foreground mt-2 bg-muted/50 p-2 rounded-md border">{log.details}</p>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center text-muted-foreground py-16">
                  <p>No audit history available for this file.</p>
                </div>
              )}
            </TooltipProvider>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
