import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { JournalEntry as EntryType, Mood } from "@shared/schema";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { format } from "date-fns";

interface JournalEntryProps {
  entry: EntryType;
}

export default function JournalEntry({ entry }: JournalEntryProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  const formatDate = (date: Date) => {
    try {
      return format(new Date(date), "PPp"); // Format: Apr 29, 2021, 5:34 PM
    } catch (error) {
      return "Recently";
    }
  };
  
  const getMoodIcon = (mood: Mood) => {
    switch (mood) {
      case 'grieving':
        return 'face-sad-tear';
      case 'overwhelmed':
        return 'face-sad-cry';
      case 'numb':
        return 'face-meh';
      case 'hopeful':
        return 'face-smile';
      default:
        return 'face-meh';
    }
  };
  
  const getMoodColor = (mood: Mood) => {
    return 'bg-secondary-light';
  };

  return (
    <>
      <Card className="bg-white rounded-xl shadow-sm">
        <CardContent className="p-5">
          <div className="flex justify-between items-start mb-2">
            <h4 className="font-medium">{entry.title}</h4>
            <p className="text-xs text-neutral-medium">{formatDate(entry.createdAt)}</p>
          </div>
          
          <p className="text-sm text-neutral-dark line-clamp-3">{entry.content}</p>
          
          <div className="flex justify-between items-center mt-3">
            <div className="flex items-center">
              <div className={`w-6 h-6 ${getMoodColor(entry.mood)} rounded-full flex items-center justify-center`}>
                <i className={`fas fa-${getMoodIcon(entry.mood)} text-white text-xs`}></i>
              </div>
              <span className="text-xs text-neutral-medium ml-1 capitalize">{entry.mood}</span>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="sm"
                  className="text-xs text-primary-dark h-auto p-0"
                >
                  Read more
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <div className="py-4">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-serif text-xl">{entry.title}</h3>
                    <div className="flex items-center">
                      <div className={`w-6 h-6 ${getMoodColor(entry.mood)} rounded-full flex items-center justify-center`}>
                        <i className={`fas fa-${getMoodIcon(entry.mood)} text-white text-xs`}></i>
                      </div>
                      <span className="text-xs text-neutral-medium ml-1 capitalize">{entry.mood}</span>
                    </div>
                  </div>
                  <p className="text-neutral-dark">{entry.content}</p>
                  <p className="text-xs text-neutral-medium mt-4 text-right">
                    {formatDate(entry.createdAt)}
                  </p>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
