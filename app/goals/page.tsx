"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Target, Plus, Calendar, CheckCircle2, Circle, FileDown, TrendingUp } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { seedDemoData } from '@/lib/seed-data';
import { cn } from '@/lib/utils';
import { v4 as uuidv4 } from 'uuid';

interface Milestone {
  id: string;
  title: string;
  completed: boolean;
  dueDate?: string;
}

interface Goal {
  id: string;
  title: string;
  description?: string;
  milestones: Milestone[];
  status: 'active' | 'completed' | 'paused';
  targetDate?: string;
  progress: number;
}

export default function Goals() {
  const { goals, setGoals, addGoal, updateGoal } = useAppStore();
  const [isAddingGoal, setIsAddingGoal] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);
  const [newGoal, setNewGoal] = useState({
    title: '',
    description: '',
    targetDate: '',
    milestones: [{ title: '', dueDate: '' }]
  });

  useEffect(() => {
    // Load demo data if no goals exist
    if (goals.length === 0) {
      const demoData = seedDemoData();
      setGoals(demoData.goals);
    }
  }, [goals, setGoals]);

  const handleCreateGoal = () => {
    if (!newGoal.title.trim()) return;

    const goal: Goal = {
      id: uuidv4(),
      title: newGoal.title,
      description: newGoal.description,
      milestones: newGoal.milestones
        .filter(m => m.title.trim())
        .map(m => ({
          id: uuidv4(),
          title: m.title,
          completed: false,
          dueDate: m.dueDate || undefined,
        })),
      status: 'active',
      targetDate: newGoal.targetDate || undefined,
      progress: 0,
    };

    addGoal(goal);
    setNewGoal({
      title: '',
      description: '',
      targetDate: '',
      milestones: [{ title: '', dueDate: '' }]
    });
    setIsAddingGoal(false);
  };

  const toggleMilestone = (goalId: string, milestoneId: string) => {
    const goal = goals.find(g => g.id === goalId);
    if (!goal) return;

    const updatedMilestones = goal.milestones.map(milestone =>
      milestone.id === milestoneId
        ? { ...milestone, completed: !milestone.completed }
        : milestone
    );

    const completedCount = updatedMilestones.filter(m => m.completed).length;
    const progress = updatedMilestones.length > 0 
      ? Math.round((completedCount / updatedMilestones.length) * 100) 
      : 0;

    const status = progress === 100 ? 'completed' : 'active';

    updateGoal(goalId, {
      milestones: updatedMilestones,
      progress,
      status
    });
  };

  const exportGoalReport = () => {
    // In a real app, this would generate a PDF or export data
    const report = {
      exportDate: new Date().toLocaleDateString('en-AU'),
      goals: goals.map(goal => ({
        title: goal.title,
        status: goal.status,
        progress: goal.progress,
        completedMilestones: goal.milestones.filter(m => m.completed).length,
        totalMilestones: goal.milestones.length,
        targetDate: goal.targetDate,
      }))
    };
    
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ndis-goal-progress-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const addMilestone = () => {
    setNewGoal(prev => ({
      ...prev,
      milestones: [...prev.milestones, { title: '', dueDate: '' }]
    }));
  };

  const updateNewMilestone = (index: number, field: 'title' | 'dueDate', value: string) => {
    setNewGoal(prev => ({
      ...prev,
      milestones: prev.milestones.map((milestone, i) =>
        i === index ? { ...milestone, [field]: value } : milestone
      )
    }));
  };

  const activeGoals = goals.filter(g => g.status === 'active');
  const completedGoals = goals.filter(g => g.status === 'completed');
  const pausedGoals = goals.filter(g => g.status === 'paused');

  const overallProgress = goals.length > 0 
    ? Math.round(goals.reduce((sum, goal) => sum + goal.progress, 0) / goals.length)
    : 0;

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex justify-between items-start">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-foreground">Independence Goals</h1>
          <p className="text-muted-foreground">
            Track your progress towards greater independence and personal achievements
          </p>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={exportGoalReport}
            className="flex items-center gap-2"
          >
            <FileDown className="h-4 w-4" />
            Export Report
          </Button>
          <Dialog open={isAddingGoal} onOpenChange={setIsAddingGoal}>
            <DialogTrigger asChild>
              <Button className="bg-hai-purple hover:bg-hai-purple/90 flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Add Goal
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create New Goal</DialogTitle>
                <DialogDescription>
                  Set a new independence goal with milestones to track your progress
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="goal-title">Goal Title *</Label>
                    <Input
                      id="goal-title"
                      placeholder="e.g., Improve daily living skills"
                      value={newGoal.title}
                      onChange={(e) => setNewGoal(prev => ({ ...prev, title: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="target-date">Target Date</Label>
                    <Input
                      id="target-date"
                      type="date"
                      value={newGoal.targetDate}
                      onChange={(e) => setNewGoal(prev => ({ ...prev, targetDate: e.target.value }))}
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Describe what you want to achieve and why it's important to you..."
                    rows={3}
                    value={newGoal.description}
                    onChange={(e) => setNewGoal(prev => ({ ...prev, description: e.target.value }))}
                  />
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <Label>Milestones</Label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={addMilestone}
                    >
                      <Plus className="h-3 w-3 mr-1" />
                      Add Milestone
                    </Button>
                  </div>
                  
                  {newGoal.milestones.map((milestone, index) => (
                    <div key={index} className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      <Input
                        placeholder="Milestone title"
                        value={milestone.title}
                        onChange={(e) => updateNewMilestone(index, 'title', e.target.value)}
                      />
                      <Input
                        type="date"
                        value={milestone.dueDate}
                        onChange={(e) => updateNewMilestone(index, 'dueDate', e.target.value)}
                      />
                    </div>
                  ))}
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddingGoal(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={handleCreateGoal}
                  disabled={!newGoal.title.trim()}
                  className="bg-hai-purple hover:bg-hai-purple/90"
                >
                  Create Goal
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Progress Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-hai-purple">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Goals</p>
                <p className="text-2xl font-bold text-foreground">{goals.length}</p>
              </div>
              <Target className="h-8 w-8 text-hai-purple" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Goals</p>
                <p className="text-2xl font-bold text-foreground">{activeGoals.length}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-hai-amber">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold text-foreground">{completedGoals.length}</p>
              </div>
              <CheckCircle2 className="h-8 w-8 text-hai-amber" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Overall Progress</p>
                <p className="text-2xl font-bold text-foreground">{overallProgress}%</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-bold">
                {overallProgress}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Goals Tabs */}
      <Tabs defaultValue="active" className="space-y-6">
        <TabsList className="grid grid-cols-3 w-full max-w-md">
          <TabsTrigger value="active">
            Active ({activeGoals.length})
          </TabsTrigger>
          <TabsTrigger value="completed">
            Completed ({completedGoals.length})
          </TabsTrigger>
          <TabsTrigger value="paused">
            Paused ({pausedGoals.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-4">
          <GoalsList
            goals={activeGoals}
            onToggleMilestone={toggleMilestone}
            onSelectGoal={setSelectedGoal}
            emptyMessage="No active goals. Create your first goal to get started!"
          />
        </TabsContent>

        <TabsContent value="completed" className="space-y-4">
          <GoalsList
            goals={completedGoals}
            onToggleMilestone={toggleMilestone}
            onSelectGoal={setSelectedGoal}
            emptyMessage="No completed goals yet. Keep working towards your active goals!"
          />
        </TabsContent>

        <TabsContent value="paused" className="space-y-4">
          <GoalsList
            goals={pausedGoals}
            onToggleMilestone={toggleMilestone}
            onSelectGoal={setSelectedGoal}
            emptyMessage="No paused goals."
          />
        </TabsContent>
      </Tabs>

      {/* Goal Detail Dialog */}
      {selectedGoal && (
        <Dialog open={!!selectedGoal} onOpenChange={() => setSelectedGoal(null)}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                {selectedGoal.title}
              </DialogTitle>
              <div className="flex gap-2 mt-2">
                <Badge
                  variant={
                    selectedGoal.status === 'active' ? 'default' :
                    selectedGoal.status === 'completed' ? 'secondary' : 'outline'
                  }
                  className={cn(
                    selectedGoal.status === 'active' && 'bg-hai-purple',
                    selectedGoal.status === 'completed' && 'bg-green-600',
                  )}
                >
                  {selectedGoal.status}
                </Badge>
                {selectedGoal.targetDate && (
                  <Badge variant="outline" className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {new Date(selectedGoal.targetDate).toLocaleDateString('en-AU')}
                  </Badge>
                )}
              </div>
            </DialogHeader>
            
            <div className="space-y-6">
              {selectedGoal.description && (
                <div>
                  <h4 className="font-medium text-sm text-muted-foreground mb-2">Description</h4>
                  <p className="text-sm leading-relaxed">{selectedGoal.description}</p>
                </div>
              )}

              <div>
                <div className="flex justify-between items-center mb-3">
                  <h4 className="font-medium text-sm text-muted-foreground">Progress</h4>
                  <span className="text-sm font-medium">{selectedGoal.progress}%</span>
                </div>
                <Progress value={selectedGoal.progress} className="h-2" />
              </div>

              <div>
                <h4 className="font-medium text-sm text-muted-foreground mb-3">
                  Milestones ({selectedGoal.milestones.filter(m => m.completed).length}/{selectedGoal.milestones.length})
                </h4>
                <div className="space-y-3">
                  {selectedGoal.milestones.map((milestone) => (
                    <div
                      key={milestone.id}
                      className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <Checkbox
                          id={milestone.id}
                          checked={milestone.completed}
                          onCheckedChange={() => toggleMilestone(selectedGoal.id, milestone.id)}
                          className="data-[state=checked]:bg-hai-purple data-[state=checked]:border-hai-purple"
                        />
                        <label
                          htmlFor={milestone.id}
                          className={cn(
                            "text-sm font-medium cursor-pointer",
                            milestone.completed && "line-through text-muted-foreground"
                          )}
                        >
                          {milestone.title}
                        </label>
                      </div>
                      {milestone.dueDate && (
                        <Badge
                          variant="outline"
                          className={cn(
                            "text-xs",
                            new Date(milestone.dueDate) < new Date() && !milestone.completed && "border-destructive text-destructive"
                          )}
                        >
                          {new Date(milestone.dueDate).toLocaleDateString('en-AU')}
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

interface GoalsListProps {
  goals: Goal[];
  onToggleMilestone: (goalId: string, milestoneId: string) => void;
  onSelectGoal: (goal: Goal) => void;
  emptyMessage: string;
}

function GoalsList({ goals, onToggleMilestone, onSelectGoal, emptyMessage }: GoalsListProps) {
  if (goals.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">{emptyMessage}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {goals.map((goal) => (
        <Card
          key={goal.id}
          className="hover:shadow-md transition-shadow cursor-pointer"
          onClick={() => onSelectGoal(goal)}
        >
          <CardHeader className="pb-3">
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <CardTitle className="text-lg">{goal.title}</CardTitle>
                {goal.description && (
                  <CardDescription className="line-clamp-2">
                    {goal.description}
                  </CardDescription>
                )}
              </div>
              <div className="flex gap-2">
                <Badge
                  variant={
                    goal.status === 'active' ? 'default' :
                    goal.status === 'completed' ? 'secondary' : 'outline'
                  }
                  className={cn(
                    goal.status === 'active' && 'bg-hai-purple',
                    goal.status === 'completed' && 'bg-green-600',
                  )}
                >
                  {goal.status}
                </Badge>
                {goal.targetDate && (
                  <Badge variant="outline" className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {new Date(goal.targetDate).toLocaleDateString('en-AU')}
                  </Badge>
                )}
              </div>
            </div>
          </CardHeader>
          
          <CardContent className="space-y-4">
            {/* Progress Bar */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium">Progress</span>
                <span className="text-sm text-muted-foreground">{goal.progress}%</span>
              </div>
              <Progress value={goal.progress} className="h-2" />
            </div>

            {/* Recent Milestones */}
            <div>
              <h4 className="text-sm font-medium text-muted-foreground mb-2">
                Recent Milestones ({goal.milestones.filter(m => m.completed).length}/{goal.milestones.length})
              </h4>
              <div className="space-y-2">
                {goal.milestones.slice(0, 3).map((milestone) => (
                  <div key={milestone.id} className="flex items-center gap-2">
                    {milestone.completed ? (
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                    ) : (
                      <Circle className="h-4 w-4 text-muted-foreground" />
                    )}
                    <span
                      className={cn(
                        "text-sm",
                        milestone.completed 
                          ? "line-through text-muted-foreground"
                          : "text-foreground"
                      )}
                    >
                      {milestone.title}
                    </span>
                  </div>
                ))}
                {goal.milestones.length > 3 && (
                  <p className="text-xs text-muted-foreground ml-6">
                    +{goal.milestones.length - 3} more milestones
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}