'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MessageSquare } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ScrollArea } from './ui/scroll-area';

// Mock data for recent chats
const RECENT_CHATS = [
  { id: '1', title: 'How to use the vault?' },
  { id: '2', title: 'Anomaly Detection explained' },
  { id: '3', title: 'Secret key "alpha-7" analysis' },
  { id: '4', title: 'Image of a circuit board' },
];

export default function RecentChats() {
  const pathname = usePathname();
  
  return (
    <div className="flex-1 py-4">
      <p className="px-6 text-xs font-semibold uppercase text-muted-foreground">Recent</p>
      <ScrollArea className="h-full">
        <nav className="grid gap-2 p-4 text-sm font-medium">
            {RECENT_CHATS.map(chat => (
                <Link
                    key={chat.id}
                    href={`/chat/${chat.id}`}
                    className={cn(
                        'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary',
                        pathname === `/chat/${chat.id}` ? 'bg-muted text-primary' : ''
                    )}
                >
                    <MessageSquare className="h-4 w-4" />
                    <span className="truncate">{chat.title}</span>
                </Link>
            ))}
        </nav>
      </ScrollArea>
    </div>
  );
}
