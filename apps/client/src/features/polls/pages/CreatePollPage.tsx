import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PlusCircle, Trash2, GripVertical } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/axios';

const optionSchema = z.object({
  text: z.string().min(1, { message: 'Option text is required' }),
});

const questionSchema = z.object({
  question: z.string().min(3, { message: 'Question must be at least 3 characters' }),
  required: z.boolean(),
  options: z.array(optionSchema).min(2, { message: 'At least 2 options required' }),
});

const pollSchema = z.object({
  title: z.string().min(3, { message: 'Title must be at least 3 characters' }),
  description: z.string().optional(),
  responseMode: z.enum(['anonymous', 'authenticated', 'both']),
  expiresAt: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Invalid date',
  }),
  questions: z.array(questionSchema).min(1, { message: 'At least 1 question required' }),
});

type PollFormValues = z.infer<typeof pollSchema>;

export function CreatePollPage() {
  const navigate = useNavigate();

  const form = useForm<PollFormValues>({
    resolver: zodResolver(pollSchema),
    defaultValues: {
      title: '',
      description: '',
      responseMode: 'both',
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16), // default 7 days from now
      questions: [
        {
          question: '',
          required: true,
          options: [{ text: '' }, { text: '' }],
        },
      ],
    },
  });

  const { fields: questionFields, append: appendQuestion, remove: removeQuestion } = useFieldArray({
    control: form.control,
    name: 'questions',
  });

  const onSubmit = async (values: PollFormValues) => {
    try {
      // Ensure expiresAt is ISO string
      const payload = {
        ...values,
        expiresAt: new Date(values.expiresAt).toISOString(),
      };
      await api.post('/polls', payload);
      toast.success('Poll created successfully!');
      navigate(`/dashboard`);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to create poll');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Create Poll</h1>
        <p className="text-muted-foreground mt-1">Build your poll and start gathering feedback</p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <Card className="bg-white/5 border-white/10">
            <CardHeader>
              <CardTitle>General Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Poll Title</FormLabel>
                    <FormControl>
                      <Input placeholder="E.g., Product Feedback Q3" {...field} className="bg-white/5 border-white/10" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control as any}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description (Optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="Brief description of what this poll is about..." {...field} className="bg-white/5 border-white/10" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control as any}
                  name="responseMode"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Who can respond?</FormLabel>
                      <FormControl>
                        <select
                          {...field}
                          className="flex h-10 w-full items-center justify-between rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <option value="both" className="bg-background">Anyone (Anonymous & Logged in)</option>
                          <option value="anonymous" className="bg-background">Strictly Anonymous</option>
                          <option value="authenticated" className="bg-background">Only Logged In Users</option>
                        </select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control as any}
                  name="expiresAt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Expiry Date & Time</FormLabel>
                      <FormControl>
                        <Input type="datetime-local" {...field} className="bg-white/5 border-white/10" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <h2 className="text-xl font-semibold">Questions</h2>
            
            {questionFields.map((field, qIndex) => (
              <QuestionBuilder 
                key={field.id} 
                form={form} 
                qIndex={qIndex} 
                onRemove={() => removeQuestion(qIndex)} 
                canRemove={questionFields.length > 1} 
              />
            ))}

            <Button
              type="button"
              variant="outline"
              onClick={() => appendQuestion({ question: '', required: true, options: [{ text: '' }, { text: '' }] })}
              className="w-full border-dashed border-white/20 bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-foreground py-8"
            >
              <PlusCircle className="mr-2 h-5 w-5" />
              Add Question
            </Button>
          </div>

          <div className="flex justify-end pt-4">
            <Button type="submit" size="lg" disabled={form.formState.isSubmitting} className="min-w-[200px] shadow-lg shadow-primary/20">
              {form.formState.isSubmitting ? 'Creating...' : 'Publish Poll'}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}

// Separate component to handle options field array to avoid re-rendering entire form
function QuestionBuilder({ form, qIndex, onRemove, canRemove }: { form: any, qIndex: number, onRemove: () => void, canRemove: boolean }) {
  const { fields: optionFields, append: appendOption, remove: removeOption } = useFieldArray({
    control: form.control,
    name: `questions.${qIndex}.options`,
  });

  return (
    <Card className="bg-white/5 border-white/10 relative group">
      {canRemove && (
        <Button
          type="button"
          variant="destructive"
          size="icon"
          onClick={onRemove}
          className="absolute -right-3 -top-3 w-8 h-8 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      )}
      <CardContent className="pt-6 space-y-4">
        <div className="flex gap-4 items-start">
          <div className="flex-1 space-y-4">
            <FormField
              control={form.control as any}
              name={`questions.${qIndex}.question`}
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input placeholder={`Question ${qIndex + 1}`} {...field} className="bg-white/5 border-white/10 text-lg font-medium" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="space-y-3 pl-4 border-l-2 border-white/10">
              {optionFields.map((optField, oIndex) => (
                <div key={optField.id} className="flex gap-2 items-center">
                  <GripVertical className="h-4 w-4 text-white/20 cursor-move" />
                  <FormField
                    control={form.control as any}
                    name={`questions.${qIndex}.options.${oIndex}.text`}
                    render={({ field }) => (
                      <FormItem className="flex-1">
                        <FormControl>
                          <Input placeholder={`Option ${oIndex + 1}`} {...field} className="bg-background/50 border-white/10 h-9" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  {optionFields.length > 2 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeOption(oIndex)}
                      className="h-9 w-9 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
              
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => appendOption({ text: '' })}
                className="text-muted-foreground hover:text-primary mt-2"
              >
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Option
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
