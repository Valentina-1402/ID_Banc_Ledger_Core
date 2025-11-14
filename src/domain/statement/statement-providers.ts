import { SupabaseFileUploadService } from 'src/core/services/supabase-file-upload.service';
import { StatementService } from './statement.service';
import { ChatService } from '../notification/chat/chat.service';
import { EmailService } from '../notification/email/email.service';

export const StatementProviders = [
  StatementService,
  SupabaseFileUploadService,
  ChatService,
  EmailService,
];
