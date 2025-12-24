import ChatInterface from '../components/chat-interface';

// This is a new page to display a specific chat conversation.
// For now, it will just render the main chat interface.
// In the future, we can use the `params.chatId` to load a specific chat history.
export default function ChatHistoryPage({ params }: { params: { chatId: string } }) {
  return <ChatInterface />;
}
