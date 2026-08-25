import { useState, useRef, useEffect } from 'react';

export default function AIAssistant({ extractionStatus, onExtract, onFileUpload }) {
  const [chatInput, setChatInput] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [messages, setMessages] = useState([
    { 
      role: 'ai', 
      text: 'Upload a complaint document or paste text above. I will automatically extract the details and populate the form for you.' 
    }
  ]);
  const [showPasteArea, setShowPasteArea] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const fileInputRef = useRef(null);
  const chatEndRef = useRef(null);

  // Auto-scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, extractionStatus]);

  // Handle successful extractions by adding an AI message
  useEffect(() => {
    if (extractionStatus === 'success') {
      setMessages(prev => [...prev, { role: 'ai', text: 'I have successfully updated the form fields based on your request. Please review the changes on the left.' }]);
      setShowPasteArea(false); // Hide paste area after success
    } else if (extractionStatus === 'error') {
      setMessages(prev => [...prev, { role: 'ai', text: 'I encountered an error trying to process that request. Please try again.' }]);
    }
  }, [extractionStatus]);

  const handleSendChat = () => {
    if (!chatInput.trim()) return;
    
    // Add user message to chat
    setMessages(prev => [...prev, { role: 'user', text: chatInput }]);
    
    // Trigger the extraction/update
    onExtract(chatInput);
    setChatInput('');
  };

  const handlePasteSubmit = () => {
    if (!pasteText.trim()) return;
    setMessages(prev => [...prev, { role: 'user', text: "Pasted raw complaint text." }]);
    onExtract(pasteText);
    setPasteText('');
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setMessages(prev => [...prev, { role: 'user', text: `Uploaded document: ${file.name}` }]);
      onFileUpload(file);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      setMessages(prev => [...prev, { role: 'user', text: `Uploaded document: ${file.name}` }]);
      onFileUpload(file);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold flex items-center gap-2 text-gray-800">
          <span className="text-blue-600 text-2xl">✨</span> AI Complaint Intake Assistant
        </h2>
        <span className="bg-blue-50 text-blue-600 text-xs font-bold px-2.5 py-1 rounded-md uppercase tracking-wide border border-blue-100">BETA</span>
      </div>

      <div className="flex-grow flex flex-col space-y-4 overflow-y-auto pr-2 pb-4">
        {/* Upload Area */}
        <input type="file" ref={fileInputRef} onChange={handleFileChange} accept=".pdf,.txt,.docx" className="hidden" />
        <div 
          onClick={() => fileInputRef.current.click()}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center transition-colors cursor-pointer ${
            isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:bg-gray-50'
          }`}
        >
          <svg className="w-8 h-8 text-gray-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path></svg>
          <div className="text-gray-600 text-sm">
            <span className="font-medium text-gray-900">Drag & drop complaint document here</span>
            <p className="mt-1 text-center">or <span className="text-blue-600 cursor-pointer">click to browse</span></p>
          </div>
        </div>

        <div className="flex items-center justify-center gap-4">
          <hr className="flex-grow border-gray-200" />
          <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">OR</span>
          <hr className="flex-grow border-gray-200" />
        </div>

        {/* Paste Button & Area */}
        {!showPasteArea ? (
          <button 
            onClick={() => setShowPasteArea(true)}
            className="w-full py-2.5 px-4 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 flex items-center justify-center gap-2 transition-colors"
          >
            <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
            Paste Complaint Text / Email
          </button>
        ) : (
          <div className="flex flex-col gap-2">
            <textarea 
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              className="w-full p-3 border border-blue-300 rounded-md text-sm focus:ring-blue-500 focus:border-blue-500"
              placeholder="Paste raw text here..."
              rows="4"
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setShowPasteArea(false)} className="px-3 py-1.5 text-xs text-gray-500 hover:bg-gray-100 rounded">Cancel</button>
              <button onClick={handlePasteSubmit} className="px-3 py-1.5 text-xs bg-blue-600 text-white rounded hover:bg-blue-700">Extract Text</button>
            </div>
          </div>
        )}

        <div className="bg-green-50 border border-green-200 rounded-md p-3 flex items-start gap-2">
          <svg className="w-5 h-5 text-green-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          <div className="text-xs text-green-800">
            <p><strong>Supported formats:</strong> PDF, DOCX, TXT, EML</p>
            <p><strong>Max file size:</strong> 10MB</p>
          </div>
        </div>

        {/* Extraction Progress (Shows only when loading) */}
        {extractionStatus === 'loading' && (
          <div className="mt-4">
            <h3 className="text-xs font-bold text-gray-500 tracking-wider mb-2">EXTRACTION PROGRESS</h3>
            <div className="w-full bg-gray-200 rounded-full h-2.5 mb-2 overflow-hidden">
              <div className="bg-blue-600 h-2.5 rounded-full w-3/4 animate-pulse"></div>
            </div>
            <p className="text-xs text-gray-600 font-medium">Analyzing document content and extracting key details...</p>
            <p className="text-xs text-gray-500">Please wait, this may take a few moments.</p>
          </div>
        )}

        {/* Chat Interface */}
        <div className="mt-4">
          <h3 className="text-xs font-bold text-gray-500 tracking-wider mb-3">AI ASSISTANT</h3>
          <div className="flex flex-col gap-4">
            {messages.map((msg, index) => (
              <div key={index} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${msg.role === 'user' ? 'bg-blue-600' : 'bg-blue-100'}`}>
                  {msg.role === 'user' ? (
                    <span className="text-white text-sm font-bold">U</span>
                  ) : (
                    <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20"><path d="M2 10a8 8 0 018-8v8h8a8 8 0 11-16 0z"></path><path d="M12 2.252A8.014 8.014 0 0117.748 8H12V2.252z"></path></svg>
                  )}
                </div>
                <div className={`p-3 rounded-lg text-sm max-w-[85%] ${
                  msg.role === 'user' 
                    ? 'bg-blue-600 text-white rounded-tr-none' 
                    : 'bg-blue-50 text-gray-800 border border-blue-100 rounded-tl-none'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>
        </div>
      </div>

      {/* Chat Input Box */}
      <div className="pt-4 border-t border-gray-100 mt-auto">
        <div className="relative">
          <input 
            type="text" 
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
            placeholder="Ask me anything about this complaint..."
            className="w-full pl-4 pr-12 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
          />
          <button 
            onClick={handleSendChat}
            disabled={extractionStatus === 'loading' || !chatInput.trim()}
            className={`absolute right-2 top-1/2 transform -translate-y-1/2 p-1.5 rounded-md transition-colors ${
              !chatInput.trim() || extractionStatus === 'loading' ? 'text-gray-400 bg-gray-100' : 'text-white bg-blue-600 hover:bg-blue-700'
            }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path></svg>
          </button>
        </div>
        <p className="text-center text-[10px] text-gray-400 mt-2">AI responses may contain errors. Please verify information.</p>
      </div>
    </div>
  );
}