import { useState } from 'react'
import './PaymentGatewaysTab.css'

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

export default function PaymentGatewaysTab({
  razorpay,
  onChange,
  onTestConnection,
  canTestConnection,
}) {
  const [isConfiguring, setIsConfiguring] = useState(true)
  const [copied, setCopied] = useState(false)
  const [isTesting, setIsTesting] = useState(false)
  const [connectionState, setConnectionState] = useState(() =>
    razorpay.connected
      ? { status: 'success', message: 'Connection successful' }
      : { status: 'idle', message: 'Connection not tested' },
  )

  const currentModeConfig = razorpay.credentials[razorpay.mode]

  const updateCredential = (field, value) => {
    const connectionChanged =
      (field === 'keyId' && value !== currentModeConfig.keyId) ||
      (field === 'keySecretDraft' &&
        typeof value === 'string' &&
        value.trim().length > 0)
    onChange({
      ...razorpay,
      ...(connectionChanged ? { connected: false } : {}),
      credentials: {
        ...razorpay.credentials,
        [razorpay.mode]: {
          ...currentModeConfig,
          [field]: value,
        },
      },
    })
    if (connectionChanged) {
      setConnectionState({
        status: 'idle',
        message: 'Credentials changed — test connection',
      })
    }
  }

  const handleModeChange = (nextMode) => {
    if (nextMode === razorpay.mode) return
    onChange({ ...razorpay, mode: nextMode, connected: false })
    setConnectionState({
      status: 'idle',
      message: 'Credentials changed — test connection',
    })
  }

  const handleCopyWebhook = async () => {
    try {
      await navigator.clipboard.writeText(razorpay.webhookUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  const handleTestConnection = async () => {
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
      onChange({ ...razorpay, connected: false })
      return
    }

    setIsTesting(true)
    setConnectionState({ status: 'idle', message: 'Testing connection…' })
    try {
      const response = await onTestConnection()
      const connected =
        String(response?.connectionStatus || '').toUpperCase() === 'CONNECTED'
      setConnectionState(
        connected
          ? { status: 'success', message: 'Connection successful' }
          : { status: 'error', message: 'Connection test failed' },
      )
      if (!connected) onChange({ ...razorpay, connected: false })
    } catch (error) {
      setConnectionState({
        status: 'error',
        message: error.message || 'Unable to test the connection',
      })
    } finally {
      setIsTesting(false)
    }
  }

  return (
    <div className="tab-content">
      <div className="gateway-grid">
        <div className="card gateway-card">
          <div className="gateway-card-top">
            <div className="gateway-identity">
              <div className="gateway-logo" aria-hidden="true">
                {razorpay.shortCode}
              </div>
              <div>
                <h3 className="gateway-title">{razorpay.name}</h3>
                <p className="gateway-subtitle">{razorpay.description}</p>
              </div>
            </div>

            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={razorpay.enabled}
                onChange={(e) =>
                  onChange({ ...razorpay, enabled: e.target.checked })
                }
                aria-label={`Enable ${razorpay.name}`}
              />
              <span className="toggle-slider" />
            </label>
          </div>

          <div className="badge-row">
            <span
              className={`pill-badge ${razorpay.connected ? '' : 'disconnected'}`}
            >
              {razorpay.connected ? 'Connected' : 'Not connected'}
            </span>
            <span
              className={`pill-badge ${razorpay.mode === 'test' ? 'test-mode' : ''}`}
            >
              {razorpay.mode === 'live' ? 'Live' : 'Test'}
            </span>
          </div>

          <div>
            <button
              type="button"
              className={`btn gateway-configure-btn ${isConfiguring ? 'btn-primary' : ''}`}
              onClick={() => setIsConfiguring((prev) => !prev)}
            >
              {isConfiguring ? 'Configure' : 'Set up'}
            </button>
          </div>
        </div>
      </div>

      {isConfiguring && (
        <section className="card" aria-label="Configure Razorpay">
          <div className="config-panel-header">
            <h2>Configure {razorpay.name}</h2>

            <div className="mode-switch" role="group" aria-label="Environment mode">
              <button
                type="button"
                className={`mode-btn ${razorpay.mode === 'test' ? 'active' : ''}`}
                onClick={() => handleModeChange('test')}
              >
                Test
              </button>
              <button
                type="button"
                className={`mode-btn ${razorpay.mode === 'live' ? 'active' : ''}`}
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
                placeholder={
                  razorpay.mode === 'live' ? 'rzp_live_...' : 'rzp_test_...'
                }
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
              onDraftChange={(val) =>
                updateCredential('webhookSecretDraft', val)
              }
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
                  value={razorpay.webhookUrl}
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
            <button
              type="button"
              className="btn"
              onClick={handleTestConnection}
              disabled={isTesting || !canTestConnection}
            >
              {isTesting ? 'Testing…' : 'Test connection'}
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
      )}
    </div>
  )
}
