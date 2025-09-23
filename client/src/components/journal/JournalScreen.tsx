import { useState, useMemo } from "react";
import { useApp } from "@/contexts/AppContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import MoodTracker from "@/components/journal/MoodTracker";
import JournalEntry from "@/components/journal/JournalEntry";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { format, isToday, isYesterday, isThisWeek, isThisMonth, parseISO } from "date-fns";
import { JournalEntry as EntryType, Mood } from "@shared/schema";

export default function JournalScreen() {
  const { journalEntries, selectedMood, createJournalEntry } = useApp();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [entryTitle, setEntryTitle] = useState("");
  const [entryContent, setEntryContent] = useState("");
  const [filterMood, setFilterMood] = useState<'all' | Mood>('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  
  // Group entries by time periods
  const groupedEntries = useMemo(() => {
    let filtered = journalEntries;
    
    // Filter by mood if selected
    if (filterMood !== 'all') {
      filtered = journalEntries.filter(entry => entry.mood === filterMood);
    }
    
    // Sort entries
    const sorted = [...filtered].sort((a, b) => {
      const dateA = new Date(a.createdAt || Date.now()).getTime();
      const dateB = new Date(b.createdAt || Date.now()).getTime();
      return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
    });
    
    // Group by time periods
    const groups: { [key: string]: EntryType[] } = {};
    
    sorted.forEach(entry => {
      const entryDate = new Date(entry.createdAt || Date.now());
      let groupKey: string;
      
      if (isToday(entryDate)) {
        groupKey = 'Today';
      } else if (isYesterday(entryDate)) {
        groupKey = 'Yesterday';
      } else if (isThisWeek(entryDate)) {
        groupKey = 'This Week';
      } else if (isThisMonth(entryDate)) {
        groupKey = 'This Month';
      } else {
        groupKey = format(entryDate, 'MMMM yyyy');
      }
      
      if (!groups[groupKey]) {
        groups[groupKey] = [];
      }
      groups[groupKey].push(entry);
    });
    
    return groups;
  }, [journalEntries, filterMood, sortOrder]);
  
  // Calculate stats
  const stats = useMemo(() => {
    const totalEntries = journalEntries.length;
    const moodCounts = journalEntries.reduce((acc, entry) => {
      acc[entry.mood] = (acc[entry.mood] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    const mostFrequentMood = Object.entries(moodCounts).reduce((a, b) => 
      moodCounts[a[0]] > moodCounts[b[0]] ? a : b, ['', 0]
    )[0];
    
    return { totalEntries, moodCounts, mostFrequentMood };
  }, [journalEntries]);
  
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
      <main className="flex-1 overflow-y-auto p-4 space-y-6 max-w-4xl mx-auto">
        {/* Mood Tracker */}
        <Card className="card-animate">
          <CardContent className="p-5">
            <MoodTracker />
          </CardContent>
        </Card>
        
        {/* Journal Stats & Header */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-serif text-neutral-dark">My Journey</h1>
              <p className="text-sm text-neutral-medium">
                {stats.totalEntries === 0 
                  ? "Start documenting your healing journey" 
                  : `${stats.totalEntries} entries • Most frequent mood: ${stats.mostFrequentMood || 'None'}`
                }
              </p>
            </div>
            <Button
              onClick={() => setIsDialogOpen(true)}
              className="btn-smooth"
              data-testid="button-new-entry"
            >
              <i className="fas fa-plus mr-2"></i> New Entry
            </Button>
          </div>
          
          {/* Filters and Sort */}
          {journalEntries.length > 0 && (
            <Card className="p-4">
              <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                <div className="flex flex-wrap gap-3">
                  <div className="flex items-center gap-2">
                    <label className="text-sm font-medium">Mood:</label>
                    <Select value={filterMood} onValueChange={(value) => setFilterMood(value as 'all' | Mood)}>
                      <SelectTrigger className="w-32 h-8" data-testid="select-mood-filter">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All moods</SelectItem>
                        <SelectItem value="grieving">Grieving</SelectItem>
                        <SelectItem value="overwhelmed">Overwhelmed</SelectItem>
                        <SelectItem value="numb">Numb</SelectItem>
                        <SelectItem value="hopeful">Hopeful</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <label className="text-sm font-medium">Sort:</label>
                    <Select value={sortOrder} onValueChange={(value) => setSortOrder(value as 'newest' | 'oldest')}>
                      <SelectTrigger className="w-32 h-8" data-testid="select-sort-order">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="newest">Newest first</SelectItem>
                        <SelectItem value="oldest">Oldest first</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  {Object.entries(stats.moodCounts).map(([mood, count]) => (
                    <Badge key={mood} variant="secondary" className="text-xs capitalize">
                      {mood}: {count}
                    </Badge>
                  ))}
                </div>
              </div>
            </Card>
          )}
        </div>
        
        {/* Journal Entries */}
        {journalEntries.length === 0 ? (
          <Card className="p-8 text-center card-animate">
            <div className="max-w-md mx-auto">
              <div className="w-16 h-16 bg-primary-light/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-book text-primary text-xl"></i>
              </div>
              <h3 className="text-lg font-medium text-neutral-dark mb-2">Start Your Healing Journey</h3>
              <p className="text-sm text-neutral-medium mb-6">
                Writing about your feelings can help process grief and track your emotional journey over time.
              </p>
              <Button 
                className="bg-primary"
                onClick={() => setIsDialogOpen(true)}
                data-testid="button-create-first-entry"
              >
                <i className="fas fa-plus mr-2"></i> Create First Entry
              </Button>
            </div>
          </Card>
        ) : (
          <div className="space-y-6">
            {Object.entries(groupedEntries).map(([period, entries]) => (
              <div key={period} className="space-y-4">
                <div className="flex items-center gap-3">
                  <h2 className="text-lg font-medium text-neutral-dark">{period}</h2>
                  <div className="flex-1 h-px bg-gray-200"></div>
                  <Badge variant="outline" className="text-xs">
                    {entries.length} {entries.length === 1 ? 'entry' : 'entries'}
                  </Badge>
                </div>
                
                <div className="space-y-3">
                  {entries.map((entry, index) => (
                    <div 
                      key={entry.id} 
                      className="list-item-enter" 
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      <JournalEntry entry={entry} />
                    </div>
                  ))}
                </div>
              </div>
            ))}
            
            {Object.keys(groupedEntries).length === 0 && (
              <Card className="p-6 text-center">
                <p className="text-neutral-medium">No entries match your current filters.</p>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setFilterMood('all');
                    setSortOrder('newest');
                  }}
                  className="mt-3"
                  data-testid="button-clear-filters"
                >
                  Clear Filters
                </Button>
              </Card>
            )}
          </div>
        )}
      </main>
      
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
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
              data-testid="button-save-entry"
            >
              Save Entry
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
