"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { toast } from "@/hooks/use-toast"
import { Send, Shield, Phone, Truck, Flame, CloudRain, MapPin, Users, AlertTriangle, Clock } from "lucide-react"
import Link from "next/link"

interface Message {
  id: string
  content: string
  sender: "user" | "ai"
  timestamp: Date
  severity?: "low" | "medium" | "critical"
}

interface SeverityLevel {
  level: "low" | "medium" | "critical"
  percentage: number
  color: string
  description: string
}
// Basic AI fallback responses for greetings & casual inputs
const getBasicResponse = (message: string): string | null => {
  const lower = message.toLowerCase()

  // Greetings
  if (["hi", "hello", "hey"].some((g) => lower.includes(g))) {
    return "Hello! 👋 I'm SOSmate, your AI emergency assistant. How are you feeling today?"
  }

  if (lower.includes("who are you")) {
    return "I'm SOSmate, built to assist you during emergencies by analyzing severity, sharing your live location, and connecting with help services."
  }

  if (lower.includes("thank")) {
    return "You're welcome! Stay safe, and remember you can send an SOS anytime from the right panel."
  }

  // Fire emergencies
  if (lower.includes("fire") || lower.includes("burning")) {
    return "🚨 Fire detected! Please evacuate immediately and call the Fire Department using the SOS button."
  }

  // Medical emergencies
  if (lower.includes("chest pain")) {
    return "⚠️ Chest pain can be serious! Call Medical services immediately or go to the nearest hospital."
  }

  if (lower.includes("headache") || lower.includes("fever") || lower.includes("dizziness")) {
    return "🤒 Monitor your symptoms. If it worsens, please contact Medical services."
  }

  // Police / security
  if (lower.includes("robbery") || lower.includes("theft") || lower.includes("assault")) {
    return "🚓 This is a police emergency! Please press the Police SOS button immediately."
  }

  // Natural disasters
  if (
    lower.includes("flood") ||
    lower.includes("earthquake") ||
    lower.includes("storm") ||
    lower.includes("hurricane") ||
    lower.includes("tornado")
  ) {
    return "🌪️ Natural disaster detected! Follow safety protocols and use the Natural Disaster SOS button to alert authorities."
  }

  return null // no match, fallback to backend API
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      content:
        "Hello! I'm your AI emergency assistant. Please describe your situation and I'll help assess the severity and provide guidance. What's happening?",
      sender: "ai",
      timestamp: new Date(),
    },
  ])
  const [inputValue, setInputValue] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [currentSeverity, setCurrentSeverity] = useState<SeverityLevel>({
    level: "low",
    percentage: 0,
    color: "bg-green-500",
    description: "No emergency detected",
  })
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const getSeverityInfo = (level: "low" | "medium" | "critical", percentage: number): SeverityLevel => {
    switch (level) {
      case "critical":
        return {
          level: "critical",
          percentage,
          color: "bg-red-500",
          description: "Critical emergency - Immediate action required",
        }
      case "medium":
        return {
          level: "medium",
          percentage,
          color: "bg-yellow-500",
          description: "Medium severity - Medical attention recommended",
        }
      case "low":
        return {
          level: "low",
          percentage,
          color: "bg-green-500",
          description: "Low severity - Monitor situation",
        }
      default:
        return {
          level: "medium",
          percentage: 50,
          color: "bg-yellow-500",
          description: "Assessing situation...",
        }
    }
  }

  // const handleSendMessage = async () => {
  //   if (!inputValue.trim()) return

  //   const userMessage: Message = {
  //     id: Date.now().toString(),
  //     content: inputValue,
  //     sender: "user",
  //     timestamp: new Date(),
  //   }

  //   setMessages((prev) => [...prev, userMessage])
  //   const currentInput = inputValue
  //   setInputValue("")
  //   setIsLoading(true)

  //   try {
  //     const response = await fetch("/api/chat", {
  //       method: "POST",
  //       headers: {
  //         "Content-Type": "application/json",
  //       },
  //       body: JSON.stringify({ message: currentInput }),
  //     })

  //     if (!response.ok) {
  //       throw new Error("Failed to get AI response")
  //     }

  //     const data = await response.json()

  //     // Update severity based on AI analysis
  //     const severityInfo = getSeverityInfo(data.severity, data.percentage)
  //     setCurrentSeverity(severityInfo)

  //     const aiResponse: Message = {
  //       id: (Date.now() + 1).toString(),
  //       content: data.response,
  //       sender: "ai",
  //       timestamp: new Date(),
  //       severity: data.severity,
  //     }

  //     setMessages((prev) => [...prev, aiResponse])
  //   } catch (error) {
  //     console.error("Error getting AI response:", error)

  //     // Fallback response in case of API error
  //     const errorResponse: Message = {
  //       id: (Date.now() + 1).toString(),
  //       content:
  //         "I'm sorry, I'm having trouble processing your request right now. If this is a life-threatening emergency, please call Emergency immediately (from right of your screen). For non-emergency situations, please try again in a moment.",
  //       sender: "ai",
  //       timestamp: new Date(),
  //       severity: "medium",
  //     }

  //     setMessages((prev) => [...prev, errorResponse])

  //     toast({
  //       title: "Connection Error",
  //       description: "Unable to connect to AI assistant. Please try again.",
  //       variant: "destructive",
  //     })
  //   } finally {
  //     setIsLoading(false)
  //   }
  // }
  const handleSendMessage = async () => {
    if (!inputValue.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputValue,
      sender: "user",
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    const currentInput = inputValue
    setInputValue("")
    setIsLoading(true)

    // ✅ Check if it's casual chat before API call
    const basicReply = getBasicResponse(currentInput)
    if (basicReply) {
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        content: basicReply,
        sender: "ai",
        timestamp: new Date(),
        severity: "low",
      }
      setMessages((prev) => [...prev, aiResponse])
      setCurrentSeverity(getSeverityInfo("low", 10))
      setIsLoading(false)
      return
    }

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: currentInput }),
      })

      if (!response.ok) throw new Error("Failed to get AI response")
      const data = await response.json()

      const severityInfo = getSeverityInfo(data.severity, data.percentage)
      setCurrentSeverity(severityInfo)

      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        content: data.response,
        sender: "ai",
        timestamp: new Date(),
        severity: data.severity,
      }
      setMessages((prev) => [...prev, aiResponse])
    } catch (error) {
      console.error("Error getting AI response:", error)

      const errorResponse: Message = {
        id: (Date.now() + 1).toString(),
        content:
          "⚠️ I'm having trouble connecting right now. If this is a critical emergency, please call emergency services immediately. Otherwise, try again shortly.",
        sender: "ai",
        timestamp: new Date(),
        severity: "medium",
      }
      setMessages((prev) => [...prev, errorResponse])

      toast({
        title: "Connection Error",
        description: "Unable to connect to AI assistant. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }


  const handleSOSAlert = (service: string, icon: React.ReactNode) => {
    // Simulate GPS location capture
    const mockLocation = "37.7749° N, 122.4194° W"

    toast({
      title: "SOS Alert Sent!",
      description: `Alert sent to ${service} with live GPS location: ${mockLocation}`,
      duration: 5000,
    })

    // Simulate family notification
    setTimeout(() => {
      toast({
        title: "Family Notified",
        description: "Alert sent to registered family members with your location and situation.",
        duration: 5000,
      })
    }, 2000)

    // Add system message to chat
    const systemMessage: Message = {
      id: Date.now().toString(),
      content: `🚨 SOS Alert sent to ${service}!\n\n📍 Location shared: ${mockLocation}\n👥 Family members notified\n⏰ Emergency services dispatched\n\nHelp is on the way. Stay calm and follow any instructions from emergency responders.`,
      sender: "ai",
      timestamp: new Date(),
      severity: "critical",
    }

    setMessages((prev) => [...prev, systemMessage])
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center space-x-2">
              <Shield className="h-8 w-8 text-primary" />
              <span className="text-2xl font-bold text-foreground">SOSmate</span>
            </Link>
            <div className="flex items-center space-x-4">
              <Badge variant={currentSeverity.level === "critical" ? "destructive" : "secondary"}>
                Emergency Chat Active
              </Badge>
              <Button variant="outline" asChild>
                <Link href="/dashboard">Dashboard</Link>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid lg:grid-cols-4 gap-6 h-[calc(100vh-8rem)]">
          {/* Chat Window */}
          <div className="lg:col-span-3 flex flex-col">
            <Card className="flex-1 flex flex-col">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center space-x-2">
                  <AlertTriangle className="h-5 w-5 text-primary" />
                  <span>Emergency AI Assistant</span>
                  <Badge variant="secondary" className="ml-2">
                    Powered by AI
                  </Badge>
                </CardTitle>
              </CardHeader>

              <CardContent className="flex-1 flex flex-col p-0">
                {/* Messages */}
                <ScrollArea className="flex-1 px-6">
                  <div className="space-y-4 pb-4">
                    {messages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[80%] rounded-lg px-4 py-2 ${message.sender === "user"
                            ? "bg-primary text-primary-foreground"
                            : message.severity === "critical"
                              ? "bg-destructive/10 border border-destructive/20 text-foreground"
                              : "bg-muted text-foreground"
                            }`}
                        >
                          <div className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</div>
                          <div className="flex items-center justify-between mt-2 text-xs opacity-70">
                            {/* <span>
                              {message.timestamp.toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span> */}
                            <span>
                              {message.timestamp.toLocaleTimeString("en-US", {
                                hour: "2-digit",
                                minute: "2-digit",
                                hour12: true, // ensures AM/PM format
                              })}
                            </span>

                            {message.severity && (
                              <Badge
                                variant={message.severity === "critical" ? "destructive" : "secondary"}
                                className="text-xs"
                              >
                                {message.severity}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                    {isLoading && (
                      <div className="flex justify-start">
                        <div className="bg-muted rounded-lg px-4 py-2 max-w-[80%]">
                          <div className="flex items-center space-x-2">
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                            <span className="text-sm text-muted-foreground">AI is analyzing your emergency...</span>
                          </div>
                        </div>
                      </div>
                    )}
                    <div ref={messagesEndRef} />
                  </div>
                </ScrollArea>

                {/* Severity Prediction Bar */}
                <div className="px-6 py-4 border-t border-border">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">AI Severity Assessment</span>
                      <span className="text-muted-foreground">{currentSeverity.percentage}%</span>
                    </div>
                    <Progress value={currentSeverity.percentage} className="h-2" />
                    <div className="flex items-center space-x-2">
                      <div className={`w-3 h-3 rounded-full ${currentSeverity.color}`} />
                      <span className="text-sm text-muted-foreground">{currentSeverity.description}</span>
                    </div>
                  </div>
                </div>

                {/* Input Area */}
                <div className="px-6 py-4 border-t border-border">
                  <div className="flex space-x-2">
                    <Input
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Describe your emergency situation..."
                      className="flex-1"
                      disabled={isLoading}
                    />
                    <Button onClick={handleSendMessage} disabled={!inputValue.trim() || isLoading} size="icon">
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* SOS Panel */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="text-center text-lg">Emergency SOS</CardTitle>
                <p className="text-sm text-muted-foreground text-center">
                  Tap to send immediate alert with GPS location
                </p>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  onClick={() => handleSOSAlert("Police", <Phone className="h-5 w-5" />)}
                  className="w-full h-16 bg-blue-600 hover:bg-blue-700 text-white"
                  size="lg"
                >
                  <div className="flex flex-col items-center space-y-1">
                    <Phone className="h-6 w-6" />
                    <span className="font-semibold">Police</span>
                  </div>
                </Button>

                <Button
                  onClick={() => handleSOSAlert("Medical", <Truck className="h-5 w-5" />)}
                  className="w-full h-16 bg-green-600 hover:bg-green-700 text-white"
                  size="lg"
                >
                  <div className="flex flex-col items-center space-y-1">
                    <Truck className="h-6 w-6" />
                    <span className="font-semibold">Medical</span>
                  </div>
                </Button>

                <Button
                  onClick={() => handleSOSAlert("Fire Department", <Flame className="h-5 w-5" />)}
                  className="w-full h-16 bg-red-600 hover:bg-red-700 text-white"
                  size="lg"
                >
                  <div className="flex flex-col items-center space-y-1">
                    <Flame className="h-6 w-6" />
                    <span className="font-semibold">Fire</span>
                  </div>
                </Button>

                <Button
                  onClick={() => handleSOSAlert("Natural Disaster Response", <CloudRain className="h-5 w-5" />)}
                  className="w-full h-16 bg-orange-600 hover:bg-orange-700 text-white"
                  size="lg"
                >
                  <div className="flex flex-col items-center space-y-1">
                    <CloudRain className="h-6 w-6" />
                    <span className="font-semibold">Natural Disaster</span>
                  </div>
                </Button>

                <Separator className="my-4" />

                <div className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-center space-x-2">
                    <MapPin className="h-4 w-4" />
                    <span>GPS location will be shared</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Users className="h-4 w-4" />
                    <span>Family contacts notified</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Clock className="h-4 w-4" />
                    <span>Response time: 3-8 minutes</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
