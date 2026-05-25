export interface UserProfile {
  displayName: string;
  email: string;
  createdAt: any;
}

export interface Letter {
  id?: string;
  userId: string;
  recipient: string;
  relation: string;
  timeApart: string;
  specialMemory: string;
  additionalMessage?: string;
  tone: string;
  generatedContent: string;
  createdAt: any;
}
