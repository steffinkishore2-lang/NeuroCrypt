'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bot, ShieldCheck, Vault, LifeBuoy, Settings, MessageSquare, Plus } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';
import { Separator } from './ui/separator';
import RecentChats from './recent-chats';
import { Button } from './ui/button';


const navItems = [
  { href: '/chat', icon: Bot, label: 'Chat' },
  { href: '/vault', icon: Vault, label: 'Vault' },
  { href: '/security', icon: ShieldCheck, label: 'Security' },
];

const secondaryNavItems = [
    { href: '/settings', icon: Settings, label: 'Settings' },
];

export default function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-10 hidden w-72 flex-col border-r bg-background sm:flex">
      <div className="flex h-16 items-center border-b px-6">
        <Link
            href="/chat"
            className="group flex items-center gap-2 font-semibold"
          >
            <Icons.logo className="h-6 w-6 transition-all group-hover:scale-110" />
            <span>NeuroCrypt</span>
        </Link>
      </div>

      <div className="flex flex-col p-4">
        <Button variant="outline" asChild>
          <Link href="/chat">
            <Plus className="mr-2 h-4 w-4" />
            New Chat
          </Link>
        </Button>
      </div>

      <nav className="flex-1 space-y-2 p-4 pt-0">
        <p className="px-2 text-xs font-semibold uppercase text-muted-foreground">Main</p>
         {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary',
                pathname.startsWith(item.href) ? 'bg-muted text-primary' : ''
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          ))}
      </nav>

      <Separator />
      
      <RecentChats />

      <nav className="mt-auto space-y-2 p-4">
       {secondaryNavItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary',
              pathname.startsWith(item.href) ? 'bg-muted text-primary' : ''
            )}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </Link>
        ))}
        <Link
          href="/chat"
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"
        >
          <LifeBuoy className="h-4 w-4" />
          Help
        </Link>
      </nav>
    </aside>
  );
}
