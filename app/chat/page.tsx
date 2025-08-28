"use client";

import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Send, Bot, User, ExternalLink, FileText, Mic, MicOff } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { cn } from '@/lib/utils';

export default function Chat() {
  const { chatMessages, addChatMessage, activeBudget } = useAppStore();
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [selectedCitations, setSelectedCitations] = useState<any[]>([]);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Mock NDIS knowledge base citations
  const mockCitations = [
    {
      title: "NDIS Operational Guidelines - Budget Management",
      url: "https://www.ndis.gov.au/providers/becoming-ndis-provider/operational-guidelines",
      snippet: "Participants can manage their NDIS budget quarterly with rollover provisions for unused funds..."
    },
    {
      title: "NDIS Price Guide 2024",
      url: "https://www.ndis.gov.au/providers/price-guides-and-pricing",
      snippet: "Current pricing structure for support categories and billing requirements..."
    },
    {
      title: "Plan Management Guidelines",
      url: "https://www.ndis.gov.au/participants/using-your-plan/plan-management",
      snippet: "Participants have three options for managing their NDIS plan: self-managed, plan managed, or NDIA managed..."
    }
  ];

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [chatMessages]);

  // Initialize with welcome message if no messages exist
  useEffect(() => {
    if (chatMessages.length === 0) {
      addChatMessage({
        content: `Hello! I'm your NDIS assistant. I can help you understand your budget, explain NDIS rules, and answer questions about plan management. 

${activeBudget ? `I can see you have your ${activeBudget.name} loaded with ${new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }).format(activeBudget.annualAllocation)} annual allocation.` : ''}

What would you like to know?`,
        isUser: false,
        citations: mockCitations.slice(0, 1)
      });
    }
  }, [chatMessages.length, addChatMessage, activeBudget]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = inputMessage.trim();
    setInputMessage('');
    setIsLoading(true);

    // Add user message
    addChatMessage({
      content: userMessage,
      isUser: true,
    });

    // Simulate AI response delay
    setTimeout(() => {
      const aiResponse = generateMockResponse(userMessage, activeBudget);
      addChatMessage({
        content: aiResponse.content,
        isUser: false,
        citations: aiResponse.citations,
      });
      setIsLoading(false);
    }, 1500);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const toggleListening = () => {
    setIsListening(!isListening);
    // In a real app, this would integrate with Web Speech API
    if (!isListening) {
      // Start speech recognition
      console.log('Starting speech recognition...');
    } else {
      // Stop speech recognition
      console.log('Stopping speech recognition...');
    }
  };

  const showCitations = (citations: any[]) => {
    setSelectedCitations(citations);
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col animate-fade-in">
      <div className="space-y-2 mb-6">
        <h1 className="text-3xl font-bold text-foreground">NDIS Chat Assistant</h1>
        <p className="text-muted-foreground">
          Get instant help with your NDIS plan, budget questions, and support guidelines
        </p>
      </div>

      <Card className="flex-1 flex flex-col">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2">
            <Bot className="h-5 w-5 text-hai-purple" />
            Chat Assistant
          </CardTitle>
          <CardDescription>
            Powered by NDIS knowledge base with real-time citations
          </CardDescription>
        </CardHeader>

        <CardContent className="flex-1 flex flex-col p-0">
          {/* Messages Area */}
          <ScrollArea className="flex-1 p-6" ref={scrollAreaRef}>
            <div className="space-y-6" role="log" aria-live="polite" aria-label="Chat messages">
              {chatMessages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    "flex gap-3 animate-fade-in",
                    message.isUser ? "justify-end" : "justify-start"
                  )}
                >
                  {!message.isUser && (
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-hai-purple rounded-full flex items-center justify-center">
                        <Bot className="h-4 w-4 text-white" />
                      </div>
                    </div>
                  )}
                  
                  <div className={cn(
                    "max-w-[80%] space-y-2",
                    message.isUser ? "text-right" : "text-left"
                  )}>
                    <div
                      className={cn(
                        "inline-block p-4 rounded-2xl text-sm leading-relaxed",
                        message.isUser
                          ? "bg-hai-purple text-white rounded-br-md"
                          : "bg-muted text-foreground rounded-bl-md border"
                      )}
                    >
                      <div className="whitespace-pre-wrap">
                        {message.content}
                      </div>
                    </div>

                    {/* Citations */}
                    {message.citations && message.citations.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {message.citations.map((citation, index) => (
                          <Sheet key={index}>
                            <SheetTrigger asChild>
                              <Badge 
                                variant="outline" 
                                className="cursor-pointer hover:bg-accent text-xs"
                                onClick={() => showCitations([citation])}
                              >
                                <FileText className="h-3 w-3 mr-1" />
                                Source {index + 1}
                              </Badge>
                            </SheetTrigger>
                            <SheetContent>
                              <SheetHeader>
                                <SheetTitle>Source Citation</SheetTitle>
                                <SheetDescription>
                                  Reference information from NDIS guidelines
                                </SheetDescription>
                              </SheetHeader>
                              <div className="mt-6 space-y-4">
                                <div>
                                  <h4 className="font-medium text-sm text-muted-foreground mb-1">Title</h4>
                                  <p className="font-medium">{citation.title}</p>
                                </div>
                                <div>
                                  <h4 className="font-medium text-sm text-muted-foreground mb-1">Excerpt</h4>
                                  <p className="text-sm leading-relaxed">{citation.snippet}</p>
                                </div>
                                <Button 
                                  variant="outline" 
                                  size="sm" 
                                  className="w-full"
                                  onClick={() => window.open(citation.url, '_blank')}
                                >
                                  <ExternalLink className="h-4 w-4 mr-2" />
                                  View Full Document
                                </Button>
                              </div>
                            </SheetContent>
                          </Sheet>
                        ))}
                      </div>
                    )}

                    <div className="text-xs text-muted-foreground">
                      {new Date(message.timestamp).toLocaleTimeString('en-AU')}
                    </div>
                  </div>

                  {message.isUser && (
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
                        <User className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {isLoading && (
                <div className="flex gap-3 animate-fade-in">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-hai-purple rounded-full flex items-center justify-center">
                      <Bot className="h-4 w-4 text-white animate-pulse" />
                    </div>
                  </div>
                  <div className="bg-muted rounded-2xl rounded-bl-md p-4 border">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" />
                      <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                      <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          {/* Input Area */}
          <div className="p-6 border-t bg-background">
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <Input
                  ref={inputRef}
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Ask me about your NDIS budget, plan management, or support categories..."
                  className="pr-12"
                  disabled={isLoading}
                  aria-label="Chat message input"
                />
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className={cn(
                    "absolute right-2 top-1/2 transform -translate-y-1/2 h-7 w-7 p-0",
                    isListening && "text-red-500"
                  )}
                  onClick={toggleListening}
                  aria-label={isListening ? "Stop voice input" : "Start voice input"}
                >
                  {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </Button>
              </div>
              <Button 
                onClick={handleSendMessage}
                disabled={!inputMessage.trim() || isLoading}
                size="default"
                className="bg-hai-purple hover:bg-hai-purple/90"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
            
            {/* Quick Action Buttons */}
            <div className="flex flex-wrap gap-2 mt-3">
              {[
                "Explain my current budget",
                "What's rollover?",
                "Support categories",
                "Plan review tips"
              ].map((suggestion) => (
                <Button
                  key={suggestion}
                  variant="outline"
                  size="sm"
                  className="text-xs"
                  onClick={() => setInputMessage(suggestion)}
                  disabled={isLoading}
                >
                  {suggestion}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function generateMockResponse(userMessage: string, activeBudget: any) {
  const message = userMessage.toLowerCase();
  
  if (message.includes('budget') || message.includes('explain my current')) {
    return {
      content: activeBudget 
        ? `Based on your ${activeBudget.name}, you have an annual allocation of ${new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }).format(activeBudget.annualAllocation)} split across four quarters.

Your current allocation breakdown:
- Q1: ${new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }).format(activeBudget.quarterlyAllocations[0])}
- Q2: ${new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }).format(activeBudget.quarterlyAllocations[1])}
- Q3: ${new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }).format(activeBudget.quarterlyAllocations[2])}
- Q4: ${new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }).format(activeBudget.quarterlyAllocations[3])}

You're currently in Quarter ${activeBudget.currentQuarter}. Any unspent funds from previous quarters will roll over to help you maintain flexibility in your support choices.`
        : `I'd be happy to help explain NDIS budgets! Your NDIS plan includes funding allocated across different support categories. You can manage this quarterly, and unused funds typically roll over to the next quarter, giving you flexibility in how you use your supports.`,
      citations: [
        {
          title: "NDIS Operational Guidelines - Budget Management",
          url: "https://www.ndis.gov.au/providers/becoming-ndis-provider/operational-guidelines",
          snippet: "Participants can manage their NDIS budget quarterly with rollover provisions for unused funds..."
        }
      ]
    };
  }
  
  if (message.includes('rollover')) {
    return {
      content: `NDIS fund rollover allows you to carry unused funding from one quarter to the next within your plan year. This means:

🔹 **Quarterly Rollover**: Unspent funds automatically move to your next quarter
🔹 **Flexibility**: You can save for larger purchases or intensive support periods  
🔹 **No Penalties**: There's no penalty for underspending in a quarter
🔹 **Plan Year Limit**: Funds must be used within your 12-month plan period

For example, if you allocate $12,000 for Q1 but only spend $9,000, the remaining $3,000 rolls over to Q2, giving you $15,000 to work with in that quarter.

This system helps you manage varying support needs throughout the year while maintaining budget control.`,
      citations: [
        {
          title: "NDIS Plan Management - Fund Rollovers",
          url: "https://www.ndis.gov.au/participants/using-your-plan/plan-management",
          snippet: "Unused funding in quarterly budgets can roll over to subsequent quarters within the same plan year..."
        }
      ]
    };
  }
  
  if (message.includes('categories') || message.includes('support categories')) {
    return {
      content: `NDIS supports are organized into four main categories:

🏠 **Core Supports**
- Daily living tasks and personal care
- Transport to access community and employment
- Consumables like continence aids

🏛️ **Capital Supports** 
- Assistive technology and equipment
- Home and vehicle modifications

💼 **Capacity Building**
- Support coordination and plan management  
- Skills development for independence
- Employment and education support

⚡ **Higher Level Supports**
- Specialist disability accommodation (SDA)
- Specialist behavior support

Each category has specific pricing and usage rules. Your plan will show exactly how much funding you have in each category and what supports you can purchase.`,
      citations: [
        {
          title: "NDIS Support Categories Guide",
          url: "https://www.ndis.gov.au/understanding/ndis-supports",
          snippet: "The NDIS provides funding for supports across four main categories, each with specific guidelines..."
        }
      ]
    };
  }
  
  if (message.includes('plan review') || message.includes('review')) {
    return {
      content: `Plan reviews are your opportunity to adjust your NDIS plan based on your changing needs and goals:

📅 **When Reviews Happen**
- Typically 12 months after your plan starts
- Can request earlier if your needs change significantly
- Scheduled reviews help ensure your plan stays relevant

📝 **What to Prepare**
- Goal progress reports (like those in your Hai Helper goals section)
- Evidence of changed circumstances or needs
- Feedback from your support team
- Your budget usage patterns and any challenges

🎯 **Focus Areas**
- How well current supports are working
- Progress toward your independence goals  
- Any new supports you might need
- Budget adjustments based on actual usage

💡 **Pro Tip**: Keep regular notes about what's working and what isn't. The budget tracking in Hai Helper can provide valuable usage patterns to discuss during your review.`,
      citations: [
        {
          title: "NDIS Plan Reviews Process",
          url: "https://www.ndis.gov.au/participants/reviewing-your-plan",
          snippet: "Plan reviews ensure your NDIS plan continues to meet your support needs and help you work towards your goals..."
        }
      ]
    };
  }
  
  // Default response
  return {
    content: `I understand you're asking about "${userMessage}". While I don't have specific information about that topic in my current knowledge base, I can help you with:

• Budget management and quarterly planning
• NDIS support categories and rules  
• Plan reviews and goal setting
• Invoice processing and claims
• General NDIS guidelines and procedures

Is there a specific aspect of NDIS management I can help clarify for you?`,
    citations: [
      {
        title: "NDIS Participant Guide",
        url: "https://www.ndis.gov.au/participants",
        snippet: "Comprehensive guide covering all aspects of NDIS participation, plan management, and support access..."
      }
    ]
  };
}