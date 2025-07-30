import { useApp } from "@/contexts/AppContext";
import { useLocation } from "wouter";

export default function TodaysTools() {
  const { tools } = useApp();
  const [, navigate] = useLocation();

  const handleToolClick = (route: string) => {
    navigate(route);
  };

  return (
    <section className="px-6 pb-6">
      <h2 className="font-serif text-lg mb-4 font-semibold bg-gradient-to-r from-foreground to-primary bg-clip-text text-transparent">Today's Tools</h2>
      
      <div className="overflow-x-auto -mx-6 px-6">
        <div className="flex space-x-4">
          {tools.map(tool => (
            <div 
              key={tool.id}
              className="rounded-xl shadow-lg p-5 min-w-[170px] flex flex-col cursor-pointer transition-all duration-300 hover:shadow-xl hover:scale-[1.02] backdrop-blur-sm border border-white/20 relative overflow-hidden group"
              style={{
                background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(255, 255, 255, 0.6) 100%)',
              }}
              onClick={() => handleToolClick(tool.route)}
            >
              {/* Hover gradient top border */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-secondary to-accent transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
              
              {/* Shimmer effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
              
              <div className="rounded-lg w-12 h-12 flex items-center justify-center mb-4 relative z-10"
                   style={{
                     background: `linear-gradient(135deg, ${tool.bgColor} 0%, rgba(255, 255, 255, 0.3) 100%)`,
                   }}>
                <i className={`fas fa-${tool.icon} text-secondary-dark text-lg drop-shadow-sm`}></i>
              </div>
              <h3 className="font-semibold text-primary-dark relative z-10">{tool.name}</h3>
              <p className="text-xs text-neutral-dark mt-1 relative z-10 leading-relaxed">{tool.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
