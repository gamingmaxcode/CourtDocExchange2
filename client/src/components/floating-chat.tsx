import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { MessageCircle, X, User, Send } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ChatMessage } from "@shared/schema";

export function FloatingChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [ws, setWs] = useState<WebSocket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Get the other user based on current user's role
  const otherUserId = user?.role === "pa_tutuyan" ? "pemda-boltim-demo" : "pa-tutuyan-demo";

  const { data: messages = [] } = useQuery<ChatMessage[]>({
    queryKey: ["/api/chat", otherUserId],
    enabled: !!user && isOpen,
  });

  const unreadCount = messages.filter(msg => 
    msg.recipientId === user?.id && !msg.isRead
  ).length;

  // Disable WebSocket temporarily to avoid conflicts with Vite HMR
  useEffect(() => {
    // Chat functionality will be enabled in production
    console.log("Chat WebSocket disabled in development mode");
  }, [user, isOpen, queryClient]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const sendMessage = async () => {
    if (!message.trim() || !user || !otherUserId) {
      console.log("Cannot send message:", { message: message.trim(), user: !!user, otherUserId });
      return;
    }

    try {
      console.log("Sending message to:", otherUserId, "Message:", message.trim());
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          recipientId: otherUserId,
          message: message.trim(),
        }),
        credentials: "include",
      });

      console.log("Response status:", response.status);
      if (response.ok) {
        const result = await response.json();
        console.log("Message sent successfully:", result);
        setMessage("");
        queryClient.invalidateQueries({ queryKey: ["/api/chat", otherUserId] });
      } else {
        const errorText = await response.text();
        console.error("Failed to send message:", errorText);
      }
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  if (!user) return null;

  const otherUserRole = user.role === "pa_tutuyan" ? "Pemda Boltim" : "PA Tutuyan";

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Chat Toggle Button */}
      <Button
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 rounded-full shadow-lg relative"
        data-testid="button-chat-toggle"
      >
        <MessageCircle className="w-6 h-6" />
        {unreadCount > 0 && (
          <span className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </Button>

      {/* Chat Window */}
      {isOpen && (
        <Card className="absolute bottom-16 right-0 w-80 h-96 shadow-2xl">
          <CardHeader className="bg-primary text-primary-foreground p-3 rounded-t-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-primary-foreground/20 rounded-full flex items-center justify-center">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-medium text-sm">Chat dengan {otherUserRole}</p>
                  <p className="text-xs opacity-75">Online</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsOpen(false)}
                className="text-primary-foreground/75 hover:text-primary-foreground"
                data-testid="button-chat-close"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>

          <CardContent className="p-0 h-64 overflow-y-auto bg-gray-50">
            <div className="p-3 space-y-3">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.senderId === user.id ? "justify-end" : "space-x-2"}`}
                >
                  {msg.senderId !== user.id && (
                    <div className="w-6 h-6 bg-secondary/20 rounded-full flex items-center justify-center flex-shrink-0">
                      <User className="w-3 h-3 text-secondary" />
                    </div>
                  )}
                  <div
                    className={`rounded-lg p-2 max-w-xs ${
                      msg.senderId === user.id
                        ? "bg-primary text-primary-foreground"
                        : "bg-white shadow-sm"
                    }`}
                  >
                    <p className="text-sm">{msg.message}</p>
                    <p className={`text-xs mt-1 ${
                      msg.senderId === user.id ? "opacity-75" : "text-muted-foreground"
                    }`}>
                      {new Date(msg.createdAt).toLocaleTimeString("id-ID", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          </CardContent>

          {/* Chat Input */}
          <div className="p-3 border-t border-border bg-background rounded-b-lg">
            <div className="flex space-x-2">
              <Input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ketik pesan..."
                className="text-sm"
                data-testid="input-chat-message"
              />
              <Button onClick={sendMessage} size="sm" data-testid="button-send-message">
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
