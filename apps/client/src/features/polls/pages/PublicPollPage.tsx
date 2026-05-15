import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import api from '@/lib/axios';
import { useAuth } from '@/features/auth/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { CheckCircle2, Clock } from 'lucide-react';

interface Option {
  _id: string;
  text: string;
}

interface Question {
  _id: string;
  question: string;
  required: boolean;
  options: Option[];
}

interface Poll {
  _id: string;
  title: string;
  description: string;
  slug: string;
  responseMode: 'anonymous' | 'authenticated' | 'both';
  expiresAt: string;
  questions: Question[];
}

export function PublicPollPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const { data: poll, isLoading, error } = useQuery({
    queryKey: ['poll', slug],
    queryFn: async () => {
      const { data } = await api.get(`/polls/${slug}`);
      return data.data as Poll;
    },
    retry: false,
  });

  const submitMutation = useMutation({
    mutationFn: async (payload: { answers: { questionId: string; selectedOptionId: string }[] }) => {
      return api.post(`/responses/${slug}`, payload);
    },
    onSuccess: () => {
      toast.success('Response submitted successfully!');
      navigate(`/results/${slug}`);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to submit response');
    },
  });

  const handleOptionSelect = (questionId: string, optionId: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: optionId }));
  };

  const handleSubmit = () => {
    if (!poll) return;
    
    // validate required
    const missing = poll.questions.filter(q => q.required && !answers[q._id]);
    if (missing.length > 0) {
      toast.error('Please answer all required questions');
      return;
    }

    const payload = Object.entries(answers).map(([questionId, selectedOptionId]) => ({
      questionId,
      selectedOptionId,
    }));

    submitMutation.mutate({ answers: payload });
  };

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 space-y-6">
        <Skeleton className="h-12 w-3/4 bg-white/5" />
        <Skeleton className="h-4 w-1/2 bg-white/5" />
        <Card className="bg-white/5 border-white/10 mt-8">
          <CardContent className="pt-6 space-y-4">
            <Skeleton className="h-6 w-full bg-white/5" />
            <Skeleton className="h-12 w-full bg-white/5" />
            <Skeleton className="h-12 w-full bg-white/5" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !poll) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4">
          <Clock className="w-8 h-8 text-muted-foreground" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Poll Not Found</h2>
        <p className="text-muted-foreground max-w-sm">
          This poll might not exist, has expired, or is currently unavailable.
        </p>
      </div>
    );
  }

  const isExpired = new Date(poll.expiresAt) < new Date();
  const needsAuth = poll.responseMode === 'authenticated' && !isAuthenticated;

  if (needsAuth) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <h2 className="text-2xl font-bold mb-2">Authentication Required</h2>
        <p className="text-muted-foreground max-w-sm mb-6">
          The creator of this poll requires you to be logged in to respond.
        </p>
        <Button onClick={() => navigate('/login')}>Log In to Continue</Button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="mb-10 text-center">
        <h1 className="text-4xl font-bold tracking-tight mb-4">{poll.title}</h1>
        {poll.description && (
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">{poll.description}</p>
        )}
        
        {isExpired && (
          <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 font-medium">
            <Clock className="w-4 h-4" />
            This poll has expired and is no longer accepting responses
          </div>
        )}
      </div>

      <div className="space-y-8">
        {poll.questions.map((q, index) => (
          <Card key={q._id} className="bg-white/5 border-white/10 overflow-hidden transition-all hover:border-white/20">
            <CardHeader className="bg-white/[0.02] border-b border-white/5">
              <CardTitle className="text-xl flex items-start gap-3">
                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/20 text-primary text-sm shrink-0">
                  {index + 1}
                </span>
                <span className="leading-tight">
                  {q.question}
                  {q.required && <span className="text-destructive ml-1">*</span>}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid gap-3">
                {q.options.map((opt) => {
                  const isSelected = answers[q._id] === opt._id;
                  return (
                    <button
                      key={opt._id}
                      disabled={isExpired}
                      onClick={() => handleOptionSelect(q._id, opt._id)}
                      className={`
                        w-full flex items-center justify-between p-4 rounded-xl border text-left transition-all duration-200
                        ${isSelected 
                          ? 'bg-primary/10 border-primary shadow-[0_0_15px_rgba(var(--primary),0.1)] ring-1 ring-primary' 
                          : 'bg-background hover:bg-white/5 border-white/10 hover:border-white/20'
                        }
                        ${isExpired ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer'}
                      `}
                    >
                      <span className={`text-base font-medium ${isSelected ? 'text-foreground' : 'text-muted-foreground'}`}>
                        {opt.text}
                      </span>
                      {isSelected && (
                        <CheckCircle2 className="w-5 h-5 text-primary" />
                      )}
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        ))}

        {!isExpired && (
          <div className="flex justify-end pt-6">
            <Button 
              size="lg" 
              onClick={handleSubmit} 
              disabled={submitMutation.isPending}
              className="px-10 h-14 text-lg font-medium shadow-lg shadow-primary/25 rounded-full"
            >
              {submitMutation.isPending ? 'Submitting...' : 'Submit Response'}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
