import { useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import api from '@/lib/axios';
import { socketService } from '@/lib/socket';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Users, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface AnalyticsData {
  poll: {
    _id: string;
    title: string;
    isPublished: boolean;
    slug: string;
  };
  totalResponses: number;
  questionStats: {
    questionId: string;
    questionText: string;
    totalAnswers: number;
    options: {
      optionId: string;
      text: string;
      count: number;
      percentage: number;
    }[];
  }[];
}

const COLORS = ['#aa3bff', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#8b5cf6'];

export function AnalyticsPage() {
  const { pollId } = useParams();
  const queryClient = useQueryClient();
  const [publishing, setPublishing] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['analytics', pollId],
    queryFn: async () => {
      const { data } = await api.get(`/analytics/${pollId}`);
      return data.data as AnalyticsData;
    },
  });

  useEffect(() => {
    if (!pollId) return;

    const socket = socketService.connect();
    
    // Join poll room
    socket.emit('JOIN_POLL', { pollId });

    // Listen for updates
    socket.on('ANALYTICS_UPDATED', (payload) => {
      if (payload.pollId === pollId) {
        queryClient.invalidateQueries({ queryKey: ['analytics', pollId] });
      }
    });

    return () => {
      socket.off('ANALYTICS_UPDATED');
    };
  }, [pollId, queryClient]);

  const handlePublish = async () => {
    try {
      setPublishing(true);
      await api.patch(`/polls/publish/${pollId}`);
      queryClient.invalidateQueries({ queryKey: ['analytics', pollId] });
      toast.success('Poll results published successfully!');
    } catch (error) {
      toast.error('Failed to publish results');
    } finally {
      setPublishing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        <Skeleton className="h-10 w-1/3 bg-white/5" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-32 bg-white/5" />)}
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{data.poll.title} - Analytics</h1>
          <p className="text-muted-foreground mt-1 flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
            </span>
            Live Updates Enabled
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            onClick={() => window.open(`/p/${data.poll.slug}`, '_blank')}
            className="border-white/10"
          >
            <Eye className="w-4 h-4 mr-2" /> View Poll
          </Button>
          {!data.poll.isPublished && (
            <Button 
              onClick={handlePublish} 
              disabled={publishing}
              className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20"
            >
              Publish Results Publicly
            </Button>
          )}
          {data.poll.isPublished && (
            <Button 
              variant="secondary"
              onClick={() => window.open(`/results/${data.poll.slug}`, '_blank')}
            >
              View Public Results
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <Card className="bg-white/5 border-white/10 relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Responses</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">{data.totalResponses}</div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-8">
        {data.questionStats.map((stat, index) => (
          <Card key={stat.questionId} className="bg-white/5 border-white/10">
            <CardHeader className="border-b border-white/5 pb-4">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                  Q{index + 1}
                </div>
                <div>
                  <CardTitle className="text-xl mb-1">{stat.questionText}</CardTitle>
                  <p className="text-sm text-muted-foreground">{stat.totalAnswers} answers</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stat.options} layout="vertical" margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(255,255,255,0.1)" />
                      <XAxis type="number" hide />
                      <YAxis 
                        dataKey="text" 
                        type="category" 
                        axisLine={false} 
                        tickLine={false} 
                        width={100}
                        tick={{ fill: 'currentColor', fontSize: 12 }}
                      />
                      <Tooltip 
                        cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                        contentStyle={{ backgroundColor: '#1f2937', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                      />
                      <Bar dataKey="count" radius={[0, 4, 4, 0]} maxBarSize={40}>
                        {stat.options.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                
                <div className="space-y-4 flex flex-col justify-center">
                  {stat.options.map((opt, i) => (
                    <div key={opt.optionId} className="flex items-center justify-between p-3 rounded-lg bg-white/[0.02] border border-white/5">
                      <div className="flex items-center gap-3">
                        <div className="w-4 h-4 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                        <span className="font-medium">{opt.text}</span>
                      </div>
                      <div className="text-right">
                        <div className="font-bold">{opt.count}</div>
                        <div className="text-xs text-muted-foreground">{opt.percentage.toFixed(1)}%</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
