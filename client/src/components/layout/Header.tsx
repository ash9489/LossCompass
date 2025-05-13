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
      case 'resources':
        return 'Resources';
      default:
        return 'Loss';
    }
  };

  return (
    <header className="px-6 pt-12 pb-4 bg-neutral-cream relative z-10">
      <div className="flex justify-between items-center">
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
