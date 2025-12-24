export type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  audioDataUri?: string;
  imageUrl?: string;
  isFile?: boolean;
  fileName?: string;
  isUnlock?: boolean;
  unlockFile?: { id: string, name: string };
};

export type FileData = {
  id: string;
  name: string;
  type: 'image' | 'document' | 'video' | 'other';
  size: string;
  secretKey: string; // In a real app, this would be a hash
  dateAdded: string;
  isUnlocked?: boolean;
};

export type AuditLog = {
  id: string;
  fileId: string;
  timestamp: string;
  user: string;
  action: 'created' | 'unlocked' | 'locked' | 'key-changed' | 'deleted' | 'failed-unlock';
  details?: string;
};
