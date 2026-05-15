import { useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import api from '@/lib/axios';
import { socketService } from '@/lib/socket';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Users } from 'lucide-react';

interface PublicAnalyticsData {
  poll: {
    _id: string;
    title: string;
    description: string;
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

export function PublishedResultsPage() {
  const { slug } = useParams();
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ['public-analytics', slug],
    queryFn: async () => {
      const { data } = await api.get(`/analytics/public/${slug}`);
      return data.data as PublicAnalyticsData;
    },
    retry: false,
  });

  useEffect(() => {
    if (!data?.poll?._id) return;

    const socket = socketService.connect();
    
    // Join poll room for live updates
    socket.emit('JOIN_POLL', { pollId: data.poll._id });

    // Listen for updates
    socket.on('ANALYTICS_UPDATED', (payload) => {
      if (payload.pollId === data.poll._id) {
        queryClient.invalidateQueries({ queryKey: ['public-analytics', slug] });
      }
    });

    return () => {
      socket.off('ANALYTICS_UPDATED');
    };
  }, [data?.poll?._id, slug, queryClient]);

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 space-y-8">
        <Skeleton className="h-12 w-1/2 mx-auto bg-white/5" />
        <Skeleton className="h-4 w-1/3 mx-auto bg-white/5" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-64 bg-white/5" />)}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <h2 className="text-2xl font-bold mb-2">Results Unavailable</h2>
        <p className="text-muted-foreground max-w-sm">
          These results are not public or the poll does not exist.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight mb-4">{data.poll.title} - Results</h1>
        {data.poll.description && (
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-6">{data.poll.description}</p>
        )}
        <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-white/5 border border-white/10">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
          </span>
          <span className="text-sm font-medium">Live Results</span>
          <span className="text-white/20">|</span>
          <Users className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-bold">{data.totalResponses} Responses</span>
        </div>
      </div>

      <div className="space-y-10">
        {data.questionStats.map((stat, index) => (
          <Card key={stat.questionId} className="bg-white/5 border-white/10 overflow-hidden">
            <CardHeader className="bg-white/[0.02] border-b border-white/5 pb-6">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-lg">
                  Q{index + 1}
                </div>
                <div>
                  <CardTitle className="text-2xl mb-2">{stat.questionText}</CardTitle>
                  <p className="text-muted-foreground font-medium">{stat.totalAnswers} total answers</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                <div className="h-[350px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stat.options} layout="vertical" margin={{ top: 0, right: 20, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(255,255,255,0.05)" />
                      <XAxis type="number" hide />
                      <YAxis 
                        dataKey="text" 
                        type="category" 
                        axisLine={false} 
                        tickLine={false} 
                        width={120}
                        tick={{ fill: 'rgba(255,255,255,0.7)', fontSize: 13 }}
                      />
                      <Tooltip 
                        cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                        contentStyle={{ backgroundColor: '#16171d', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3)' }}
                      />
                      <Bar dataKey="count" radius={[0, 6, 6, 0]} maxBarSize={48}>
                        {stat.options.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                
                <div className="space-y-4 flex flex-col justify-center">
                  {stat.options.map((opt, i) => (
                    <div key={opt.optionId} className="group flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="w-5 h-5 rounded-full shadow-sm" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                        <span className="font-medium text-lg">{opt.text}</span>
                      </div>
                      <div className="text-right">
                        <div className="text-xl font-bold">{opt.count}</div>
                        <div className="text-sm text-muted-foreground font-medium">{opt.percentage.toFixed(1)}%</div>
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
