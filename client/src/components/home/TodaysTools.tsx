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
      <h2 className="font-serif text-lg mb-3">Today's Tools</h2>
      
      <div className="overflow-x-auto -mx-6 px-6">
        <div className="flex space-x-4">
          {tools.map(tool => (
            <div 
              key={tool.id}
              className="bg-white rounded-xl shadow-sm p-4 min-w-[160px] flex flex-col cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => handleToolClick(tool.route)}
            >
              <div className={`${tool.bgColor} rounded-lg w-10 h-10 flex items-center justify-center mb-3`}>
                <i className={`fas fa-${tool.icon} text-secondary-dark`}></i>
              </div>
              <h3 className="font-medium text-primary-dark">{tool.name}</h3>
              <p className="text-xs text-neutral-dark mt-1">{tool.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
