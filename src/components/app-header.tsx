'use client';

import Link from 'next/link';
import Image from 'next/image';
import { PanelLeft, Bot, ShieldCheck, Vault, Search, LifeBuoy, Settings, Plus, MessageSquare } from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Icons } from '@/components/icons';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import RecentChats from './recent-chats';
import { Separator } from './ui/separator';

export default function AppHeader() {
  const userAvatar = PlaceHolderImages.find(p => p.id === 'user-avatar-1');

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
      <Sheet>
        <SheetTrigger asChild>
          <Button size="icon" variant="outline" className="sm:hidden">
            <PanelLeft className="h-5 w-5" />
            <span className="sr-only">Toggle Menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="sm:max-w-xs p-0">
          <div className="flex h-16 items-center border-b px-6">
            <Link
              href="/chat"
              className="group flex items-center gap-2 font-semibold"
            >
              <Icons.logo className="h-6 w-6 transition-all group-hover:scale-110" />
              <span>NeuroCrypt</span>
            </Link>
          </div>
          <div className="p-4">
             <Button variant="outline" asChild className="w-full">
              <Link href="/chat">
                <Plus className="mr-2 h-4 w-4" />
                New Chat
              </Link>
            </Button>
          </div>

          <nav className="grid gap-2 p-4 pt-0 text-lg font-medium">
             <p className="px-2 text-xs font-semibold uppercase text-muted-foreground">Main</p>
            <Link href="/chat" className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary">
              <Bot className="h-4 w-4" />
              Chat
            </Link>
            <Link href="/vault" className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary">
              <Vault className="h-4 w-4" />
              Vault
            </Link>
            <Link href="/security" className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary">
              <ShieldCheck className="h-4 w-4" />
              Security
            </Link>
          </nav>
          
          <Separator />
          
          <RecentChats />

          <nav className="mt-auto grid gap-2 p-4 text-lg font-medium">
            <Link href="/settings" className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary">
              <Settings className="h-4 w-4" />
              Settings
            </Link>
            <Link href="/chat" className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary">
              <LifeBuoy className="h-4 w-4" />
              Help
            </Link>
          </nav>
        </SheetContent>
      </Sheet>
      
      <div className="relative ml-auto flex-1 md:grow-0">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search..."
          className="w-full rounded-lg bg-background pl-8 md:w-[200px] lg:w-[336px]"
        />
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            className="overflow-hidden rounded-full"
          >
            <Image
              src={userAvatar?.imageUrl || "https://picsum.photos/seed/1/36/36"}
              width={36}
              height={36}
              alt="Avatar"
              className="overflow-hidden rounded-full"
              data-ai-hint={userAvatar?.imageHint || "user avatar"}
            />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>My Account</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href="/settings">Settings</Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/chat">Support</Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem>Logout</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
