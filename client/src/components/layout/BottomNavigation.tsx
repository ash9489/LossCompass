import { useApp } from "@/contexts/AppContext";
import { Link } from "wouter";

export default function BottomNavigation() {
  const { activeTab, setActiveTab } = useApp();

  const tabs = [
    { id: 'home', icon: 'home', label: 'Home', path: '/' },
    { id: 'community', icon: 'users', label: 'Community', path: '/community' },
    { id: 'journal', icon: 'book', label: 'Journal', path: '/journal' },
    { id: 'resources', icon: 'heart', label: 'Resources', path: '/resources' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-neutral-light py-3 px-6 flex justify-between items-center z-50 safe-area-bottom max-w-md mx-auto">
      {tabs.map(tab => (
        <Link 
          key={tab.id}
          to={tab.path}
          onClick={() => setActiveTab(tab.id)}
          className="block"
        >
          <button className={`flex flex-col items-center w-16 transition-colors hover:text-primary ${activeTab === tab.id ? 'text-primary' : 'text-neutral-medium'}`}>
            <i className={`fas fa-${tab.icon} text-lg`}></i>
            <span className="text-xs mt-1">{tab.label}</span>
            <div className={`bottom-nav-indicator mt-1 ${activeTab === tab.id ? '' : 'opacity-0'}`}></div>
          </button>
        </Link>
      ))}
    </nav>
  );
}
