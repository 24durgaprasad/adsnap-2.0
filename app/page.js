// app/page.js
"use client";

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Wand2, Loader2, Zap, Edit2, Check, Copy, X } from 'lucide-react';

export default function Home() {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editedScript, setEditedScript] = useState('');
  const [isCopied, setIsCopied] = useState(false);
  const textareaRef = useRef(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [editedScript]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) {
      setError('Please enter a prompt');
      return;
    }

    setIsGenerating(true);
    setError('');
    
    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ idea: prompt }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to generate reel script');
      }

      const data = await response.json();
      setResult(data.refinedPrompt);
      setEditedScript(data.refinedPrompt);
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(editedScript);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleEditSave = () => {
    setResult(editedScript);
    setIsEditing(false);
  };

  const handleEditCancel = () => {
    setEditedScript(result);
    setIsEditing(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <header className="text-center mb-12">
          <motion.div 
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-3 mb-4"
          >
            <div className="p-2 bg-gradient-to-r from-purple-500 to-blue-500 rounded-xl">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-blue-600">
              ReelCraft Pro
            </h1>
          </motion.div>
          <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto text-lg">
            Transform your ideas into viral reels with AI-powered script generation
            <span className="text-purple-500 dark:text-purple-400 font-medium"> in seconds</span>.
          </p>
        </header>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Input Section */}
          <motion.div 
            initial={{ x: -50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="xl:col-span-1"
          >
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700/50 p-6 h-full">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-purple-100 dark:bg-purple-900/50 rounded-lg">
                  <Wand2 className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                </div>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Your Reel Idea
                </h2>
              </div>
              
              <form onSubmit={handleSubmit} className="h-full flex flex-col">
                <div className="flex-1 flex flex-col">
                  <div className="relative flex-1">
                    <textarea
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      placeholder="Describe your reel idea...\nExample: 'A day in my life as a digital nomad in Bali'"
                      className="w-full min-h-[200px] p-4 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-700/30 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none transition-all duration-200"
                      disabled={isGenerating}
                      maxLength={500}
                    />
                    <div className="flex justify-between items-center mt-3">
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {prompt.length}/500
                      </span>
                      <button
                        type="submit"
                        disabled={isGenerating || !prompt.trim()}
                        className={`px-6 py-2.5 rounded-xl font-medium text-white ${
                          isGenerating || !prompt.trim()
                            ? 'bg-gray-300 dark:bg-gray-600 cursor-not-allowed'
                            : 'bg-gradient-to-r from-purple-500 to-blue-500 hover:opacity-90 transition-opacity hover:shadow-lg transform hover:-translate-y-0.5'
                        } flex items-center gap-2 transition-all duration-200`}
                      >
                        {isGenerating ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Crafting...
                          </>
                        ) : (
                          <>
                            <Zap className="w-4 h-4" />
                            Generate Script
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                  
                  {error && (
                    <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm rounded-lg border border-red-100 dark:border-red-900/30">
                      {error}
                    </div>
                  )}

                  {/* Tips Section */}
                  <div className="mt-6 pt-4 border-t border-gray-100 dark:border-gray-700/50">
                    <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3 flex items-center gap-2">
                      <span className="text-purple-500">💡</span> Pro Tips
                    </h3>
                    <ul className="space-y-2.5 text-sm text-gray-600 dark:text-gray-300">
                      <li className="flex items-start gap-3">
                        <span className="text-purple-500">✨</span>
                        <span>Be specific about the mood and style you want</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="text-purple-500">🎯</span>
                        <span>Mention key actions or scenes to include</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="text-purple-500">⏱️</span>
                        <span>Keep it under 500 characters for best results</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </form>
            </div>
          </motion.div>

          {/* Results Section */}
          <motion.div 
            initial={{ x: 50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="xl:col-span-2"
          >
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700/50 p-6 h-full flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Reel Script
                </h2>
                {result && !isEditing && (
                  <div className="flex gap-3">
                    <button
                      onClick={() => setIsEditing(true)}
                      className="text-sm px-3 py-1.5 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-lg text-gray-700 dark:text-gray-300 transition-colors flex items-center gap-1.5"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      onClick={copyToClipboard}
                      className="text-sm px-3 py-1.5 bg-purple-50 hover:bg-purple-100 dark:bg-purple-900/30 dark:hover:bg-purple-900/50 text-purple-600 dark:text-purple-400 rounded-lg transition-colors flex items-center gap-1.5"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                )}
                {isEditing && (
                  <div className="flex gap-3">
                    <button
                      onClick={handleEditCancel}
                      className="text-sm px-3 py-1.5 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-lg text-gray-700 dark:text-gray-300 transition-colors flex items-center gap-1.5"
                    >
                      <X className="w-3.5 h-3.5" />
                      Cancel
                    </button>
                    <button
                      onClick={handleEditSave}
                      className="text-sm px-3 py-1.5 bg-green-50 hover:bg-green-100 dark:bg-green-900/20 dark:hover:bg-green-900/30 text-green-600 dark:text-green-400 rounded-lg transition-colors flex items-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Save Changes
                    </button>
                  </div>
                )}
              </div>
              
              <AnimatePresence mode="wait">
                {isGenerating ? (
                  <motion.div 
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex-1 flex flex-col items-center justify-center py-12"
                  >
                    <div className="relative">
                      <div className="w-16 h-16 rounded-full bg-gradient-to-r from-purple-500 to-blue-500 flex items-center justify-center animate-pulse">
                        <Sparkles className="w-8 h-8 text-white" />
                      </div>
                      <div className="absolute -inset-2 rounded-full border-2 border-purple-200 dark:border-purple-900/50 animate-ping"></div>
                    </div>
                    <h3 className="mt-6 text-lg font-medium text-gray-900 dark:text-white">Crafting Your Script</h3>
                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 max-w-xs text-center">
                      Our AI is generating a viral-worthy reel script just for you...
                    </p>
                  </motion.div>
                ) : result ? (
                  <motion.div
                    key="result"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex-1 flex flex-col"
                  >
                    {isEditing ? (
                      <textarea
                        ref={textareaRef}
                        value={editedScript}
                        onChange={(e) => setEditedScript(e.target.value)}
                        className="flex-1 w-full p-4 bg-gray-50 dark:bg-gray-700/30 rounded-xl border border-gray-200 dark:border-gray-600 text-gray-800 dark:text-gray-200 focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none transition-all duration-200 min-h-[300px]"
                        autoFocus
                      />
                    ) : (
                      <div className="flex-1 bg-gray-50 dark:bg-gray-700/30 rounded-xl p-5 overflow-auto">
                        <pre className="whitespace-pre-wrap font-sans text-gray-800 dark:text-gray-200 leading-relaxed">
                          {result}
                        </pre>
                      </div>
                    )}
                    
                    {/* Next Steps */}
                    <div className="mt-6 pt-5 border-t border-gray-100 dark:border-gray-700/50">
                      <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3 flex items-center gap-2">
                        <span className="text-blue-500">🚀</span> Next Steps
                      </h3>
                      <ol className="space-y-2.5">
                        <li className="flex items-start gap-3 text-sm text-gray-700 dark:text-gray-300">
                          <span className="flex-shrink-0 inline-flex items-center justify-center w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 text-xs font-medium">1</span>
                          <span>Copy the script above</span>
                        </li>
                        <li className="flex items-start gap-3 text-sm text-gray-700 dark:text-gray-300">
                          <span className="flex-shrink-0 inline-flex items-center justify-center w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 text-xs font-medium">2</span>
                          <span>Paste it into your favorite video editor</span>
                        </li>
                        <li className="flex items-start gap-3 text-sm text-gray-700 dark:text-gray-300">
                          <span className="flex-shrink-0 inline-flex items-center justify-center w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 text-xs font-medium">3</span>
                          <span>Add your photos, videos, and music</span>
                        </li>
                      </ol>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div 
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex-1 flex flex-col items-center justify-center p-8 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50/50 dark:bg-gray-700/20"
                  >
                    <div className="p-4 bg-gradient-to-br from-purple-50 to-blue-50 dark:from-gray-800 dark:to-gray-700 rounded-2xl mb-4">
                      <Wand2 className="w-10 h-10 text-purple-500 dark:text-purple-400" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white text-center">
                      Your AI-generated reel script will appear here
                    </h3>
                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 text-center max-w-md">
                      Enter your idea and click "Generate Script" to create a viral-worthy reel script
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>

        {/* Footer */}
        <footer className="mt-16 text-center">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Made with <span className="text-red-500">❤️</span> for content creators
          </p>
          <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
            &copy; {new Date().getFullYear()} ReelCraft Pro. All rights reserved.
          </p>
        </footer>
      </div>
    </div>
  );
}