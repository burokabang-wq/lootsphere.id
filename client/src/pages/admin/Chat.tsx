import { useState, useEffect, useRef } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Loader2, Send, MessageCircle, User } from "lucide-react";
import { useLocation } from "wouter";
import SimpleAdminLayout from "@/components/SimpleAdminLayout";

export default function AdminChat() {
  const [location] = useLocation();
  const [selectedSession, setSelectedSession] = useState<string | null>(null);
  const [replyMessage, setReplyMessage] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-select session from URL parameter (from Discord link)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sessionParam = params.get('session');
    if (sessionParam) {
      setSelectedSession(sessionParam);
    }
  }, [location]);

  // Get unread sessions
  const unreadSessionsQuery = trpc.chat.getUnreadSessions.useQuery(undefined, {
    refetchInterval: 5000,
  });

  // Get messages for selected session
  const messagesQuery = trpc.chat.getMessages.useQuery(
    { sessionId: selectedSession || "" },
    { enabled: !!selectedSession, refetchInterval: 3000 }
  );

  // Send admin reply mutation
  const sendReply = trpc.chat.sendAdminReply.useMutation({
    onSuccess: () => {
      setReplyMessage("");
      messagesQuery.refetch();
    },
  });

  // Mark as read mutation
  const markAsRead = trpc.chat.markAsRead.useMutation({
    onSuccess: () => {
      unreadSessionsQuery.refetch();
    },
  });

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messagesQuery.data]);

  // Mark as read when session is selected
  useEffect(() => {
    if (selectedSession) {
      markAsRead.mutate({ sessionId: selectedSession });
    }
  }, [selectedSession]);

  const handleSendReply = () => {
    if (!replyMessage.trim() || !selectedSession) return;

    sendReply.mutate({
      sessionId: selectedSession,
      message: replyMessage.trim(),
    });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendReply();
    }
  };

  return (
    <SimpleAdminLayout>
      <div className="container mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-white mb-2">Live Chat Management</h1>
        <p className="text-gray-400">Monitor dan balas chat customer secara real-time</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sessions List */}
        <Card className="lg:col-span-1 bg-card border-gray-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageCircle className="w-5 h-5" />
              Chat Sessions
              {unreadSessionsQuery.data && unreadSessionsQuery.data.length > 0 && (
                <Badge variant="destructive" className="ml-auto">
                  {unreadSessionsQuery.data.length}
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[600px]">
              {unreadSessionsQuery.isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-green-500" />
                </div>
              ) : unreadSessionsQuery.data && unreadSessionsQuery.data.length > 0 ? (
                <div className="space-y-2">
                  {unreadSessionsQuery.data.map((session) => (
                    <button
                      key={session.sessionId}
                      onClick={() => setSelectedSession(session.sessionId)}
                      className={`w-full text-left p-4 rounded-lg border transition-all ${
                        selectedSession === session.sessionId
                          ? "bg-green-500/20 border-green-500"
                          : "bg-gray-800 border-gray-700 hover:bg-gray-700"
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-gray-400" />
                          <span className="font-medium text-white text-sm">
                            {session.sessionId}
                          </span>
                        </div>
                        <Badge variant="secondary" className="text-xs">
                          {session.unreadCount}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-400 line-clamp-2">
                        {session.lastMessage}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(session.lastMessageTime).toLocaleString("id-ID")}
                      </p>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-400">
                  <MessageCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>Tidak ada chat yang belum dibaca</p>
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Chat Messages */}
        <Card className="lg:col-span-2 bg-card border-gray-800">
          <CardHeader>
            <CardTitle>
              {selectedSession ? `Chat: ${selectedSession}` : "Pilih Chat Session"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!selectedSession ? (
              <div className="flex items-center justify-center h-[600px] text-gray-400">
                <div className="text-center">
                  <MessageCircle className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p>Pilih chat session untuk melihat percakapan</p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col h-[600px]">
                {/* Messages */}
                <ScrollArea className="flex-1 pr-4 mb-4" ref={scrollRef}>
                  {messagesQuery.isLoading ? (
                    <div className="flex items-center justify-center h-full">
                      <Loader2 className="w-6 h-6 animate-spin text-green-500" />
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {messagesQuery.data?.map((msg) => (
                        <div
                          key={msg.id}
                          className={`flex ${
                            msg.senderType === "admin" ? "justify-end" : "justify-start"
                          }`}
                        >
                          <div
                            className={`max-w-[80%] rounded-lg p-3 ${
                              msg.senderType === "admin"
                                ? "bg-blue-600 text-white"
                                : msg.senderType === "bot"
                                ? "bg-gray-800 text-white border border-gray-700"
                                : "bg-gradient-to-r from-green-500 to-emerald-600 text-white"
                            }`}
                          >
                            <p className="text-xs opacity-75 mb-1">
                              {msg.senderName || "Unknown"}
                            </p>
                            <p className="text-sm whitespace-pre-wrap">{msg.message}</p>
                            <p className="text-xs opacity-50 mt-1">
                              {new Date(msg.createdAt).toLocaleTimeString("id-ID", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </ScrollArea>

                {/* Reply Input */}
                <div className="flex gap-2 border-t border-gray-800 pt-4">
                  <Input
                    placeholder="Ketik balasan..."
                    value={replyMessage}
                    onChange={(e) => setReplyMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    disabled={sendReply.isPending}
                    className="bg-gray-800 border-gray-700 text-white"
                  />
                  <Button
                    onClick={handleSendReply}
                    disabled={sendReply.isPending || !replyMessage.trim()}
                    className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
                  >
                    {sendReply.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <Send className="w-4 h-4 mr-2" />
                        Kirim
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      </div>
    </SimpleAdminLayout>
  );
}
