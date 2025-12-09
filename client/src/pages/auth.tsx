import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { useApp } from '@/contexts/AppContext';

// Mobile signup flow steps
type SignupStep = 'welcome' | 'credentials' | 'relationship';

// Form schema for credentials step
const credentialsSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type CredentialsForm = z.infer<typeof credentialsSchema>;

export default function Auth() {
  const [currentStep, setCurrentStep] = useState<SignupStep>('welcome');
  const [showLogin, setShowLogin] = useState(false);
  const { toast } = useToast();
  const { setUser, setIsAuthenticated, startOnboarding } = useApp();

  // Credentials form (used for both login and signup)
  const credentialsForm = useForm<CredentialsForm>({
    resolver: zodResolver(credentialsSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  // Authentication mutations
  const loginMutation = useMutation({
    mutationFn: async (data: CredentialsForm) => {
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
    },
    onError: (error: any) => {
      toast({
        title: 'Login failed',
        description: error.message || 'Please check your credentials and try again.',
        variant: 'destructive',
      });
    },
  });

  const signupMutation = useMutation({
    mutationFn: async (data: CredentialsForm & { relationship: string }) => {
      const response = await apiRequest('POST', '/api/auth/signup', data);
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
    },
    onError: (error: any) => {
      toast({
        title: 'Signup failed',
        description: error.message || 'Please try again with different information.',
        variant: 'destructive',
      });
    },
  });

  const handleCredentialsSubmit = (data: CredentialsForm) => {
    if (showLogin) {
      loginMutation.mutate(data);
    } else {
      // Move to relationship selection
      setCurrentStep('relationship');
    }
  };

  const handleRelationshipSelect = (relationship: 'mother' | 'father' | 'other') => {
    const credentials = credentialsForm.getValues();
    signupMutation.mutate({
      ...credentials,
      relationship
    });
  };

  // Welcome screen
  const renderWelcomeScreen = () => (
    <div className="absolute inset-0 flex flex-col px-6 pt-16 pb-8 z-50" 
         style={{
           background: 'linear-gradient(135deg, hsl(30, 30%, 96%) 0%, hsl(270, 35%, 96%) 100%)',
         }}>
      
      {/* Header section with logo and title */}
      <div className="text-center space-y-6 mb-8">
        {/* Abstract illustration */}
        <div className="w-24 h-24 rounded-full overflow-hidden mx-auto">
          <svg width="100%" height="100%" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
            <path fill="hsl(270, 35%, 62%)" d="M43.7,-69.1C54.4,-62.3,59.5,-46.3,63.6,-31.9C67.7,-17.5,70.8,-4.6,68.2,7C65.7,18.6,57.5,28.9,47.9,36.5C38.2,44.1,27.1,49,15.3,53.5C3.6,58,-8.9,62.1,-19.9,59.4C-30.9,56.7,-40.5,47.2,-48.8,36.6C-57.1,26,-64.2,14.3,-66.6,1C-69,-12.3,-66.9,-27.1,-59,-38.5C-51.1,-49.9,-37.5,-57.8,-24,-62.8C-10.4,-67.8,3.2,-69.8,16.4,-69.4C29.6,-69.1,42.4,-66.4,52.3,-59.8C62.2,-53.2,70.7,-42.6,43.7,-69.1Z" transform="translate(100 100)" />
          </svg>
        </div>
        
        <div className="space-y-2">
          <h1 className="font-serif text-3xl font-light text-primary">Loss</h1>
          <p className="text-base text-foreground max-w-xs mx-auto">A compassionate companion through pregnancy loss</p>
        </div>
      </div>

      {/* Value propositions */}
      <div className="flex-1 flex flex-col justify-center">
        <div className="space-y-3 max-w-sm mx-auto">
          <div className="flex items-start space-x-3 text-left">
            <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-primary text-xs">💜</span>
            </div>
            <p className="text-sm text-foreground leading-relaxed">24/7 AI support that remembers your journey</p>
          </div>
          <div className="flex items-start space-x-3 text-left">
            <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-primary text-xs">🤝</span>
            </div>
            <p className="text-sm text-foreground leading-relaxed">Safe anonymous community of understanding</p>
          </div>
          <div className="flex items-start space-x-3 text-left">
            <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-primary text-xs">📝</span>
            </div>
            <p className="text-sm text-foreground leading-relaxed">Private journaling with mood tracking</p>
          </div>
        </div>
      </div>
      
      {/* Bottom CTA section */}
      <div className="space-y-4 mt-8">
        <Button
          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl py-4 font-medium shadow-sm h-auto text-base"
          onClick={() => setCurrentStep('credentials')}
          data-testid="button-get-started"
        >
          Get Started
        </Button>
        
        <Button
          variant="ghost"
          className="w-full text-primary hover:text-primary/80 hover:bg-muted/50 rounded-xl py-3 h-auto"
          onClick={() => {
            setShowLogin(true);
            setCurrentStep('credentials');
          }}
          data-testid="button-login"
        >
          I already have an account
        </Button>
        
        <div className="text-center text-xs text-muted-foreground mt-3 space-y-2">
          <p>A safe space to heal, connect, and be heard</p>
          <p>
            By continuing, you agree to our{' '}
            <a href={`${window.location.origin}/marketing/terms.html`} target="_blank" className="text-primary underline">
              Terms of Service
            </a>{' '}
            and{' '}
            <a href={`${window.location.origin}/marketing/privacy.html`} target="_blank" className="text-primary underline">
              Privacy Policy
            </a>
          </p>
        </div>
      </div>
    </div>
  );

  // Credentials screen
  const renderCredentialsScreen = () => (
    <div className="absolute inset-0 flex flex-col p-6 z-50" 
         style={{
           background: 'linear-gradient(135deg, hsl(30, 30%, 96%) 0%, hsl(270, 35%, 96%) 100%)',
         }}>
      {/* Back button */}
      <div className="flex items-start mb-4">
        <Button 
          variant="ghost"
          size="icon"
          onClick={() => {
            setCurrentStep('welcome');
            setShowLogin(false);
          }}
          className="text-foreground"
        >
          <span className="text-lg">←</span>
        </Button>
      </div>

      <div className="flex-1 flex flex-col justify-center space-y-8">
        <div className="text-center space-y-2">
          <h2 className="font-serif text-2xl text-primary">
            {showLogin ? 'Welcome back' : 'Create your account'}
          </h2>
          <p className="text-muted-foreground">
            {showLogin ? 'Sign in to continue your healing journey' : 'Your safe space awaits'}
          </p>
        </div>
        
        <Form {...credentialsForm}>
          <form onSubmit={credentialsForm.handleSubmit(handleCredentialsSubmit)} className="space-y-6">
            <FormField
              control={credentialsForm.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-foreground font-medium">Username</FormLabel>
                  <FormControl>
                    <Input {...field} type="text" placeholder={showLogin ? "Enter your username" : "Choose a username"} 
                           className="rounded-xl py-4 border-border focus:ring-primary text-base"
                           data-testid="input-username" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={credentialsForm.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-foreground font-medium">Password</FormLabel>
                  <FormControl>
                    <Input {...field} type="password" placeholder={showLogin ? "Enter your password" : "Create a secure password"}
                           className="rounded-xl py-4 border-border focus:ring-primary text-base"
                           data-testid="input-password" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button 
              type="submit" 
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl py-6 font-medium shadow-sm h-auto text-base"
              disabled={loginMutation.isPending || signupMutation.isPending}
              data-testid="button-submit-auth"
            >
              {loginMutation.isPending || signupMutation.isPending 
                ? 'Please wait...' 
                : showLogin ? 'Sign In' : 'Continue'
              }
            </Button>
          </form>
        </Form>
      </div>

      <div className="text-center text-xs text-muted-foreground pb-6 space-y-2">
        <p className="font-light italic">This is a safe, compassionate space for healing</p>
        <p>
          By creating an account, you agree to our{' '}
          <a href={`${window.location.origin}/marketing/terms.html`} target="_blank" className="text-primary underline">
            Terms
          </a>{' '}
          and{' '}
          <a href={`${window.location.origin}/marketing/privacy.html`} target="_blank" className="text-primary underline">
            Privacy Policy
          </a>
        </p>
      </div>
    </div>
  );

  // Relationship selection screen (only for signup)
  const renderRelationshipScreen = () => (
    <div className="absolute inset-0 flex flex-col p-6 z-50" 
         style={{
           background: 'linear-gradient(135deg, hsl(30, 30%, 96%) 0%, hsl(270, 35%, 96%) 100%)',
         }}>
      {/* Back button */}
      <div className="flex items-start mb-4">
        <Button 
          variant="ghost"
          size="icon"
          onClick={() => setCurrentStep('credentials')}
          className="text-foreground"
        >
          <span className="text-lg">←</span>
        </Button>
      </div>
      
      <div className="flex-1 flex flex-col justify-center space-y-8">
        <div className="text-center space-y-2">
          <h2 className="font-serif text-2xl text-primary">Who are you grieving for?</h2>
          <p className="text-muted-foreground max-w-sm mx-auto">This helps us provide the most supportive experience for your specific journey</p>
        </div>
        
        <div className="space-y-4 max-w-sm mx-auto w-full">
          {[
            { value: 'mother', label: 'I experienced the loss as a mother', icon: '👩' },
            { value: 'father', label: 'I experienced the loss as a father', icon: '👨' },
            { value: 'other', label: 'Other relationship to the loss', icon: '💙' }
          ].map((option) => (
            <Button
              key={option.value}
              variant="outline"
              onClick={() => handleRelationshipSelect(option.value as any)}
              disabled={signupMutation.isPending}
              className="w-full bg-white border-border rounded-xl py-6 px-4 text-left font-medium h-auto justify-start shadow-sm hover:bg-muted group"
              data-testid={`button-relationship-${option.value}`}
            >
              <div className="flex items-center space-x-3">
                <span className="text-2xl group-hover:scale-110 transition-transform">{option.icon}</span>
                <span className="text-foreground">{option.label}</span>
              </div>
            </Button>
          ))}
        </div>
      </div>
      
      <div className="text-center text-sm text-muted-foreground pb-6">
        <p className="font-light italic">All information is kept private and secure</p>
      </div>
    </div>
  );

  return (
    <div className="max-w-md mx-auto h-screen overflow-hidden flex flex-col relative">
      {currentStep === 'welcome' && renderWelcomeScreen()}
      {currentStep === 'credentials' && renderCredentialsScreen()}
      {currentStep === 'relationship' && renderRelationshipScreen()}
    </div>
  );
}