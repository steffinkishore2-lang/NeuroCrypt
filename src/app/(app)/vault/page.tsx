'use client';

import { useState } from 'react';
import { MOCK_FILES } from '@/lib/data';
import type { FileData } from '@/lib/types';
import { Button, buttonVariants } from '@/components/ui/button';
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

const fileIcons = {
  document: <FileText className="h-8 w-8 text-muted-foreground" />,
  image: <ImageIcon className="h-8 w-8 text-muted-foreground" />,
  video: <VideoIcon className="h-8 w-8 text-muted-foreground" />,
  other: <FileIcon className="h-8 w-8 text-muted-foreground" />,
};

export default function VaultPage() {
  const [files, setFiles] = useState<FileData[]>(MOCK_FILES);
  const [isAddFileDialogOpen, setIsAddFileDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isChangeKeyDialogOpen, setIsChangeKeyDialogOpen] = useState(false);
  const [fileToDelete, setFileToDelete] = useState<FileData | null>(null);
  const [fileToChangeKey, setFileToChangeKey] = useState<FileData | null>(null);
  const [newFileName, setNewFileName] = useState('');
  const [newSecretKey, setNewSecretKey] = useState('');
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
    const newFile: FileData = {
      id: (files.length + 1).toString(),
      name: newFileName,
      type: 'document',
      size: '1 KB',
      secretKey: `secret-${Math.floor(Math.random() * 1000)}`,
      dateAdded: new Date().toISOString().split('T')[0],
    };
    setFiles([newFile, ...files]);
    setIsAddFileDialogOpen(false);
    setNewFileName('');
    toast({
      title: 'File Added',
      description: `${newFile.name} has been added to your vault.`,
    });
  };

  const openDeleteDialog = (file: FileData) => {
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

  const openChangeKeyDialog = (file: FileData) => {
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
          {files.map((file) => (
            <Card key={file.id} className="flex flex-col">
              <CardHeader className="flex flex-row items-start justify-between pb-2">
                <div className="flex items-start gap-4">
                  {fileIcons[file.type]}
                  <CardTitle className="text-base font-medium leading-tight">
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
                    <DropdownMenuItem
                      onSelect={() => openChangeKeyDialog(file)}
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
              <CardContent className="flex-grow">
                <div className="flex space-x-4 text-sm text-muted-foreground">
                  <div className="flex items-center">Size: {file.size}</div>
                  <div>|</div>
                  <div className="flex items-center">
                    Added: {file.dateAdded}
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Badge variant="outline" className="flex items-center gap-2">
                  <Lock className="h-3 w-3" />
                  Locked
                </Badge>
              </CardFooter>
            </Card>
          ))}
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
              Enter the name for your new file. It will be added to your vault.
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
