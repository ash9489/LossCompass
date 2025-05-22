import { useApp } from "@/contexts/AppContext";
import { Link } from "wouter";

export default function Header() {
  const { activeTab } = useApp();
  
  // Determine title based on active tab
  const getTitle = () => {
    switch (activeTab) {
      case 'community':
        return 'Community';
      case 'journal':
        return 'Journal';
      default:
        return 'Loss';
    }
  };

  return (
    <header className="pt-0 bg-neutral-cream relative z-10">
      {/* Beta Banner */}
      <div className="bg-primary text-white px-4 py-2 text-center text-sm flex items-center justify-center">
        <span className="font-medium mr-2">Beta Version</span>
        <button 
          className="underline text-white ml-2 text-xs font-medium"
          onClick={() => window.open('/feedback', '_self')}
        >
          Share Feedback
        </button>
      </div>
      
      <div className="px-6 pt-6 pb-4 flex justify-between items-center">
        <h1 className="font-serif text-2xl text-primary-dark">{getTitle()}</h1>
        <Link to="/profile" className="block">
          <button className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center hover:bg-neutral-light transition-colors">
            <i className="fas fa-user text-neutral-medium"></i>
          </button>
        </Link>
      </div>
    </header>
  );
}
