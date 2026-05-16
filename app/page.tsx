'use client';

import { useState } from 'react';

export default function Home() {
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<string[]>([]);
  const [apiKey, setApiKey] = useState('');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const generatePosts = async () => {
    if (!topic.trim()) {
      alert("Please enter a topic or idea");
      return;
    }
    if (!apiKey.trim()) {
      alert("Please enter your Grok / OpenAI API Key");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('https://api.x.ai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "grok-3",
          messages: [{
            role: "system",
            content: "You are an expert LinkedIn and Twitter ghostwriter. Create highly engaging, value-packed posts."
          }, {
            role: "user",
            content: `Create 3 different high-engagement versions for LinkedIn and Twitter about this topic:\n\n${topic}\n\nMake them natural, use emojis wisely, and add 4-6 relevant hashtags at the end of each post.`
          }],
          temperature: 0.85,
          max_tokens: 1500,
        }),
      });

      if (!response.ok) throw new Error("API Error - Check your API key");

      const data = await response.json();
      const content = data.choices[0].message.content;

      const posts = content
        .split(/\n\n\d+\.\s*|\n\n(?=\d\.|\*\*)/)
        .filter(p => p.trim().length > 20);

      setResults(posts);
    } catch (err: any) {
      alert("Error: " + err.message + "\n\nMake sure your API key is correct.");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-6xl font-bold mb-4">PostSpark 🔥</h1>
          <p className="text-xl text-gray-400">Turn one idea into 3 scroll-stopping posts</p>
        </div>

        <div className="bg-gray-900 rounded-3xl p-8 shadow-2xl border border-gray-800">
          {/* API Key */}
          <div className="mb-6">
            <label className="block text-sm text-gray-400 mb-2">Grok or OpenAI API Key</label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-2xl px-5 py-4 focus:outline-none focus:border-blue-600"
              placeholder="xai-... or sk-..."
            />
            <p className="text-xs text-gray-500 mt-2">🔒 Your key is never saved</p>
          </div>

          {/* Topic Input */}
          <textarea
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Example: How I made my first $5000 as a freelance developer in 30 days"
            className="w-full h-40 bg-gray-800 border border-gray-700 rounded-3xl p-6 text-lg focus:outline-none focus:border-blue-600 resize-y"
          />

          <button
            onClick={generatePosts}
            disabled={loading}
            className="mt-6 w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 py-5 rounded-2xl text-xl font-semibold transition-all"
          >
            {loading ? "Generating Amazing Posts..." : "🚀 Generate 3 Posts"}
          </button>
        </div>

        {/* Results */}
        {results.length > 0 && (
          <div className="mt-16">
            <h2 className="text-3xl font-bold mb-8 text-center">Your Posts ✨</h2>
            <div className="space-y-8">
              {results.map((post, index) => (
                <div key={index} className="bg-gray-900 border border-gray-800 rounded-3xl p-8 relative group">
                  <button
                    onClick={() => copyToClipboard(post, index)}
                    className="absolute top-4 right-4 bg-gray-800 hover:bg-gray-700 px-4 py-2 rounded-xl text-sm transition"
                  >
                    {copiedIndex === index ? "✅ Copied!" : "📋 Copy"}
                  </button>
                  <div className="whitespace-pre-wrap leading-relaxed text-lg">
                    {post}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}