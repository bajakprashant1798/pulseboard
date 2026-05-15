import { useQuery } from '@tanstack/react-query';
import api from '@/lib/axios';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { PlusCircle, BarChart, Clock, CheckCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface Poll {
  _id: string;
  title: string;
  description: string;
  slug: string;
  isPublished: boolean;
  expiresAt: string;
  createdAt: string;
  _count?: {
    responses: number;
  };
}

export function DashboardPage() {
  const { data: polls, isLoading } = useQuery({
    queryKey: ['polls'],
    queryFn: async () => {
      const { data } = await api.get('/polls');
      return data.data as Poll[];
    },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Manage your polls and view analytics</p>
        </div>
        <Link to="/create">
          <Button className="gap-2">
            <PlusCircle className="w-4 h-4" />
            Create Poll
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="bg-white/5 border-white/10">
              <CardHeader className="space-y-2">
                <Skeleton className="h-5 w-1/2 bg-white/10" />
                <Skeleton className="h-4 w-3/4 bg-white/10" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-10 w-full bg-white/10" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : polls?.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-white/20 rounded-xl bg-white/5">
          <div className="mx-auto w-16 h-16 rounded-full bg-white/10 flex items-center justify-center mb-4">
            <BarChart className="w-8 h-8 text-muted-foreground" />
          </div>
          <h2 className="text-xl font-semibold mb-2">No polls yet</h2>
          <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
            You haven't created any polls yet. Create your first poll to start gathering feedback.
          </p>
          <Link to="/create">
            <Button>Create Your First Poll</Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {polls?.map((poll) => {
            const isExpired = new Date(poll.expiresAt) < new Date();
            return (
              <Card key={poll._id} className="bg-white/5 border-white/10 hover:border-white/20 transition-colors flex flex-col">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg line-clamp-1" title={poll.title}>
                      {poll.title}
                    </CardTitle>
                    {poll.isPublished ? (
                      <span className="flex items-center gap-1 text-xs px-2 py-1 bg-green-500/20 text-green-400 rounded-full">
                        <CheckCircle className="w-3 h-3" /> Published
                      </span>
                    ) : isExpired ? (
                      <span className="flex items-center gap-1 text-xs px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded-full">
                        <Clock className="w-3 h-3" /> Expired
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-xs px-2 py-1 bg-blue-500/20 text-blue-400 rounded-full">
                        Active
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2 mt-2 h-10">
                    {poll.description}
                  </p>
                </CardHeader>
                <CardContent className="flex-1 text-sm text-muted-foreground flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span>Responses</span>
                    <span className="font-medium text-foreground">{poll._count?.responses || 0}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Expires</span>
                    <span className="font-medium text-foreground" title={new Date(poll.expiresAt).toLocaleString()}>
                      {formatDistanceToNow(new Date(poll.expiresAt), { addSuffix: true })}
                    </span>
                  </div>
                </CardContent>
                <CardFooter className="gap-2 border-t border-white/5 pt-4">
                  <Link to={`/analytics/${poll._id}`} className="flex-1">
                    <Button variant="outline" className="w-full gap-2 border-white/10 bg-white/5 hover:bg-white/10">
                      <BarChart className="w-4 h-4" /> Analytics
                    </Button>
                  </Link>
                  <Link to={`/p/${poll.slug}`} target="_blank" className="flex-1">
                    <Button variant="secondary" className="w-full gap-2 bg-primary/20 text-primary hover:bg-primary/30">
                      View Live
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
