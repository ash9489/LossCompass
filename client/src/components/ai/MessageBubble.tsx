interface MessageBubbleProps {
  role: 'user' | 'ai';
  content?: string;
  isTyping?: boolean;
}

export default function MessageBubble({ role, content, isTyping = false }: MessageBubbleProps) {
  if (role === 'user') {
    return (
      <div className="flex items-end flex-row-reverse gap-2 mb-4">
        <div className="bg-primary text-white rounded-xl rounded-br-none p-4 max-w-[80%] shadow-sm chat-bubble-user">
          <p className="text-sm">{content}</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="flex items-end gap-2 mb-4">
      <div className="bg-secondary-light w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0">
        <i className="fas fa-comment-dots text-white text-sm"></i>
      </div>
      <div className="bg-white rounded-xl rounded-bl-none p-4 max-w-[80%] shadow-sm chat-bubble-ai">
        {isTyping ? (
          <p className="text-sm typing-animation">Typing</p>
        ) : (
          <p className="text-sm">{content}</p>
        )}
      </div>
    </div>
  );
}
