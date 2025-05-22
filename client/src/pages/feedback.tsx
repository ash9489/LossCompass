import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";

export default function Feedback() {
  const [location, navigate] = useLocation();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    feedback: "",
    experienceRating: "",
    email: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleRadioChange = (value: string) => {
    setFormData((prev) => ({ ...prev, experienceRating: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // In a real app, this would submit to a backend API
      await new Promise((resolve) => setTimeout(resolve, 1000));

      toast({
        title: "Feedback submitted",
        description: "Thank you for helping us improve the Loss app.",
      });

      // Reset form
      setFormData({
        feedback: "",
        experienceRating: "",
        email: "",
      });

      // Navigate back to home after successful submission
      setTimeout(() => navigate("/"), 1500);
    } catch (error) {
      toast({
        title: "Something went wrong",
        description: "Please try again later.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-6 py-8">
      <div className="mb-8">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => window.history.back()}
          className="text-neutral-dark mb-4"
        >
          <i className="fas fa-arrow-left"></i>
        </Button>
        <h1 className="font-serif text-2xl text-primary-dark">Share Your Feedback</h1>
        <p className="text-neutral-dark mt-2">
          Help us improve the Loss app to better support our community. Your insights are invaluable.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="feedback">Your feedback</Label>
          <Textarea
            id="feedback"
            name="feedback"
            placeholder="What has your experience been like? Any suggestions for improvements?"
            className="min-h-32 bg-white border-neutral-light"
            value={formData.feedback}
            onChange={handleChange}
            required
          />
        </div>

        <div className="space-y-3">
          <Label htmlFor="experienceRating">How would you rate your experience?</Label>
          <RadioGroup
            value={formData.experienceRating}
            onValueChange={handleRadioChange}
            className="flex flex-col space-y-3"
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="very_satisfied" id="very_satisfied" />
              <Label htmlFor="very_satisfied" className="font-normal">
                Very satisfied
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="satisfied" id="satisfied" />
              <Label htmlFor="satisfied" className="font-normal">
                Satisfied
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="neutral" id="neutral" />
              <Label htmlFor="neutral" className="font-normal">
                Neutral
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="dissatisfied" id="dissatisfied" />
              <Label htmlFor="dissatisfied" className="font-normal">
                Dissatisfied
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="very_dissatisfied" id="very_dissatisfied" />
              <Label htmlFor="very_dissatisfied" className="font-normal">
                Very dissatisfied
              </Label>
            </div>
          </RadioGroup>
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email (optional)</Label>
          <Input
            type="email"
            id="email"
            name="email"
            placeholder="Your email if you'd like us to follow up"
            className="bg-white border-neutral-light"
            value={formData.email}
            onChange={handleChange}
          />
          <p className="text-xs text-neutral-medium">
            We'll only use this to contact you about your feedback if needed.
          </p>
        </div>

        <Button 
          type="submit" 
          className="w-full bg-primary hover:bg-primary-dark text-white"
          disabled={loading || !formData.feedback || !formData.experienceRating}
        >
          {loading ? <i className="fas fa-spinner fa-spin mr-2"></i> : null}
          {loading ? "Submitting..." : "Submit Feedback"}
        </Button>
      </form>
    </div>
  );
}