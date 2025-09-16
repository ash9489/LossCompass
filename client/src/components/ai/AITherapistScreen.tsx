import { useState, useRef, useEffect } from "react";
import { useApp } from "@/contexts/AppContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import MessageBubble from "@/components/ai/MessageBubble";
import { useLocation } from "wouter";

export default function AITherapistScreen() {
  const { messages, isSendingMessage, sendMessage } = useApp();
  const [inputValue, setInputValue] = useState("");
  const [, navigate] = useLocation();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const handleBack = () => {
    navigate('/');
  };

  const handleSendMessage = () => {
    if (inputValue.trim() === "") return;
    
    sendMessage(inputValue);
    setInputValue("");
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSendMessage();
    }
  };

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="bg-neutral-cream flex flex-col h-full">
      <header className="px-6 py-4 bg-white shadow-sm">
        <div className="flex items-center">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleBack}
            className="mr-4 text-neutral-dark hover:text-primary hover:bg-neutral-light transition-colors"
          >
            <i className="fas fa-arrow-left"></i>
          </Button>
          <div>
            <h2 className="font-serif text-lg">AI Therapist</h2>
            <p className="text-xs text-neutral-medium">Available 24/7 for support</p>
            <p className="text-xs text-neutral-medium mt-1">💙 Loss can make mistakes. Please seek professional help for medical advice or crisis support.</p>
          </div>
        </div>
      </header>
      
      <main className="flex-1 overflow-y-auto p-4 pb-16 space-y-4">
        {messages.map((message, index) => (
          <MessageBubble
            key={index}
            role={message.role}
            content={message.content}
          />
        ))}
        
        {isSendingMessage && (
          <MessageBubble
            role="ai"
            isTyping={true}
          />
        )}
        
        <div ref={messagesEndRef} />
      </main>
      
      <footer className="bg-white p-4 border-t border-neutral-light">
        <div className="flex items-center gap-2">
          <Input
            id="message-input"
            placeholder="Type your message..."
            className="flex-1 bg-neutral-cream rounded-xl px-4 py-5 focus:outline-none focus:ring-1 focus:ring-primary text-neutral-dark"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
          />
          <Button
            size="icon"
            disabled={isSendingMessage || inputValue.trim() === ""}
            onClick={handleSendMessage}
            className="bg-primary rounded-full w-10 h-10 flex items-center justify-center text-white hover:bg-primary-dark transition-colors"
          >
            <i className="fas fa-paper-plane"></i>
          </Button>
        </div>
      </footer>
    </div>
  );
}
