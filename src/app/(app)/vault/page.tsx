'use client';

import { useState } from 'react';
import { MOCK_FILES } from '@/lib/data';
import type { FileData } from '@/lib/types';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from '@/components/ui/card';
import {
  FileText,
  ImageIcon,
  VideoIcon,
  File as FileIcon,
  PlusCircle,
  MoreVertical,
  Lock,
  Trash2,
  KeyRound,
  History,
  Unlock,
  Fingerprint,
  Download,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { buttonVariants } from '@/components/ui/button';
import { voiceBasedUnlock } from '@/ai/flows/voice-based-unlock';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';


const fileIcons = {
  document: <FileText className="h-8 w-8 text-muted-foreground" />,
  image: <ImageIcon className="h-8 w-8 text-muted-foreground" />,
  video: <VideoIcon className="h-8 w-8 text-muted-foreground" />,
  other: <FileIcon className="h-8 w-8 text-muted-foreground" />,
};

type FileWithStatus = FileData & { isUnlocked?: boolean };

export default function VaultPage() {
  const [files, setFiles] = useState<FileWithStatus[]>(MOCK_FILES);
  const [isAddFileDialogOpen, setIsAddFileDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isChangeKeyDialogOpen, setIsChangeKeyDialogOpen] = useState(false);
  const [isUnlockDialogOpen, setIsUnlockDialogOpen] = useState(false);
  const [isBiometricAuthOpen, setIsBiometricAuthOpen] = useState(false);

  const [fileToDelete, setFileToDelete] = useState<FileWithStatus | null>(null);
  const [fileToChangeKey, setFileToChangeKey] = useState<FileWithStatus | null>(null);
  const [fileToUnlock, setFileToUnlock] = useState<FileWithStatus | null>(null);

  const [newFileName, setNewFileName] = useState('');
  const [newSecretKey, setNewSecretKey] = useState('');
  const [enteredSecretKey, setEnteredSecretKey] = useState('');
  
  const { toast } = useToast();

  const handleAddFile = () => {
    if (!newFileName.trim()) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'File name cannot be empty.',
      });
      return;
    }
    const newFile: FileWithStatus = {
      id: (files.length + 1).toString(),
      name: newFileName,
      type: 'document',
      size: '1 KB',
      secretKey: `secret-${Math.floor(Math.random() * 1000)}`,
      dateAdded: new Date().toISOString().split('T')[0],
      isUnlocked: false,
    };
    setFiles([newFile, ...files]);
    setIsAddFileDialogOpen(false);
    setNewFileName('');
    toast({
      title: 'File Added',
      description: `${newFile.name} has been added to your vault.`,
    });
  };

  const openDeleteDialog = (file: FileWithStatus) => {
    setFileToDelete(file);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteFile = () => {
    if (fileToDelete) {
      setFiles(files.filter((file) => file.id !== fileToDelete.id));
      toast({
        title: 'File Deleted',
        description: `${fileToDelete.name} has been deleted.`,
      });
      setIsDeleteDialogOpen(false);
      setFileToDelete(null);
    }
  };

  const openChangeKeyDialog = (file: FileWithStatus) => {
    if (!file.isUnlocked) {
      toast({
        variant: 'destructive',
        title: 'File Locked',
        description: 'You must unlock the file before changing its secret key.',
      });
      return;
    }
    setFileToChangeKey(file);
    setNewSecretKey('');
    setIsChangeKeyDialogOpen(true);
  };

  const handleChangeSecretKey = () => {
    if (!fileToChangeKey || !newSecretKey.trim()) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'New secret key cannot be empty.',
      });
      return;
    }
    setFiles(
      files.map((file) =>
        file.id === fileToChangeKey.id
          ? { ...file, secretKey: newSecretKey }
          : file
      )
    );
    toast({
      title: 'Secret Key Updated',
      description: `The secret key for ${fileToChangeKey.name} has been changed.`,
    });
    setIsChangeKeyDialogOpen(false);
    setFileToChangeKey(null);
    setNewSecretKey('');
  };

  const openUnlockDialog = (file: FileWithStatus) => {
    setFileToUnlock(file);
    setEnteredSecretKey('');
    setIsUnlockDialogOpen(true);
  };

  const handleUnlockAttempt = async (key: string, fileToUnlock: FileWithStatus | null) => {
    if (!fileToUnlock) return;
    
    // Use AI to verify key
    const result = await voiceBasedUnlock({
        voiceDataUri: `data:text/plain;base64,${Buffer.from(key).toString('base64')}`,
        expectedKey: fileToUnlock.secretKey,
    });

    if (result.isUnlocked) {
      if(isUnlockDialogOpen) setIsUnlockDialogOpen(false);
      setFileToUnlock(fileToUnlock); // Make sure fileToUnlock is set for biometric auth
      setIsBiometricAuthOpen(true);
    } else {
      toast({
        variant: 'destructive',
        title: 'Incorrect Secret Key',
        description: 'The key provided does not match. Please try again.',
      });
    }
  };
  
  const handleBiometricAuth = () => {
    if (!fileToUnlock) return;

    setFiles(files.map(f => f.id === fileToUnlock.id ? { ...f, isUnlocked: true } : f));
    toast({
      title: 'Authentication Successful',
      description: `Unlocking file: ${fileToUnlock.name}`,
    });
    
    setIsBiometricAuthOpen(false);
    setFileToUnlock(null);
  };

  const handleDownloadFile = (fileName?: string) => {
    if (!fileName) return;
    toast({
        title: 'Downloading File',
        description: `${fileName} is being downloaded.`,
    });
  };


  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight font-headline">
              File Vault
            </h1>
            <p className="text-muted-foreground">
              All your encrypted files in one secure place.
            </p>
          </div>
          <Button onClick={() => setIsAddFileDialogOpen(true)}>
            <PlusCircle className="mr-2 h-4 w-4" /> Add File
          </Button>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <TooltipProvider>
            {files.map((file) => (
              <Card key={file.id} className="flex flex-col">
                <CardHeader className="flex flex-row items-start justify-between pb-2">
                  <div className="flex items-start gap-4">
                    {fileIcons[file.type]}
                    <CardTitle className="text-base font-medium leading-tight pt-1">
                      {file.name}
                    </CardTitle>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="-mt-2 -mr-2 h-8 w-8 flex-shrink-0"
                      >
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onSelect={() => openUnlockDialog(file)} disabled={file.isUnlocked}>
                        <Unlock className="mr-2 h-4 w-4" />
                        Unlock File
                      </DropdownMenuItem>
                      <DropdownMenuItem onSelect={() => handleDownloadFile(file.name)} disabled={!file.isUnlocked}>
                        <Download className="mr-2 h-4 w-4" />
                        Download
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onSelect={() => openChangeKeyDialog(file)}
                        disabled={!file.isUnlocked}
                      >
                        <KeyRound className="mr-2 h-4 w-4" />
                        Change Secret Key
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onSelect={() =>
                          toast({
                            description: 'This feature is not yet implemented.',
                          })
                        }
                      >
                        <History className="mr-2 h-4 w-4" />
                        View Audit Log
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="text-destructive focus:text-destructive-foreground focus:bg-destructive"
                        onSelect={() => openDeleteDialog(file)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete File
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </CardHeader>
                <CardContent className="flex-grow space-y-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <KeyRound className="h-4 w-4" />
                    <span>Secret Key:</span>
                    <Badge variant="outline" className="font-code">{file.secretKey}</Badge>
                  </div>
                  <div className="flex space-x-4 text-sm text-muted-foreground">
                    <div className="flex items-center">Size: {file.size}</div>
                    <div>|</div>
                    <div className="flex items-center">
                      Added: {file.dateAdded}
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="flex justify-between items-center">
                   {file.isUnlocked ? (
                    <>
                      <Badge variant="secondary" className="flex items-center gap-2 bg-green-500/10 text-green-400 border-green-500/20">
                        <Unlock className="h-3 w-3" />
                        Unlocked
                      </Badge>
                       <Button variant="secondary" size="sm" onClick={() => handleDownloadFile(file.name)}>
                        <Download className="mr-2 h-4 w-4" />
                        Open
                      </Button>
                    </>
                  ) : (
                    <>
                      <Badge variant="outline" className="flex items-center gap-2">
                        <Lock className="h-3 w-3" />
                        Locked
                      </Badge>
                      <Tooltip>
                        <TooltipTrigger asChild>
                           <Button variant="ghost" size="icon" onClick={() => handleUnlockAttempt(file.secretKey, file)}>
                             <KeyRound className="h-4 w-4" />
                             <span className="sr-only">Unlock with key</span>
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Unlock with secret key</p>
                        </TooltipContent>
                      </Tooltip>
                    </>
                  )}
                </CardFooter>
              </Card>
            ))}
          </TooltipProvider>
        </div>
      </div>

      {/* Add File Dialog */}
      <Dialog
        open={isAddFileDialogOpen}
        onOpenChange={setIsAddFileDialogOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add a New File</DialogTitle>
            <DialogDescription>
              Enter the name for your new file. It will be added to your vault. A random secret key will be generated.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="file-name" className="text-right">
                File Name
              </Label>
              <Input
                id="file-name"
                value={newFileName}
                onChange={(e) => setNewFileName(e.target.value)}
                className="col-span-3"
                placeholder="e.g., MySuperSecretPlan.txt"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsAddFileDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button onClick={handleAddFile}>Add File</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Change Secret Key Dialog */}
      <Dialog open={isChangeKeyDialogOpen} onOpenChange={setIsChangeKeyDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change Secret Key</DialogTitle>
            <DialogDescription>
              Enter a new secret key for the file{' '}
              <span className="font-semibold text-foreground">
                {fileToChangeKey?.name}
              </span>
              .
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="secret-key" className="text-right">
                New Key
              </Label>
              <Input
                id="secret-key"
                value={newSecretKey}
                onChange={(e) => setNewSecretKey(e.target.value)}
                className="col-span-3"
                placeholder="Enter new secret key"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsChangeKeyDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleChangeSecretKey}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Unlock File Dialog */}
      <Dialog open={isUnlockDialogOpen} onOpenChange={setIsUnlockDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Unlock File</DialogTitle>
            <DialogDescription>
              Enter the secret key for{' '}
              <span className="font-semibold text-foreground">
                {fileToUnlock?.name}
              </span>{' '}
              to proceed.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="unlock-secret-key" className="text-right">
                Secret Key
              </Label>
              <Input
                id="unlock-secret-key"
                value={enteredSecretKey}
                onChange={(e) => setEnteredSecretKey(e.target.value)}
                className="col-span-3"
                placeholder="Enter secret key"
                onKeyDown={(e) => e.key === 'Enter' && handleUnlockAttempt(enteredSecretKey, fileToUnlock)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsUnlockDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => handleUnlockAttempt(enteredSecretKey, fileToUnlock)}>Unlock</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Biometric Auth Dialog */}
      <Dialog open={isBiometricAuthOpen} onOpenChange={setIsBiometricAuthOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Fingerprint /> Biometric Authentication
            </DialogTitle>
            <DialogDescription>
              To unlock the file <Badge variant="secondary">{fileToUnlock?.name}</Badge>, please authenticate using your device.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-center items-center py-8">
            <Button size="icon" className="h-24 w-24 rounded-full animate-pulse" onClick={handleBiometricAuth}>
                <Fingerprint className="h-12 w-12" />
            </Button>
          </div>
          <DialogFooter>
            <p className="text-xs text-muted-foreground text-center w-full">
              This is a simulation. In a real application, this would trigger your device's biometric sensor.
            </p>
          </DialogFooter>
        </DialogContent>
      </Dialog>


      {/* Delete File Alert Dialog */}
      <AlertDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              file{' '}
              <span className="font-semibold text-foreground">
                {fileToDelete?.name}
              </span>
              .
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className={buttonVariants({ variant: 'destructive' })}
              onClick={handleDeleteFile}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
