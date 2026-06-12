'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TopicCheckbox } from '@/components/shared/topic-checkbox';
import type { StudyWeek } from '@/types/entities';

interface StudyPlanTimelineProps {
  weeks: StudyWeek[];
  percentComplete: number;
  onTopicToggle: (topicId: string, completed: boolean) => Promise<void>;
}

const priorityColors = {
  HIGH: 'border-red-200 text-red-700',
  MEDIUM: 'border-amber-200 text-amber-700',
  LOW: 'border-slate-200 text-slate-600',
};

export function StudyPlanTimeline({
  weeks,
  percentComplete,
  onTopicToggle,
}: StudyPlanTimelineProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">Progresso geral: {percentComplete}%</p>
        <div className="h-2 w-48 overflow-hidden rounded-full bg-secondary">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${percentComplete}%` }}
          />
        </div>
      </div>

      {weeks.map((week) => (
        <Card key={week.week}>
          <CardHeader>
            <CardTitle className="text-lg">
              Semana {week.week}: {week.focus}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {week.topics.map((topic) => (
              <div
                key={topic.id}
                className="flex gap-3 rounded-lg border p-4"
              >
                <TopicCheckbox
                  topicId={topic.id}
                  completed={topic.completed}
                  onToggle={onTopicToggle}
                />
                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className={`font-medium ${topic.completed ? 'line-through opacity-60' : ''}`}>
                      {topic.name}
                    </p>
                    <Badge variant="outline" className={priorityColors[topic.priority]}>
                      {topic.priority}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {topic.estimatedHours}h estimadas
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">{topic.description}</p>
                  {topic.resources.length > 0 && (
                    <ul className="space-y-1">
                      {topic.resources.map((resource) => (
                        <li key={resource.url}>
                          <a
                            href={resource.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-primary underline"
                          >
                            {resource.title}
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
