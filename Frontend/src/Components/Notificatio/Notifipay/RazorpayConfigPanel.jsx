import { useState } from 'react'
import './RazorpayConfigPanel.css'

function SecretInputField({ label, id, maskedValue, draftValue, onDraftChange }) {
  const editing = draftValue !== null

  return (
    <div className="field-group">
      <label className="field-label" htmlFor={id}>
        {label}
      </label>

      <div className={`inline-input-box ${editing ? 'editing' : ''}`}>
        {editing ? (
          <input
            id={id}
            type="password"
            placeholder={`Enter new ${label.toLowerCase()}`}
            value={draftValue}
            onChange={(e) => onDraftChange(e.target.value)}
            autoComplete="off"
          />
        ) : (
          <span className="masked-value">{maskedValue}</span>
        )}

        <div className="inline-action-group">
          {editing ? (
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => onDraftChange(null)}
            >
              Cancel
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => onDraftChange('')}
            >
              Replace
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default function RazorpayConfigPanel({ config, onChange }) {
  const [copied, setCopied] = useState(false)
  const [connectionState, setConnectionState] = useState({
    status: 'success',
    message: 'Connection successful',
  })

  const currentModeConfig = config.credentials[config.mode]

  const updateCredential = (field, value) => {
    onChange({
      ...config,
      credentials: {
        ...config.credentials,
        [config.mode]: {
          ...currentModeConfig,
          [field]: value,
        },
      },
    })
  }

  const handleModeChange = (nextMode) => {
    if (nextMode === config.mode) return
    onChange({ ...config, mode: nextMode })
    setConnectionState({ status: 'idle', message: 'Credentials changed — test connection' })
  }

  const handleCopyWebhook = async () => {
    try {
      await navigator.clipboard.writeText(config.webhookUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  const handleTestConnection = () => {
    const hasKeyId = currentModeConfig.keyId.trim().length > 0
    const hasSecret =
      currentModeConfig.keySecretDraft !== null
        ? currentModeConfig.keySecretDraft.trim().length > 0
        : Boolean(currentModeConfig.keySecretMasked)

    if (!hasKeyId || !hasSecret) {
      setConnectionState({
        status: 'error',
        message: 'Key ID and Key secret are required',
      })
      onChange({ ...config, connected: false })
      return
    }

    setConnectionState({
      status: 'success',
      message: 'Connection successful',
    })
    onChange({ ...config, connected: true })
  }

  return (
    <section className="card" aria-label="Configure Razorpay">
      <div className="config-panel-header">
        <h2>Configure Razorpay</h2>

        <div className="mode-switch" role="group" aria-label="Environment mode">
          <button
            type="button"
            className={`mode-btn ${config.mode === 'test' ? 'active' : ''}`}
            onClick={() => handleModeChange('test')}
          >
            Test
          </button>
          <button
            type="button"
            className={`mode-btn ${config.mode === 'live' ? 'active' : ''}`}
            onClick={() => handleModeChange('live')}
          >
            Live
          </button>
        </div>
      </div>

      <div className="form-grid">
        <div className="field-group">
          <label className="field-label" htmlFor="razorpay-key-id">
            Key ID
          </label>
          <input
            id="razorpay-key-id"
            type="text"
            className="text-input"
            value={currentModeConfig.keyId}
            onChange={(e) => updateCredential('keyId', e.target.value)}
            placeholder={config.mode === 'live' ? 'rzp_live_...' : 'rzp_test_...'}
          />
        </div>

        <SecretInputField
          id="razorpay-key-secret"
          label="Key secret"
          maskedValue={currentModeConfig.keySecretMasked}
          draftValue={currentModeConfig.keySecretDraft}
          onDraftChange={(val) => updateCredential('keySecretDraft', val)}
        />

        <SecretInputField
          id="razorpay-webhook-secret"
          label="Webhook secret"
          maskedValue={currentModeConfig.webhookSecretMasked}
          draftValue={currentModeConfig.webhookSecretDraft}
          onDraftChange={(val) => updateCredential('webhookSecretDraft', val)}
        />

        <div className="field-group">
          <label className="field-label" htmlFor="razorpay-webhook-url">
            Webhook URL
          </label>
          <div className="inline-input-box">
            <input
              id="razorpay-webhook-url"
              type="text"
              readOnly
              value={config.webhookUrl}
            />
            <button
              type="button"
              className="btn btn-sm"
              onClick={handleCopyWebhook}
            >
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>
      </div>

      <div className="test-connection-row">
        <button type="button" className="btn" onClick={handleTestConnection}>
          Test connection
        </button>

        {connectionState.message && (
          <span className={`connection-status ${connectionState.status}`}>
            {connectionState.status === 'success' && (
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="m9 12 2 2 4-4" />
              </svg>
            )}
            {connectionState.message}
          </span>
        )}
      </div>
    </section>
  )
}
