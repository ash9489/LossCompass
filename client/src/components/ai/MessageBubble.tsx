import { useState, useEffect, useRef } from 'react';

interface MessageBubbleProps {
  role: 'user' | 'ai';
  content?: string;
  isTyping?: boolean;
}

export default function MessageBubble({ role, content, isTyping = false }: MessageBubbleProps) {
  const [messageBubbles, setMessageBubbles] = useState<string[]>([]);
  const [currentBubbleIndex, setCurrentBubbleIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState('');
  const [isComplete, setIsComplete] = useState(false);
  const typingSpeed = useRef(35); // ms per character, slightly faster for better flow
  const typingDelayRef = useRef<NodeJS.Timeout | null>(null);
  const bubbleDelayRef = useRef<NodeJS.Timeout | null>(null);
  
  // Split the content into iMessage-like bubbles when content changes
  useEffect(() => {
    if (!content) {
      setMessageBubbles([]);
      return;
    }
    
    if (role === 'user') {
      // User messages don't get split
      setMessageBubbles([content]);
      return;
    }
    
    // Split the AI message into smaller chunks like iMessage
    // Breaking at natural points: sentences, paragraphs, or after certain length
    const bubbles: string[] = [];
    
    // First try to split by paragraphs (if there are any)
    const paragraphs = content.split(/\n\s*\n/);
    
    if (paragraphs.length > 1) {
      // There are paragraphs, use those as natural breaks
      paragraphs.forEach(paragraph => {
        // For very long paragraphs, we might need to split further
        if (paragraph.length > 100) {
          // Try to split by sentences
          const sentences = paragraph.match(/[^.!?]+[.!?]+/g) || [];
          
          if (sentences.length > 0) {
            let currentBubble = '';
            
            sentences.forEach(sentence => {
              // If adding this sentence would make the bubble too long, create a new bubble
              if (currentBubble.length + sentence.length > 100) {
                if (currentBubble) bubbles.push(currentBubble.trim());
                currentBubble = sentence;
              } else {
                currentBubble += sentence;
              }
            });
            
            // Add any remaining content
            if (currentBubble) bubbles.push(currentBubble.trim());
          } else {
            // If we couldn't split by sentences, just add the paragraph
            bubbles.push(paragraph.trim());
          }
        } else {
          // Short paragraph, add as-is
          bubbles.push(paragraph.trim());
        }
      });
    } else {
      // No paragraphs, try to split by sentences
      const sentences = content.match(/[^.!?]+[.!?]+/g) || [];
      
      if (sentences.length > 1) {
        let currentBubble = '';
        
        sentences.forEach(sentence => {
          // If adding this sentence would make the bubble too long, create a new bubble
          if (currentBubble.length + sentence.length > 100) {
            if (currentBubble) bubbles.push(currentBubble.trim());
            currentBubble = sentence;
          } else {
            currentBubble += sentence;
          }
        });
        
        // Add any remaining content
        if (currentBubble) bubbles.push(currentBubble.trim());
      } else {
        // If we can't split by sentences, just add the whole content
        bubbles.push(content.trim());
      }
    }
    
    setMessageBubbles(bubbles);
    setCurrentBubbleIndex(0);
    
  }, [content, role]);
  
  // Animate typing for the current bubble
  useEffect(() => {
    if (role === 'user' || isTyping || messageBubbles.length === 0) {
      setDisplayedText(messageBubbles[0] || '');
      setIsComplete(true);
      return;
    }
    
    // For AI messages, animate typing one bubble at a time
    if (currentBubbleIndex >= messageBubbles.length) {
      setIsComplete(true);
      return;
    }
    
    setDisplayedText('');
    setIsComplete(false);
    
    // Clear any existing timeouts
    if (typingDelayRef.current) {
      clearTimeout(typingDelayRef.current);
      typingDelayRef.current = null;
    }
    
    const currentContent = messageBubbles[currentBubbleIndex];
    if (!currentContent) return;
    
    // Small initial delay
    const startDelay = Math.min(currentContent.length * 3, 500);
    
    // Start typing after delay
    const timeout = setTimeout(() => {
      let currentIndex = 0;
      
      const typingInterval = setInterval(() => {
        if (currentIndex <= currentContent.length) {
          // Get random typing speed variation
          const variableSpeed = typingSpeed.current + Math.random() * 20 - 10;
          
          // Add the next character
          setDisplayedText(currentContent.substring(0, currentIndex));
          currentIndex++;
          
          // Slow down for punctuation
          if (currentContent[currentIndex-1] === '.' || 
              currentContent[currentIndex-1] === '!' || 
              currentContent[currentIndex-1] === '?') {
            const pauseTime = 250;
            clearInterval(typingInterval);
            
            setTimeout(() => {
              const newInterval = setInterval(() => {
                if (currentIndex <= currentContent.length) {
                  setDisplayedText(currentContent.substring(0, currentIndex));
                  currentIndex++;
                } else {
                  clearInterval(newInterval);
                  
                  // This bubble is complete - wait before showing the next one
                  if (currentBubbleIndex < messageBubbles.length - 1) {
                    const nextBubbleDelay = 600; // Delay before showing next bubble
                    
                    if (bubbleDelayRef.current) {
                      clearTimeout(bubbleDelayRef.current);
                    }
                    
                    bubbleDelayRef.current = setTimeout(() => {
                      setCurrentBubbleIndex(prev => prev + 1);
                    }, nextBubbleDelay);
                  } else {
                    // All bubbles are complete
                    setIsComplete(true);
                  }
                }
              }, variableSpeed);
            }, pauseTime);
          }
          
          // Finished typing this bubble
          if (currentIndex > currentContent.length) {
            clearInterval(typingInterval);
            
            // Move to next bubble after a delay
            if (currentBubbleIndex < messageBubbles.length - 1) {
              const nextBubbleDelay = 600; // Delay before showing next bubble
              
              if (bubbleDelayRef.current) {
                clearTimeout(bubbleDelayRef.current);
              }
              
              bubbleDelayRef.current = setTimeout(() => {
                setCurrentBubbleIndex(prev => prev + 1);
              }, nextBubbleDelay);
            } else {
              // All bubbles are complete
              setIsComplete(true);
            }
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
      if (bubbleDelayRef.current) {
        clearTimeout(bubbleDelayRef.current);
      }
    };
  }, [messageBubbles, currentBubbleIndex, role, isTyping]);
  
  // User message bubble
  if (role === 'user') {
    return (
      <div className="flex items-end flex-row-reverse gap-2 mb-4 message-enter">
        <div className="bg-primary text-white rounded-xl rounded-br-none p-4 max-w-[80%] shadow-sm chat-bubble-user transition-all duration-300 hover:shadow-lg">
          <p className="text-sm">{content}</p>
        </div>
      </div>
    );
  }
  
  // AI message bubbles (iMessage style)
  return (
    <div className="flex flex-col gap-1 mb-4">
      {messageBubbles.slice(0, currentBubbleIndex + 1).map((bubble, index) => (
        <div className="flex items-end gap-2 message-enter" key={index}>
          {index === 0 && (
            <div className="bg-secondary-light w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-300 hover:scale-110">
              <i className="fas fa-comment-dots text-white text-sm"></i>
            </div>
          )}
          {index > 0 && <div className="w-8 flex-shrink-0"></div>}
          <div className={`bg-white rounded-xl p-3 max-w-[80%] shadow-sm transition-all duration-300 hover:shadow-lg ${index === 0 ? 'rounded-bl-none' : ''}`}>
            {index === currentBubbleIndex ? (
              isTyping ? (
                <div className="flex items-center">
                  <span className="typing-dots">
                    <span className="dot"></span>
                    <span className="dot"></span>
                    <span className="dot"></span>
                  </span>
                </div>
              ) : (
                <p className="text-sm m-0 p-0">
                  <span className="inline">{displayedText}</span>
                  {!isComplete && <span className="typing-cursor inline-block"></span>}
                </p>
              )
            ) : (
              <p className="text-sm">{bubble}</p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}