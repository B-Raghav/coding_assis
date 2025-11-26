import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Send, Play, BookOpen, Code, Terminal } from 'lucide-react';

function App() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hello! I am your Coding Assistant. I have read the "Introduction to NumPy" notebook. Ask me anything about it!' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await axios.post('http://localhost:8000/chat', { question: input });
      const aiMessage = {
        role: 'assistant',
        content: response.data.answer,
        sources: response.data.source_documents
      };
      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error("Error fetching response:", error);
      setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I encountered an error connecting to the backend." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center py-8">
      <div className="w-full max-w-4xl bg-white shadow-xl rounded-lg overflow-hidden flex flex-col h-[90vh]">

        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-orange-500 p-2 rounded-lg">
              <BookOpen className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">NumPy Assistant</h1>
              <p className="text-xs text-gray-500 font-mono">kernel: python3 | status: idle</p>
            </div>
          </div>
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <span className="flex items-center"><Terminal className="w-4 h-4 mr-1" /> Local Mistral</span>
          </div>
        </header>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-gray-50">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-2xl rounded-tr-sm px-5 py-3' : 'w-full'}`}>

                {msg.role === 'user' ? (
                  <p>{msg.content}</p>
                ) : (
                  <div className="notebook-cell">
                    <div className="cell-header">
                      <span className="flex items-center text-blue-600 font-bold">Out[{idx + 1}]:</span>
                      <span className="text-gray-400">Markdown</span>
                    </div>
                    <div className="cell-content markdown-body text-gray-800">
                      <ReactMarkdown
                        components={{
                          code({ node, inline, className, children, ...props }) {
                            const match = /language-(\w+)/.exec(className || '')
                            const codeString = String(children).replace(/\n$/, '');

                            const CopyButton = ({ text }) => {
                              const [copied, setCopied] = useState(false);
                              const handleCopy = () => {
                                navigator.clipboard.writeText(text);
                                setCopied(true);
                                setTimeout(() => setCopied(false), 2000);
                              };
                              return (
                                <button
                                  onClick={handleCopy}
                                  className="absolute top-2 right-2 p-1 rounded bg-gray-700 text-gray-300 hover:bg-gray-600 hover:text-white text-xs transition-colors"
                                  title="Copy to clipboard"
                                >
                                  {copied ? "Copied!" : "Copy"}
                                </button>
                              );
                            };

                            return !inline && match ? (
                              <div className="relative group">
                                <CopyButton text={codeString} />
                                <SyntaxHighlighter
                                  style={vscDarkPlus}
                                  language={match[1]}
                                  PreTag="div"
                                  {...props}
                                >
                                  {codeString}
                                </SyntaxHighlighter>
                              </div>
                            ) : (
                              <code className={className} {...props}>
                                {children}
                              </code>
                            )
                          }
                        }}
                      >
                        {msg.content}
                      </ReactMarkdown>
                    </div>
                    {msg.sources && (
                      <div className="bg-gray-100 px-4 py-2 border-t border-gray-200 text-xs text-gray-500">
                        <strong>Sources:</strong> {msg.sources.length} notebook cells referenced
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start w-full">
              <div className="notebook-cell w-full animate-pulse">
                <div className="cell-header">
                  <span className="flex items-center text-blue-600">Running...</span>
                </div>
                <div className="cell-content h-24 bg-gray-50"></div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="bg-white border-t border-gray-200 p-4">
          <form onSubmit={handleSubmit} className="flex items-center space-x-2 bg-gray-50 border border-gray-300 rounded-lg px-4 py-2 focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent">
            <Code className="text-gray-400 w-5 h-5" />
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your code question here..."
              className="flex-1 bg-transparent outline-none text-gray-700 placeholder-gray-400"
            />
            <button
              type="submit"
              disabled={loading}
              className={`p-2 rounded-full ${loading ? 'bg-gray-300 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 text-white shadow-md'}`}
            >
              {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Play className="w-5 h-5 fill-current" />}
            </button>
          </form>
          <div className="text-center mt-2 text-xs text-gray-400">
            Press Enter to run
          </div>
        </div>

      </div>
    </div>
  );
}

export default App;
