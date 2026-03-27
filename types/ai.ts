export interface UpdateFileArgs {
  path: string;
  content: string;
}

// Định nghĩa cấu trúc Tool Call cụ thể cho updateFile
export interface UpdateFileToolCall {
  toolCallId: string;
  toolName: 'updateFile';
  args: UpdateFileArgs;
}