import { useState } from "react";
import { useApp } from "@/contexts/AppContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import MoodTracker from "@/components/journal/MoodTracker";
import JournalEntry from "@/components/journal/JournalEntry";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function JournalScreen() {
  const { journalEntries, selectedMood, createJournalEntry } = useApp();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [entryTitle, setEntryTitle] = useState("");
  const [entryContent, setEntryContent] = useState("");
  
  const handleCreateEntry = () => {
    if (entryTitle.trim() === "" || entryContent.trim() === "") return;
    
    createJournalEntry(entryTitle, entryContent);
    
    // Reset form
    setEntryTitle("");
    setEntryContent("");
    setIsDialogOpen(false);
  };

  return (
    <>
      <main className="flex-1 overflow-y-auto p-4 space-y-4">
        <Card className="bg-white rounded-xl shadow-sm mb-4">
          <CardContent className="p-5">
            <MoodTracker />
          </CardContent>
        </Card>
        
        <h3 className="font-medium text-neutral-dark px-1">Your Journal Entries</h3>
        
        {journalEntries.length === 0 ? (
          <Card className="p-5 text-center">
            <p className="text-neutral-dark">No journal entries yet.</p>
            <p className="text-sm text-neutral-medium mt-2">
              Writing about your feelings can help process grief.
            </p>
            <Button 
              className="mt-4 bg-primary"
              onClick={() => setIsDialogOpen(true)}
            >
              Create First Entry
            </Button>
          </Card>
        ) : (
          journalEntries.map(entry => (
            <JournalEntry key={entry.id} entry={entry} />
          ))
        )}
      </main>
      
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogTrigger asChild>
          <Button
            className="fixed bottom-24 right-6 bg-primary rounded-full w-14 h-14 shadow-lg flex items-center justify-center"
            size="icon"
          >
            <i className="fas fa-plus text-white text-xl"></i>
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif">New Journal Entry</DialogTitle>
          </DialogHeader>
          
          <div className="py-4 space-y-4">
            <div>
              <p className="text-sm font-medium mb-2">How are you feeling today?</p>
              <MoodTracker showLabels={true} />
            </div>
            
            <div>
              <p className="text-sm font-medium mb-2">Entry title</p>
              <Input
                placeholder="Give your entry a title..."
                value={entryTitle}
                onChange={(e) => setEntryTitle(e.target.value)}
              />
            </div>
            
            <div>
              <p className="text-sm font-medium mb-2">Your thoughts</p>
              <Textarea
                placeholder="What's on your mind today?"
                className="min-h-32"
                value={entryContent}
                onChange={(e) => setEntryContent(e.target.value)}
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              className="bg-primary"
              disabled={!selectedMood || entryTitle.trim() === "" || entryContent.trim() === ""}
              onClick={handleCreateEntry}
            >
              Save Entry
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
