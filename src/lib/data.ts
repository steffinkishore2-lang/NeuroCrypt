import type { FileData, AuditLog } from './types';

export const MOCK_FILES: FileData[] = [
  {
    id: '1',
    name: 'Project_Blue_Schema.pdf',
    type: 'document',
    size: '1.2 MB',
    secretKey: 'alpha-7',
    dateAdded: '2024-05-20',
  },
  {
    id: '2',
    name: 'Q2_Financials.xlsx',
    type: 'document',
    size: '850 KB',
    secretKey: '42',
    dateAdded: '2024-05-18',
  },
  {
    id: '3',
    name: 'Launch_Video_Final.mp4',
    type: 'video',
    size: '54.6 MB',
    secretKey: 'electric sheep',
    dateAdded: '2024-05-15',
  },
  {
    id: '4',
    name: 'User_Portraits_01.jpg',
    type: 'image',
    size: '4.1 MB',
    secretKey: 'jupiter moon',
    dateAdded: '2024-05-12',
  },
  {
    id: '5',
    name: 'Security_Audit.txt',
    type: 'document',
    size: '512 KB',
    secretKey: 'fortress',
    dateAdded: '2024-05-10',
  },
  {
    id: '6',
    name: 'Archived_Code.zip',
    type: 'other',
    size: '12.3 MB',
    secretKey: 'zulu-tango',
    dateAdded: '2024-05-01',
  },
];

export const MOCK_ACCESS_LOGS = `[2024-05-21 09:05:12] User 'alex' unlocked 'Project_Blue_Schema.pdf' (text-based) from 192.168.1.10
[2024-05-21 09:07:34] User 'alex' failed unlock attempt for 'Q2_Financials.xlsx' from 192.168.1.10
[2024-05-21 14:20:05] User 'casey' unlocked 'User_Portraits_01.jpg' (voice-based) from 10.0.0.54
[2024-05-21 23:55:40] User 'unknown' failed unlock attempt for 'Project_Blue_Schema.pdf' from 203.0.113.88
[2024-05-21 23:56:10] User 'unknown' failed unlock attempt for 'Project_Blue_Schema.pdf' from 203.0.113.88
[2024-05-21 23:57:01] User 'unknown' failed unlock attempt for 'Project_Blue_Schema.pdf' from 203.0.113.88 -> LOCKOUT
[2024-05-22 02:15:00] User 'alex' unlocked 'Security_Audit.txt' (text-based) from 198.51.100.2 (VPN)
[2024-05-22 08:30:11] User 'casey' changed secret key for 'User_Portraits_01.jpg'
`;

export const MOCK_AUDIT_LOGS: AuditLog[] = [
  { id: 'log-1', fileId: '1', timestamp: '2024-05-21T09:05:12Z', user: 'alex', action: 'unlocked', details: 'Unlocked with text-based key from 192.168.1.10' },
  { id: 'log-2', fileId: '1', timestamp: '2024-05-21T23:55:40Z', user: 'unknown', action: 'failed-unlock', details: 'Failed unlock attempt from 203.0.113.88' },
  { id: 'log-3', fileId: '1', timestamp: '2024-05-20T10:00:00Z', user: 'alex', action: 'created', details: 'File added to vault.' },
  { id: 'log-4', fileId: '2', timestamp: '2024-05-18T11:00:00Z', user: 'alex', action: 'created', details: 'File added to vault.' },
  { id: 'log-5', fileId: '4', timestamp: '2024-05-21T14:20:05Z', user: 'casey', action: 'unlocked', details: 'Unlocked with voice-based key from 10.0.0.54' },
  { id: 'log-6', fileId: '4', timestamp: '2024-05-22T08:30:11Z', user: 'casey', action: 'key-changed', details: 'Secret key was changed.' },
  { id: 'log-7', fileId: '5', timestamp: '2024-05-22T02:15:00Z', user: 'alex', action: 'unlocked', details: 'Unlocked with text-based key from 198.51.100.2 (VPN)' },
];
