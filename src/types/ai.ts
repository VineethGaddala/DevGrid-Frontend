export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
}

export interface MockResponse {
  keywords: string[];
  answer: string;
}
