import { useApp } from "@/contexts/AppContext";
import { Link } from "wouter";

export default function BottomNavigation() {
  const { activeTab, setActiveTab } = useApp();

  const tabs = [
    { id: 'home', icon: 'home', label: 'Home', path: '/' },
    { id: 'community', icon: 'users', label: 'Community', path: '/community' },
    { id: 'journal', icon: 'book', label: 'Journal', path: '/journal' },
    // Resources tab removed for MVP
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 py-3 px-6 flex justify-between items-center z-50 safe-area-bottom max-w-md mx-auto backdrop-blur-md border-t border-white/20 shadow-lg"
         style={{
           background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(255, 255, 255, 0.7) 100%)',
         }}>
      {tabs.map(tab => (
        <Link 
          key={tab.id}
          to={tab.path}
          onClick={() => setActiveTab(tab.id)}
          className="block"
        >
          <button className={`flex flex-col items-center w-16 transition-all duration-300 hover:scale-105 ${activeTab === tab.id ? 'text-primary' : 'text-neutral-medium'}`}>
            <div className={`rounded-lg p-1 transition-all duration-300 ${activeTab === tab.id ? 'shadow-md' : ''}`}
                 style={activeTab === tab.id ? {
                   background: 'linear-gradient(135deg, hsl(270, 35%, 62%) 0%, hsl(270, 35%, 70%) 100%)',
                 } : {}}>
              <i className={`fas fa-${tab.icon} text-lg ${activeTab === tab.id ? 'text-white' : ''}`}></i>
            </div>
            <span className={`text-xs mt-1 font-medium ${activeTab === tab.id ? 'text-primary' : ''}`}>{tab.label}</span>
            <div className={`w-1 h-1 rounded-full mt-1 transition-all duration-300 ${activeTab === tab.id ? 'bg-primary scale-100' : 'bg-transparent scale-0'}`}></div>
          </button>
        </Link>
      ))}
    </nav>
  );
}
