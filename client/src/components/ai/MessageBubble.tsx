import { useState, useEffect, useRef } from 'react';

interface MessageBubbleProps {
  role: 'user' | 'ai';
  content?: string;
  isTyping?: boolean;
}

export default function MessageBubble({ role, content, isTyping = false }: MessageBubbleProps) {
  const [displayedText, setDisplayedText] = useState('');
  const [isComplete, setIsComplete] = useState(false);
  const typingSpeed = useRef(40); // ms per character, slower for more empathetic feel
  const typingDelayRef = useRef<NodeJS.Timeout | null>(null);
  
  // Reset text when content changes
  useEffect(() => {
    if (role === 'user' || isTyping) {
      setDisplayedText(content || '');
      setIsComplete(true);
      return;
    }
    
    // For AI messages, we want to animate the typing
    setDisplayedText('');
    setIsComplete(false);
    
    // Clear any existing timeouts
    if (typingDelayRef.current) {
      clearTimeout(typingDelayRef.current);
      typingDelayRef.current = null;
    }
    
    if (!content) return;
    
    // Add a small delay before starting to type to make it feel more natural
    const startDelay = Math.min(content.length * 5, 1000); // Proportional to message length
    
    // Start typing after delay
    const timeout = setTimeout(() => {
      let currentIndex = 0;
      
      const typingInterval = setInterval(() => {
        if (currentIndex <= content.length) {
          // Get random typing speed variation to make it feel more human
          const variableSpeed = typingSpeed.current + Math.random() * 30 - 15;
          
          // Add the next character
          setDisplayedText(content.substring(0, currentIndex));
          currentIndex++;
          
          // Slow down for punctuation to mimic natural pauses
          if (content[currentIndex-1] === '.' || content[currentIndex-1] === ',' || 
              content[currentIndex-1] === '!' || content[currentIndex-1] === '?') {
            const pauseTime = content[currentIndex-1] === '.' ? 400 : 200;
            clearInterval(typingInterval);
            
            setTimeout(() => {
              const newInterval = setInterval(() => {
                if (currentIndex <= content.length) {
                  setDisplayedText(content.substring(0, currentIndex));
                  currentIndex++;
                } else {
                  clearInterval(newInterval);
                  setIsComplete(true);
                }
              }, variableSpeed);
            }, pauseTime);
          }
          
          // Finished typing
          if (currentIndex > content.length) {
            clearInterval(typingInterval);
            setIsComplete(true);
          }
        }
      }, typingSpeed.current);
      
      return () => clearInterval(typingInterval);
    }, startDelay);
    
    typingDelayRef.current = timeout;
    
    return () => {
      if (typingDelayRef.current) {
        clearTimeout(typingDelayRef.current);
      }
    };
  }, [content, role, isTyping]);
  
  // User message bubble
  if (role === 'user') {
    return (
      <div className="flex items-end flex-row-reverse gap-2 mb-4">
        <div className="bg-primary text-white rounded-xl rounded-br-none p-4 max-w-[80%] shadow-sm chat-bubble-user">
          <p className="text-sm">{content}</p>
        </div>
      </div>
    );
  }
  
  // AI message bubble
  return (
    <div className="flex items-end gap-2 mb-4">
      <div className="bg-secondary-light w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0">
        <i className="fas fa-comment-dots text-white text-sm"></i>
      </div>
      <div className="bg-white rounded-xl rounded-bl-none p-4 max-w-[80%] shadow-sm chat-bubble-ai">
        {isTyping ? (
          <div className="flex items-center">
            <span className="typing-dots">
              <span className="dot"></span>
              <span className="dot"></span>
              <span className="dot"></span>
            </span>
          </div>
        ) : (
          <div className="relative">
            <p className="text-sm">{displayedText}</p>
            {!isComplete && (
              <span className="typing-cursor absolute"></span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
