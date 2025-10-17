export interface VideoSource {
  type: 'google-drive' | 'direct-url';
  url: string;
  fileId?: string; // For Google Drive
}

export interface MeetingMinutes {
  title: string;
  date: string;
  participants: string[];
  overview: string;
  discussionPoints: string[];
  decisions: string[];
  actionItems: ActionItem[];
  nextSteps: string[];
  rawContent: string;
}

export interface ActionItem {
  task: string;
  assignee?: string;
  deadline?: string;
}

export interface ProcessingStatus {
  stage: 'downloading' | 'uploading' | 'analyzing' | 'formatting' | 'complete' | 'error';
  message: string;
  progress?: number;
}
