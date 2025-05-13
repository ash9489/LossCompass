import { useApp } from "@/contexts/AppContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function ResourcesScreen() {
  const { resources } = useApp();
  
  // Group resources by type
  const professionalSupport = resources.filter(r => r.type === 'support');
  const articles = resources.filter(r => r.type === 'article' || r.type === 'guide');

  return (
    <main className="flex-1 overflow-y-auto p-4 space-y-6">
      <section>
        <h3 className="font-serif text-base mb-3">Professional Support</h3>
        
        <div className="space-y-3">
          {professionalSupport.map(resource => (
            <Card key={resource.id} className="bg-white rounded-xl shadow-sm">
              <CardContent className="p-5">
                <h4 className="font-medium mb-1">{resource.title}</h4>
                <p className="text-sm text-neutral-dark mb-3">{resource.description}</p>
                <Button 
                  className="w-full py-2 bg-primary-light rounded-lg text-white text-sm"
                  asChild
                >
                  <a href={resource.action} target="_blank" rel="noopener noreferrer">
                    {resource.actionLabel}
                  </a>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
      
      <section>
        <h3 className="font-serif text-base mb-3">Articles & Guides</h3>
        
        <div className="space-y-3">
          {articles.map(resource => (
            <Card key={resource.id} className="bg-white rounded-xl shadow-sm">
              <CardContent className="p-4 flex">
                <div className="flex-shrink-0 w-16 h-16 bg-neutral-light rounded-lg mr-3 flex items-center justify-center">
                  <i className={`fas fa-${resource.icon} text-neutral-medium`}></i>
                </div>
                <div>
                  <h4 className="font-medium text-sm">{resource.title}</h4>
                  <p className="text-xs text-neutral-dark mt-1 mb-2">{resource.description}</p>
                  <Button 
                    variant="ghost"
                    size="sm"
                    className="text-xs text-primary-dark p-0 h-auto"
                    asChild
                  >
                    <a href={resource.action}>{resource.actionLabel}</a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
