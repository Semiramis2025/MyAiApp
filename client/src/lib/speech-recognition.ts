export class SpeechRecognitionService {
  private recognition: any | null = null;
  private isSupported = false;

  constructor() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      this.recognition = new SpeechRecognition();
      this.isSupported = true;
      
      if (this.recognition) {
        this.recognition.continuous = false;
        this.recognition.interimResults = false;
        this.recognition.lang = 'en-US';
      }
    }
  }

  isAvailable(): boolean {
    return this.isSupported;
  }

  startListening(
    onResult: (result: string) => void,
    onError: (error: string) => void
  ): void {
    if (!this.recognition) {
      onError("Speech recognition not supported");
      return;
    }

    this.recognition.onresult = (event: any) => {
      const result = event.results[0][0].transcript;
      onResult(result);
    };

    this.recognition.onerror = (event: any) => {
      onError(`Speech recognition error: ${event.error}`);
    };

    this.recognition.start();
  }

  stop(): void {
    if (this.recognition) {
      this.recognition.stop();
    }
  }

  parseWaterAmount(text: string): number | null {
    const lowerText = text.toLowerCase();
    
    // Look for patterns like "250ml", "2 glasses", "half a liter"
    const mlMatch = lowerText.match(/(\d+)\s*ml/);
    if (mlMatch) {
      return parseInt(mlMatch[1]);
    }
    
    const literMatch = lowerText.match(/(\d+(?:\.\d+)?)\s*liter/);
    if (literMatch) {
      return Math.round(parseFloat(literMatch[1]) * 1000);
    }
    
    const glassMatch = lowerText.match(/(\d+)\s*glass/);
    if (glassMatch) {
      return parseInt(glassMatch[1]) * 250; // Assume 250ml per glass
    }
    
    const bottleMatch = lowerText.match(/(\d+)\s*bottle/);
    if (bottleMatch) {
      return parseInt(bottleMatch[1]) * 500; // Assume 500ml per bottle
    }
    
    // Handle "half" expressions
    if (lowerText.includes("half") && lowerText.includes("liter")) {
      return 500;
    }
    
    return null;
  }
}

export const speechRecognition = new SpeechRecognitionService();

// Extend the Window interface to include speech recognition
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}
