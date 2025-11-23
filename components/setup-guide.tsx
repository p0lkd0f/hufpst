"use client"

import { AlertCircle, ExternalLink } from "lucide-react"

export function SetupGuide() {
  return (
    <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6 mb-8">
      <div className="flex gap-4">
        <AlertCircle className="text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" size={20} />
        <div>
          <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">Setup Real News API</h3>
          <p className="text-blue-800 dark:text-blue-200 text-sm mb-3">
            The blog is currently using demo data. To enable real articles from newsapi.org:
          </p>
          <ol className="text-blue-800 dark:text-blue-200 text-sm space-y-2 mb-4">
            <li>
              1. Go to{" "}
              <a
                href="https://newsapi.org/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold hover:underline inline-flex items-center gap-1"
              >
                newsapi.org <ExternalLink size={14} />
              </a>
            </li>
            <li>2. Sign up and copy your API key</li>
            <li>3. Click Settings {">"} Vars in the sidebar</li>
            <li>
              4. Add key:{" "}
              <code className="bg-white dark:bg-black px-2 py-1 rounded font-mono text-xs">NEWS_API_KEY</code>
            </li>
          </ol>
          <button
            onClick={() => (window.location.href = "https://newsapi.org/")}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
          >
            Get Free API Key <ExternalLink size={14} />
          </button>
        </div>
      </div>
    </div>
  )
}
