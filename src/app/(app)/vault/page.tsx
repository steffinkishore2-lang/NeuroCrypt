import { MOCK_FILES } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { FileText, ImageIcon, VideoIcon, File as FileIcon, PlusCircle, MoreVertical, Lock } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';

const fileIcons = {
  document: <FileText className="h-8 w-8 text-muted-foreground" />,
  image: <ImageIcon className="h-8 w-8 text-muted-foreground" />,
  video: <VideoIcon className="h-8 w-8 text-muted-foreground" />,
  other: <FileIcon className="h-8 w-8 text-muted-foreground" />,
};

export default function VaultPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight font-headline">File Vault</h1>
          <p className="text-muted-foreground">All your encrypted files in one secure place.</p>
        </div>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" /> Add File
        </Button>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {MOCK_FILES.map((file) => (
          <Card key={file.id} className="flex flex-col">
            <CardHeader className="flex flex-row items-start justify-between pb-2">
              <div className="flex items-start gap-4">
                {fileIcons[file.type]}
                <CardTitle className="text-base font-medium leading-tight">{file.name}</CardTitle>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="-mt-2 -mr-2 h-8 w-8 flex-shrink-0">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem>Change Secret Key</DropdownMenuItem>
                  <DropdownMenuItem>View Audit Log</DropdownMenuItem>
                  <DropdownMenuItem className="text-destructive focus:text-destructive-foreground focus:bg-destructive">Delete File</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </CardHeader>
            <CardContent className="flex-grow">
              <div className="flex space-x-4 text-sm text-muted-foreground">
                <div className="flex items-center">
                  Size: {file.size}
                </div>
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
  );
}
