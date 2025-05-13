import { useApp } from "@/contexts/AppContext";
import { Mood } from "@shared/schema";

interface MoodTrackerProps {
  showLabels?: boolean;
}

export default function MoodTracker({ showLabels = false }: MoodTrackerProps) {
  const { selectedMood, selectMood } = useApp();
  
  const moods: { id: Mood; icon: string; label: string }[] = [
    { id: 'grieving', icon: 'face-sad-tear', label: 'Grieving' },
    { id: 'overwhelmed', icon: 'face-sad-cry', label: 'Overwhelmed' },
    { id: 'numb', icon: 'face-meh', label: 'Numb' },
    { id: 'hopeful', icon: 'face-smile', label: 'Hopeful' }
  ];

  return (
    <div>
      <p className="text-center text-neutral-dark mb-2">How are you feeling today?</p>
      
      <div className="flex justify-between items-center py-2">
        {moods.map(mood => (
          <button 
            key={mood.id}
            className="flex flex-col items-center"
            onClick={() => selectMood(mood.id)}
          >
            <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-1 ${
              selectedMood === mood.id
                ? 'bg-primary-light text-white'
                : 'bg-neutral-light text-neutral-dark'
            }`}>
              <i className={`fas fa-${mood.icon}`}></i>
            </div>
            {(showLabels || selectedMood === mood.id) && (
              <span className="text-xs text-neutral-dark">{mood.label}</span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
