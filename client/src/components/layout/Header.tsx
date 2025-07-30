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
    <header className="pt-0 relative z-10" style={{
      background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.1) 0%, transparent 100%)',
    }}>
      {/* Beta Banner */}
      <div className="text-white px-4 py-2 text-center text-sm flex items-center justify-center relative overflow-hidden"
           style={{
             background: 'linear-gradient(135deg, hsl(270, 35%, 62%) 0%, hsl(270, 35%, 70%) 100%)',
           }}>
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
        <span className="font-medium mr-2 relative z-10">Beta Version</span>
        <button 
          className="underline text-white ml-2 text-xs font-medium relative z-10 hover:text-white/80 transition-colors"
          onClick={() => window.open('/feedback', '_self')}
        >
          Share Feedback
        </button>
      </div>
      
      <div className="px-6 pt-6 pb-4 flex justify-between items-center backdrop-blur-sm">
        <h1 className="font-serif text-2xl font-bold bg-gradient-to-r from-primary to-primary-dark bg-clip-text text-transparent">{getTitle()}</h1>
        <Link to="/profile" className="block">
          <button className="w-9 h-9 rounded-full shadow-lg flex items-center justify-center transition-all duration-300 hover:shadow-xl hover:scale-105 backdrop-blur-sm border border-white/20"
                  style={{
                    background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(255, 255, 255, 0.6) 100%)',
                  }}>
            <i className="fas fa-user text-neutral-medium"></i>
          </button>
        </Link>
      </div>
    </header>
  );
}
