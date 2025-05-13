import { useApp } from "@/contexts/AppContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function ResourcesScreen() {
  const { resources } = useApp();
  
  // All resources are now articles or guides
  const articles = resources.filter(r => r.type === 'article' || r.type === 'guide');
  
  // Group resources by type for future use
  const guides = resources.filter(r => r.type === 'guide');
  const articleItems = resources.filter(r => r.type === 'article');

  return (
    <main className="flex-1 overflow-y-auto p-4 space-y-6">
      <section className="bg-neutral-cream/50 rounded-lg p-4 mb-4">
        <div className="flex items-center mb-2">
          <i className="fas fa-info-circle text-primary-dark mr-2 text-lg"></i>
          <h3 className="font-serif text-base">In-App Content</h3>
        </div>
        <p className="text-sm text-neutral-dark">
          These resources are available within the app to support your healing journey. In future versions, we'll connect you with professional support resources.
        </p>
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
