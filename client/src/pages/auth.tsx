import { useState } from 'react';
import { useLocation } from 'wouter';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { useApp } from '@/contexts/AppContext';

// Form schemas
const loginSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const signupSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string(),
  relationship: z.enum(['mother', 'father', 'other'], {
    required_error: 'Please select your relationship',
  }),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type LoginForm = z.infer<typeof loginSchema>;
type SignupForm = z.infer<typeof signupSchema>;

export default function Auth() {
  const [isSignup, setIsSignup] = useState(false);
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { setUser, setIsAuthenticated, startOnboarding } = useApp();

  // Login form
  const loginForm = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  // Signup form
  const signupForm = useForm<SignupForm>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      username: '',
      password: '',
      confirmPassword: '',
      relationship: undefined,
    },
  });

  // Login mutation
  const loginMutation = useMutation({
    mutationFn: async (data: LoginForm) => {
      const response = await apiRequest('POST', '/api/auth/login', data);
      return await response.json();
    },
    onSuccess: (user) => {
      setUser(user);
      setIsAuthenticated(true);
      toast({
        title: 'Welcome back!',
        description: 'You have been successfully logged in.',
      });
      navigate('/');
    },
    onError: (error: any) => {
      toast({
        title: 'Login failed',
        description: error.message || 'Please check your credentials and try again.',
        variant: 'destructive',
      });
    },
  });

  // Signup mutation
  const signupMutation = useMutation({
    mutationFn: async (data: SignupForm) => {
      const { confirmPassword, ...userData } = data;
      const response = await apiRequest('POST', '/api/auth/signup', userData);
      return await response.json();
    },
    onSuccess: (user) => {
      setUser(user);
      setIsAuthenticated(true);
      startOnboarding();
      toast({
        title: 'Welcome to Loss!',
        description: 'Your account has been created. Let\'s get started.',
      });
      navigate('/');
    },
    onError: (error: any) => {
      toast({
        title: 'Signup failed',
        description: error.message || 'Please try again with different information.',
        variant: 'destructive',
      });
    },
  });

  const onLogin = (data: LoginForm) => {
    loginMutation.mutate(data);
  };

  const onSignup = (data: SignupForm) => {
    signupMutation.mutate(data);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6" 
         style={{
           background: 'linear-gradient(135deg, hsl(30, 30%, 96%) 0%, hsl(270, 35%, 96%) 100%)',
         }}>
      <Card className="w-full max-w-md shadow-sm bg-white border border-border">
        <CardHeader className="text-center space-y-6 pb-8">
          {/* Abstract illustration matching onboarding */}
          <div className="w-24 h-24 mx-auto rounded-full overflow-hidden">
            <svg width="100%" height="100%" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
              <path fill="hsl(270, 35%, 62%)" d="M43.7,-69.1C54.4,-62.3,59.5,-46.3,63.6,-31.9C67.7,-17.5,70.8,-4.6,68.2,7C65.7,18.6,57.5,28.9,47.9,36.5C38.2,44.1,27.1,49,15.3,53.5C3.6,58,-8.9,62.1,-19.9,59.4C-30.9,56.7,-40.5,47.2,-48.8,36.6C-57.1,26,-64.2,14.3,-66.6,1C-69,-12.3,-66.9,-27.1,-59,-38.5C-51.1,-49.9,-37.5,-57.8,-24,-62.8C-10.4,-67.8,3.2,-69.8,16.4,-69.4C29.6,-69.1,42.4,-66.4,52.3,-59.8C62.2,-53.2,70.7,-42.6,43.7,-69.1Z" transform="translate(100 100)" />
            </svg>
          </div>
          <div>
            <CardTitle className="font-serif text-3xl font-light text-primary mb-2">
              Loss
            </CardTitle>
            <CardDescription className="text-muted-foreground text-base">
              {isSignup 
                ? "Create your account to begin your healing journey"
                : "Welcome back to your safe space"
              }
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {!isSignup ? (
            // Login Form
            <Form {...loginForm}>
              <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-4">
                <FormField
                  control={loginForm.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-foreground font-medium">Username</FormLabel>
                      <FormControl>
                        <Input {...field} type="text" placeholder="Enter your username" 
                               className="rounded-xl py-3 border-border focus:ring-primary" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={loginForm.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-foreground font-medium">Password</FormLabel>
                      <FormControl>
                        <Input {...field} type="password" placeholder="Enter your password"
                               className="rounded-xl py-3 border-border focus:ring-primary" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button 
                  type="submit" 
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl py-6 font-medium shadow-sm h-auto"
                  disabled={loginMutation.isPending}
                >
                  {loginMutation.isPending ? 'Signing in...' : 'Sign In'}
                </Button>
              </form>
            </Form>
          ) : (
            // Signup Form  
            <Form {...signupForm}>
              <form onSubmit={signupForm.handleSubmit(onSignup)} className="space-y-4">
                <FormField
                  control={signupForm.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-foreground font-medium">Username</FormLabel>
                      <FormControl>
                        <Input {...field} type="text" placeholder="Choose a username"
                               className="rounded-xl py-3 border-border focus:ring-primary" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={signupForm.control}
                  name="relationship"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-foreground font-medium">I experienced the loss as a...</FormLabel>
                      <FormControl>
                        <div className="space-y-2 mt-2">
                          {[
                            { value: 'mother', label: 'Mother' },
                            { value: 'father', label: 'Father' }, 
                            { value: 'other', label: 'Other' }
                          ].map((option) => (
                            <Button
                              key={option.value}
                              type="button"
                              variant="outline"
                              onClick={() => field.onChange(option.value)}
                              className={`w-full rounded-xl py-3 px-4 text-left font-medium h-auto justify-start shadow-sm border-border ${
                                field.value === option.value 
                                  ? 'bg-primary text-primary-foreground border-primary' 
                                  : 'bg-white text-foreground hover:bg-muted'
                              }`}
                            >
                              {option.label}
                            </Button>
                          ))}
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={signupForm.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-foreground font-medium">Password</FormLabel>
                      <FormControl>
                        <Input {...field} type="password" placeholder="Create a password"
                               className="rounded-xl py-3 border-border focus:ring-primary" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={signupForm.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-foreground font-medium">Confirm Password</FormLabel>
                      <FormControl>
                        <Input {...field} type="password" placeholder="Confirm your password"
                               className="rounded-xl py-3 border-border focus:ring-primary" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button 
                  type="submit" 
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl py-6 font-medium shadow-sm h-auto"
                  disabled={signupMutation.isPending}
                >
                  {signupMutation.isPending ? 'Creating account...' : 'Create Account'}
                </Button>
              </form>
            </Form>
          )}

          <Separator />

          <div className="text-center">
            <Button
              variant="ghost"
              onClick={() => {
                setIsSignup(!isSignup);
                loginForm.reset();
                signupForm.reset();
              }}
              className="text-primary hover:text-primary/80 hover:bg-muted rounded-xl"
            >
              {isSignup 
                ? "Already have an account? Sign in" 
                : "New here? Create an account"
              }
            </Button>
          </div>

          <div className="text-center text-sm text-muted-foreground pt-4 space-y-2">
            <p>By continuing, you agree to our Terms of Service and Privacy Policy.</p>
            <p className="font-light italic">This is a safe, compassionate space for healing.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}