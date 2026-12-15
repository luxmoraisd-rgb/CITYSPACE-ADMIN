import { useState } from 'react'
import AlertGateways from './Alertgateways'
import ApiKeys from './Apikeys'
import MessageTemplates from './Messagetemplates'
import notificationData from '../data/notification.json'

function formatToday() {
  return new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export default function NotificationSettings() {
  const [gateways, setGateways] = useState(notificationData.gateways)
  const [apiKeys, setApiKeys] = useState(notificationData.apiKeys)
  const [templates, setTemplates] = useState(notificationData.templates)
  const [gatewayDraft, setGatewayDraft] = useState(null)
  const [gatewayError, setGatewayError] = useState('')
  const [previewTemplate, setPreviewTemplate] = useState(null)
  const [templateEditError, setTemplateEditError] = useState('')
  const [notice, setNotice] = useState('')

  const toggleGateway = (id) => {
    setGateways((items) =>
      items.map((item) =>
        item.id === id ? { ...item, enabled: !item.enabled } : item,
      ),
    )
  }

  const createApiKey = ({ name, channel, lastUsed }) => {
    const bytes = new Uint8Array(12)
    window.crypto.getRandomValues(bytes)
    const secret = `${channel.toLowerCase()}_${Array.from(bytes, (byte) =>
      byte.toString(16).padStart(2, '0'),
    ).join('')}`

    setApiKeys((items) => [
      ...items,
      {
        id: Date.now(),
        name: name.trim(),
        key: `${secret.slice(0, 8)}••••••${secret.slice(-4)}`,
        fullKey: secret,
        channel,
        created: formatToday(),
        lastUsed: lastUsed || 'Never',
        status: 'Active',
      },
    ])
    setNotice('API key created. Copy it now; it will be hidden after this.')
  }

  const copyApiKey = async (secret) => {
    try {
      await navigator.clipboard.writeText(secret)
      setNotice('API key copied.')
    } catch {
      setNotice('Could not copy the API key. Check clipboard permissions.')
    }
  }

  const revokeApiKey = (id) => {
    setApiKeys((items) =>
      items.map((item) =>
        item.id === id ? { ...item, status: 'Revoked' } : item,
      ),
    )
  }

  const createTemplate = (template) => {
    setTemplates((items) => [
      ...items,
      {
        ...template,
        id: Date.now(),
        lastEdited: formatToday(),
        status: 'Draft',
      },
    ])
  }

  const saveTemplate = () => {
    if (!previewTemplate) return

    const name = previewTemplate.name.trim()
    const trigger = previewTemplate.trigger.trim()
    if (!name || !trigger) {
      setTemplateEditError('Enter a template name and trigger.')
      return
    }
    if (
      !/^\p{L}[\p{L}\s]*$/u.test(name) ||
      !/^\p{L}[\p{L}\s]*$/u.test(trigger)
    ) {
      setTemplateEditError('Template name and trigger can contain letters only.')
      return
    }

    setTemplates((items) =>
      items.map((item) =>
        item.id === previewTemplate.id
          ? { ...previewTemplate, name, trigger, lastEdited: formatToday() }
          : item,
      ),
    )
    setTemplateEditError('')
    setPreviewTemplate(null)
  }

  const saveGateway = (event) => {
    event.preventDefault()
    const savedGateway = gatewayDraft
    if (!savedGateway) return

    if (savedGateway.type === 'Email') {
      const senderInput = event.currentTarget.elements.namedItem('gateway-sender')
      const localPart = savedGateway.sender.split('@')[0]
      if (
        !senderInput.validity.valid ||
        /\s/.test(savedGateway.sender) ||
        !/[a-z]/i.test(localPart)
      ) {
        setGatewayError('Enter a valid email with at least one letter before @ and no spaces.')
        return
      }
    }

    setGatewayError('')
    setGateways((items) =>
      items.map((item) =>
        item.id === savedGateway.id
          ? {
              ...item,
              provider: savedGateway.provider.trim(),
              sender: savedGateway.sender.trim(),
            }
          : item,
      ),
    )
    setGatewayDraft(null)
  }

  return (
    <div className="notification-settings">
      <header className="page-header">
        <h1>Notification Settings</h1>
        <p>Manage alert channels, API keys, and message templates.</p>
      </header>

      {notice && (
        <div className="info-banner" role="status">
          <span>{notice}</span>
          <button
            type="button"
            className="btn-link"
            onClick={() => setNotice('')}
            aria-label="Dismiss notification"
          >
            Dismiss
          </button>
        </div>
      )}

      {gatewayDraft && (
        <form className="create-form gateway-config-form" onSubmit={saveGateway}>
          <strong>Configure {gatewayDraft.type}</strong>
          <input
            aria-label="Provider"
            value={gatewayDraft.provider}
            onChange={(event) =>
              setGatewayDraft({ ...gatewayDraft, provider: event.target.value })
            }
          />
          <input
            name="gateway-sender"
            aria-label={gatewayDraft.type === 'Email' ? 'Sender email address' : 'Sender'}
            type={gatewayDraft.type === 'Email' ? 'email' : 'text'}
            required={gatewayDraft.type === 'Email'}
            maxLength={gatewayDraft.type === 'Email' ? 254 : undefined}
            autoComplete={gatewayDraft.type === 'Email' ? 'email' : undefined}
            value={gatewayDraft.sender}
            onChange={(event) => {
              setGatewayError('')
              setGatewayDraft({ ...gatewayDraft, sender: event.target.value })
            }}
          />
          <button className="btn-primary" type="submit">
            Save
          </button>
          <button
            className="btn-secondary"
            type="button"
            onClick={() => {
              setGatewayDraft(null)
              setGatewayError('')
            }}
          >
            Cancel
          </button>
        </form>
      )}
      {gatewayError && (
        <p className="gateway-config-error" role="alert">
          {gatewayError}
        </p>
      )}

      <AlertGateways
        gateways={gateways}
        onToggle={toggleGateway}
        onConfigure={(gateway) => {
          setGatewayDraft(gateway)
          setGatewayError('')
        }}
      />
      <ApiKeys
        apiKeys={apiKeys}
        onCreate={createApiKey}
        onCopy={copyApiKey}
        onRevoke={revokeApiKey}
        onDelete={(id) =>
          setApiKeys((items) => items.filter((item) => item.id !== id))
        }
      />
      <MessageTemplates
        templates={templates}
        onCreate={createTemplate}
        onEdit={(template) => {
          setPreviewTemplate({ ...template })
          setTemplateEditError('')
        }}
      />

      {previewTemplate && (
        <section className="create-form template-preview" aria-live="polite">
          <input
            type="text"
            aria-label="Template name"
            value={previewTemplate.name}
            onChange={(event) => {
              setTemplateEditError('')
              setPreviewTemplate({
                ...previewTemplate,
                name: event.target.value.replace(/[^\p{L}\s]/gu, ''),
              })
            }}
          />
          <select
            aria-label="Template channel"
            value={previewTemplate.channel}
            onChange={(event) => {
              setPreviewTemplate({
                ...previewTemplate,
                channel: event.target.value,
              })
            }}
          >
            <option value="Email">Email</option>
            <option value="SMS">SMS</option>
          </select>
          <input
            type="text"
            aria-label="Template trigger"
            value={previewTemplate.trigger}
            onChange={(event) => {
              setTemplateEditError('')
              setPreviewTemplate({
                ...previewTemplate,
                trigger: event.target.value.replace(/[^\p{L}\s]/gu, ''),
              })
            }}
          />
          {templateEditError && (
            <p className="template-edit-error" role="alert">
              {templateEditError}
            </p>
          )}
          <button type="button" className="btn-primary" onClick={saveTemplate}>
            Save
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setPreviewTemplate(null)
              setTemplateEditError('')
            }}
          >
            Cancel
          </button>
        </section>
      )}
    </div>
  )
}
