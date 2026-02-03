import { useState, useEffect, useRef } from "react";
import { MessageCircle, X, Send, Loader2, LogOut, ArrowLeft } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { PreChatModal } from "@/components/PreChatModal";

interface Message {
  id: number;
  senderType: "user" | "admin" | "bot";
  senderName: string | null;
  message: string;
  createdAt: Date;
}

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [showPreChat, setShowPreChat] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [customerName, setCustomerName] = useState("");
  const [customerPurpose, setCustomerPurpose] = useState("");
  const [message, setMessage] = useState("");
  const [isStarted, setIsStarted] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Get session ID and customer info from localStorage
  useEffect(() => {
    const savedSessionId = localStorage.getItem("chat_session_id");
    const savedCustomerName = localStorage.getItem("chat_customer_name");
    const savedCustomerPurpose = localStorage.getItem("chat_customer_purpose");
    
    if (savedSessionId) {
      setSessionId(savedSessionId);
      setIsStarted(true);
      if (savedCustomerName) setCustomerName(savedCustomerName);
      if (savedCustomerPurpose) setCustomerPurpose(savedCustomerPurpose);
    }
  }, []);

  // Create session mutation
  const createSession = trpc.chat.createSession.useMutation({
    onSuccess: (data) => {
      setSessionId(data.sessionId);
      localStorage.setItem("chat_session_id", data.sessionId);
      setIsStarted(true);
    },
  });

  const handleStartLiveChat = (name: string, purpose: string) => {
    setCustomerName(name);
    setCustomerPurpose(purpose);
    // Save to localStorage
    localStorage.setItem("chat_customer_name", name);
    localStorage.setItem("chat_customer_purpose", purpose);
    setIsOpen(true); // Open chat window immediately
    
    // Only create new session if one doesn't exist
    if (!sessionId) {
      createSession.mutate({ customerName: `${name} (${purpose})` });
    }
  };

  // Send message mutation
  const sendMessage = trpc.chat.sendMessage.useMutation({
    onSuccess: () => {
      setMessage("");
      messagesQuery.refetch();
    },
  });

  // Get messages query
  const messagesQuery = trpc.chat.getMessages.useQuery(
    { sessionId: sessionId || "" },
    { enabled: !!sessionId, refetchInterval: 3000 }
  );

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messagesQuery.data]);

  const handleStartChat = () => {
    if (!customerName.trim()) {
      alert("Silakan masukkan nama Anda");
      return;
    }
    createSession.mutate({ customerName });
  };

  const handleSendMessage = () => {
    if (!message.trim() || !sessionId || !isStarted) return;
    
    sendMessage.mutate({
      sessionId,
      message: message.trim(),
      senderName: customerName,
    });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (isStarted) {
        handleSendMessage();
      } else {
        handleStartChat();
      }
    }
  };

  const handleEndChat = () => {
    if (confirm("Apakah Anda yakin ingin mengakhiri chat ini? Riwayat percakapan akan dihapus.")) {
      // Clear localStorage
      localStorage.removeItem("chat_session_id");
      localStorage.removeItem("chat_customer_name");
      localStorage.removeItem("chat_customer_purpose");
      
      // Reset states
      setSessionId(null);
      setCustomerName("");
      setCustomerPurpose("");
      setMessage("");
      setIsStarted(false);
      setIsOpen(false);
    }
  };

  const handleBackToPreChat = () => {
    // Close chat window and reopen pre-chat modal
    // DON'T reset session data so user can continue same session
    setIsOpen(false);
    setShowPreChat(true);
  };

  return (
    <>
      {/* Pre-Chat Modal */}
      <PreChatModal
        isOpen={showPreChat}
        onClose={() => setShowPreChat(false)}
        onStartLiveChat={handleStartLiveChat}
        existingSessionId={sessionId}
        existingCustomerName={customerName}
        existingCustomerPurpose={customerPurpose}
      />

      {/* Floating Button */}
      {!isOpen && (
        <button
          onClick={() => {
            // If session exists, open chat directly. Otherwise show pre-chat modal
            if (sessionId && isStarted) {
              setIsOpen(true);
            } else {
              setShowPreChat(true);
            }
          }}
          className="fixed bottom-4 right-4 md:bottom-6 md:right-6 z-50 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-full p-3 md:p-4 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110"
          aria-label="Open chat"
        >
          <MessageCircle className="w-5 h-5 md:w-6 md:h-6" />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <Card className="fixed bottom-0 right-0 md:bottom-6 md:right-6 z-50 w-full md:w-[380px] h-[85vh] md:h-[600px] max-h-[85vh] md:max-h-[calc(100vh-3rem)] flex flex-col shadow-2xl border-green-500/20 rounded-none md:rounded-lg">
          {/* Header */}
          <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white p-4 rounded-t-lg flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageCircle className="w-5 h-5" />
              <div>
                <h3 className="font-bold">Lootsphere ID</h3>
                <p className="text-xs opacity-90">Customer Support</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {/* Always show back button to allow choosing WhatsApp */}
              <button
                onClick={handleBackToPreChat}
                className="hover:bg-white/20 rounded-full p-1 transition-colors"
                title="Kembali"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              {isStarted && (
                <button
                  onClick={handleEndChat}
                  className="hover:bg-white/20 rounded-full p-1 transition-colors"
                  title="Akhiri Chat"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              )}
              <button
                onClick={() => setIsOpen(false)}
                className="hover:bg-white/20 rounded-full p-1 transition-colors"
                title="Tutup"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Chat Content */}
          {!isStarted ? (
            // Start Chat Form
            <div className="flex-1 p-6 flex flex-col justify-center gap-4">
              <div className="text-center mb-4">
                <h4 className="text-lg font-bold text-white mb-2">
                  Mulai Chat dengan Kami
                </h4>
                <p className="text-sm text-gray-400">
                  Tanyakan apa saja tentang produk dan layanan kami
                </p>
              </div>
              <Input
                placeholder="Nama Anda"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                onKeyPress={handleKeyPress}
                className="bg-gray-800 border-gray-700 text-white"
              />
              <Button
                onClick={handleStartChat}
                disabled={createSession.isPending}
                className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
              >
                {createSession.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Memulai...
                  </>
                ) : (
                  "Mulai Chat"
                )}
              </Button>
            </div>
          ) : (
            <>
              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4" ref={scrollRef}>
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
                          msg.senderType === "user" ? "justify-end" : "justify-start"
                        }`}
                      >
                        <div
                          className={`max-w-[80%] rounded-lg p-3 ${
                            msg.senderType === "user"
                              ? "bg-gradient-to-r from-green-500 to-emerald-600 text-white"
                              : msg.senderType === "bot"
                              ? "bg-gray-800 text-white border border-gray-700"
                              : "bg-blue-600 text-white"
                          }`}
                        >
                          <p className="text-xs opacity-75 mb-1">
                            {msg.senderName || "Unknown"}
                          </p>
                          <p className="text-sm whitespace-pre-wrap break-words" style={{wordBreak: 'break-word', overflowWrap: 'break-word'}}>{msg.message}</p>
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
              </div>

              {/* Input */}
              <div className="p-4 border-t border-gray-800">
                <div className="flex gap-2">
                  <Input
                    placeholder="Ketik pesan..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    disabled={sendMessage.isPending}
                    className="bg-gray-800 border-gray-700 text-white"
                  />
              <Button
                onClick={handleSendMessage}
                disabled={sendMessage.isPending || !sessionId || !isStarted || createSession.isPending}
                size="icon"
                className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
              >
                    {sendMessage.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>
            </>
          )}
        </Card>
      )}
    </>
  );
}
