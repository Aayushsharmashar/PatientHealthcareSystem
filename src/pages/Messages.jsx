import { useState, useEffect, useContext, useRef } from "react";
import axios from "axios";
import MainLayout from "../layout/MainLayout";
import { AuthContext } from "../context/AuthContext";
import { Send, User, MessageCircle } from "lucide-react";

export default function Messages() {
  const [contacts, setContacts] = useState([]);
  const [selectedContact, setSelectedContact] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loadingContacts, setLoadingContacts] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const messagesEndRef = useRef(null);
  const { user } = useContext(AuthContext);

  // Fetch contacts on load
  useEffect(() => {
    fetchContacts();
  }, []);

  // Poll for messages every 5 seconds when a contact is selected
  useEffect(() => {
    let interval;
    if (selectedContact) {
      fetchMessages(selectedContact._id);
      interval = setInterval(() => {
        fetchMessages(selectedContact._id, false); // false = don't show loading spinner
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [selectedContact]);

  // Scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchContacts = async () => {
    try {
      const { data } = await axios.get("/messages/contacts");
      setContacts(data);
    } catch (error) {
      console.error("Error fetching contacts:", error);
    } finally {
      setLoadingContacts(false);
    }
  };

  const fetchMessages = async (userId, showLoading = true) => {
    if (showLoading) setLoadingMessages(true);
    try {
      const { data } = await axios.get(`/messages/${userId}`);
      setMessages(data);
    } catch (error) {
      console.error("Error fetching messages:", error);
    } finally {
      if (showLoading) setLoadingMessages(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedContact) return;

    try {
      const { data } = await axios.post("/messages", {
        receiverId: selectedContact._id,
        content: newMessage,
      });
      setMessages((prev) => [...prev, data]);
      setNewMessage("");
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  return (
    <MainLayout>
      <div className="p-6 h-[calc(100vh-80px)] flex flex-col max-w-7xl mx-auto">
        
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-navy-900 dark:text-white tracking-tight">Messages</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Chat securely with your {user?.role === "Patient" ? "doctors" : "patients"}.</p>
        </div>

        <div className="flex-1 bg-white dark:bg-navy-800 rounded-3xl shadow-sm border border-slate-100 dark:border-navy-700 flex overflow-hidden">
          
          {/* Sidebar / Contacts List */}
          <div className="w-1/3 border-r border-slate-100 dark:border-navy-700 flex flex-col bg-slate-50/50 dark:bg-navy-900/20">
            <div className="p-4 border-b border-slate-100 dark:border-navy-700">
              <h2 className="font-semibold text-navy-900 dark:text-white">Recent Conversations</h2>
            </div>
            
            <div className="flex-1 overflow-y-auto">
              {loadingContacts ? (
                <div className="p-8 text-center text-slate-500">Loading...</div>
              ) : contacts.length > 0 ? (
                contacts.map((contact) => (
                  <button
                    key={contact._id}
                    onClick={() => setSelectedContact(contact)}
                    className={`w-full p-4 flex items-center gap-4 text-left transition-colors border-b border-slate-100 dark:border-navy-700/50 ${
                      selectedContact?._id === contact._id 
                        ? "bg-brand-50 dark:bg-brand-500/20 border-l-4 border-l-brand-600 dark:border-l-brand-400" 
                        : "hover:bg-slate-50 dark:hover:bg-navy-800 border-l-4 border-l-transparent"
                    }`}
                  >
                    <div className="w-12 h-12 rounded-full bg-slate-200 dark:bg-navy-700 flex items-center justify-center text-slate-600 dark:text-slate-300 font-bold shrink-0">
                      {contact.name?.charAt(0) || <User size={20} />}
                    </div>
                    <div className="overflow-hidden">
                      <h3 className="font-semibold text-navy-900 dark:text-white truncate">
                        {user?.role === "Patient" ? `Dr. ${contact.name}` : contact.name}
                      </h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400 truncate">{contact.role}</p>
                    </div>
                  </button>
                ))
              ) : (
                <div className="p-8 text-center text-slate-500 text-sm">
                  No conversations yet. Book an appointment to start chatting!
                </div>
              )}
            </div>
          </div>

          {/* Chat Area */}
          <div className="flex-1 flex flex-col bg-white dark:bg-navy-800">
            {selectedContact ? (
              <>
                {/* Chat Header */}
                <div className="p-4 border-b border-slate-100 dark:border-navy-700 flex items-center gap-4 bg-white dark:bg-navy-800">
                  <div className="w-10 h-10 rounded-full bg-brand-100 dark:bg-brand-500/20 text-brand-600 dark:text-brand-400 flex items-center justify-center font-bold">
                    {selectedContact.name?.charAt(0)}
                  </div>
                  <div>
                    <h2 className="font-bold text-navy-900 dark:text-white">
                      {user?.role === "Patient" ? `Dr. ${selectedContact.name}` : selectedContact.name}
                    </h2>
                  </div>
                </div>

                {/* Messages Container */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/50 dark:bg-navy-900/10">
                  {loadingMessages ? (
                    <div className="text-center text-slate-400">Loading messages...</div>
                  ) : messages.length > 0 ? (
                    messages.map((msg) => {
                      const isMe = msg.sender === user?._id;
                      return (
                        <div key={msg._id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                          <div 
                            className={`max-w-[70%] px-4 py-2.5 rounded-2xl ${
                              isMe 
                                ? "bg-brand-600 text-white rounded-br-sm" 
                                : "bg-white dark:bg-navy-700 text-navy-900 dark:text-white shadow-sm border border-slate-100 dark:border-navy-600 rounded-bl-sm"
                            }`}
                          >
                            <p>{msg.content}</p>
                            <p className={`text-[10px] mt-1 text-right ${isMe ? "text-brand-200" : "text-slate-400"}`}>
                              {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 space-y-3">
                      <MessageCircle size={48} className="opacity-20" />
                      <p>No messages yet. Say hello!</p>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <form onSubmit={handleSendMessage} className="p-4 bg-white dark:bg-navy-800 border-t border-slate-100 dark:border-navy-700">
                  <div className="flex items-center gap-3">
                    <input
                      type="text"
                      placeholder="Type a message..."
                      className="flex-1 bg-slate-100 dark:bg-navy-900 border-transparent focus:border-brand-500 focus:bg-white dark:focus:bg-navy-800 focus:ring-0 text-navy-900 dark:text-white rounded-xl px-4 py-3 transition-colors"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                    />
                    <button
                      type="submit"
                      disabled={!newMessage.trim()}
                      className="bg-brand-600 text-white p-3 rounded-xl hover:bg-brand-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Send size={20} className="ml-1" />
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-400 dark:text-slate-500">
                <MessageCircle size={64} className="opacity-20 mb-4" />
                <p className="text-lg">Select a conversation to start chatting</p>
              </div>
            )}
          </div>
        </div>
        
      </div>
    </MainLayout>
  );
}
