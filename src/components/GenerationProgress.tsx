import { AlertTriangle, Check, CircleStop, LoaderCircle } from 'lucide-react'
import type { GenerationProgressUpdate } from '../types/conversation'

export function GenerationProgress({
  update,
}: {
  update: GenerationProgressUpdate
}) {
  const isError = update.status === 'failed'
  const isCancelled = update.status === 'cancelled'
  const isComplete = update.status === 'complete'

  return (
    <div
      className={
        isError
          ? 'generation-progress error'
          : isCancelled
            ? 'generation-progress cancelled'
            : 'generation-progress'
      }
      role="status"
      aria-live="polite"
    >
      <div className="generation-progress-icon" aria-hidden="true">
        {isError ? (
          <AlertTriangle size={14} />
        ) : isCancelled ? (
          <CircleStop size={14} />
        ) : isComplete ? (
          <Check size={14} />
        ) : (
          <LoaderCircle className="generation-spinner" size={14} />
        )}
      </div>
      <div className="generation-progress-copy">
        <span>{update.label}</span>
        <span>
          {update.mode === 'demo'
            ? 'Local demonstration mode'
            : update.mode === 'live'
              ? update.provider === 'openai'
                ? 'OpenAI · GPT-6.2 Sol'
                : update.provider === 'anthropic'
                  ? 'Anthropic · Claude'
                  : update.provider === 'workers-ai'
                    ? 'Cloudflare Workers AI'
                    : 'Cloudflare Worker · AI providers'
              : 'Local demonstration service'}
        </span>
      </div>
      <div
        className="generation-progress-bar"
        role="progressbar"
        aria-label={update.label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={update.progress}
      >
        <span style={{ width: `${update.progress}%` }} />
      </div>
    </div>
  )
}
