import { useState } from "react";
import { useAddWaterIntake } from "@/hooks/use-hydration";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { speechRecognition } from "@/lib/speech-recognition";

const quickAmounts = [
  { amount: 250, label: "250ml", sublabel: "Glass", icon: "fas fa-glass-water" },
  { amount: 500, label: "500ml", sublabel: "Bottle", icon: "fas fa-bottle-water" },
  { amount: 750, label: "750ml", sublabel: "Large Cup", icon: "fas fa-mug-hot" },
];

export default function QuickAddButtons() {
  const [customAmount, setCustomAmount] = useState("");
  const [customDialogOpen, setCustomDialogOpen] = useState(false);
  const [voiceListening, setVoiceListening] = useState(false);
  const addWaterMutation = useAddWaterIntake();
  const { toast } = useToast();

  const handleAddWater = async (amount: number, type: string) => {
    try {
      await addWaterMutation.mutateAsync({ amount, type });
      toast({
        title: "Water logged!",
        description: `Added ${amount}ml to your daily intake.`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to log water intake.",
        variant: "destructive",
      });
    }
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseInt(customAmount);
    if (amount && amount > 0) {
      handleAddWater(amount, "custom");
      setCustomAmount("");
      setCustomDialogOpen(false);
    }
  };

  const handleVoiceInput = () => {
    if (!speechRecognition.isAvailable()) {
      toast({
        title: "Voice input unavailable",
        description: "Your browser doesn't support voice recognition.",
        variant: "destructive",
      });
      return;
    }

    setVoiceListening(true);
    
    speechRecognition.startListening(
      (result) => {
        setVoiceListening(false);
        const amount = speechRecognition.parseWaterAmount(result);
        
        if (amount) {
          handleAddWater(amount, "voice");
          toast({
            title: "Voice input recognized!",
            description: `Added ${amount}ml from voice command: "${result}"`,
          });
        } else {
          toast({
            title: "Could not understand",
            description: `Try saying something like "250 milliliters" or "2 glasses"`,
            variant: "destructive",
          });
        }
      },
      (error) => {
        setVoiceListening(false);
        toast({
          title: "Voice input error",
          description: error,
          variant: "destructive",
        });
      }
    );
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
      <h3 className="text-lg font-semibold mb-4">Quick Add Water</h3>
      
      <div className="grid grid-cols-2 gap-3 mb-4">
        {quickAmounts.map((item) => (
          <Button
            key={item.amount}
            variant="outline"
            className="flex flex-col items-center justify-center p-4 h-20 border-2 hover:border-primary hover:bg-primary/5 focus:border-primary focus:bg-primary/5"
            onClick={() => handleAddWater(item.amount, item.sublabel.toLowerCase())}
            disabled={addWaterMutation.isPending}
            data-testid={`button-add-${item.amount}ml`}
            aria-label={`Add ${item.amount}ml of water`}
          >
            <i className={`${item.icon} text-2xl text-primary mb-2`} aria-hidden="true" />
            <span className="font-semibold">{item.label}</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">{item.sublabel}</span>
          </Button>
        ))}

        <Dialog open={customDialogOpen} onOpenChange={setCustomDialogOpen}>
          <DialogTrigger asChild>
            <Button
              variant="outline"
              className="flex flex-col items-center justify-center p-4 h-20 border-2 hover:border-primary hover:bg-primary/5 focus:border-primary focus:bg-primary/5"
              data-testid="button-custom-amount"
              aria-label="Add custom amount of water"
            >
              <i className="fas fa-plus-circle text-2xl text-slate-400 mb-2" aria-hidden="true" />
              <span className="font-semibold text-slate-600 dark:text-slate-400">Custom</span>
              <span className="text-xs text-slate-500 dark:text-slate-400">Amount</span>
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add Custom Amount</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCustomSubmit} className="space-y-4">
              <div>
                <Label htmlFor="customAmount">Amount (ml)</Label>
                <Input
                  id="customAmount"
                  type="number"
                  placeholder="e.g. 350"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  min="1"
                  max="5000"
                  data-testid="input-custom-amount"
                  aria-label="Enter custom water amount in milliliters"
                />
              </div>
              <Button 
                type="submit" 
                className="w-full"
                disabled={!customAmount || addWaterMutation.isPending}
                data-testid="button-submit-custom"
              >
                Add Water
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Button
        className="w-full bg-secondary hover:bg-secondary/90 text-white font-medium"
        onClick={handleVoiceInput}
        disabled={voiceListening || addWaterMutation.isPending}
        data-testid="button-voice-input"
        aria-label="Start voice input for water logging"
      >
        <i className="fas fa-microphone mr-3" aria-hidden="true" />
        <span>{voiceListening ? "Listening..." : "Voice Input"}</span>
        <span className="ml-2 text-xs bg-white/20 px-2 py-1 rounded">
          {voiceListening ? "Speak now" : "Hands-free"}
        </span>
      </Button>
    </div>
  );
}
