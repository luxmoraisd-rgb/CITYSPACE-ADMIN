import './RazorpayCard.css'
import ToggleSwitch from './ToggleSwitch'

export default function RazorpayCard({
  gateway,
  isConfiguring,
  onToggle,
  onConfigure,
}) {
  return (
    <div className="card gateway-card">
      <div className="gateway-card-top">
        <div className="gateway-identity">
          <div className="gateway-logo" aria-hidden="true">
            {gateway.shortCode}
          </div>
          <div>
            <h3 className="gateway-title">{gateway.name}</h3>
            <p className="gateway-subtitle">{gateway.description}</p>
          </div>
        </div>

        <ToggleSwitch
          checked={gateway.enabled}
          onChange={onToggle}
          label={`Enable ${gateway.name}`}
        />
      </div>

      <div className="badge-row">
        <span className={`pill-badge ${gateway.connected ? '' : 'disconnected'}`}>
          {gateway.connected ? 'Connected' : 'Not connected'}
        </span>
        <span className={`pill-badge ${gateway.mode === 'test' ? 'test-mode' : ''}`}>
          {gateway.mode === 'live' ? 'Live' : 'Test'}
        </span>
      </div>

      <div>
        <button
          type="button"
          className={`btn gateway-configure-btn ${isConfiguring ? 'btn-primary' : ''}`}
          onClick={onConfigure}
        >
          {isConfiguring ? 'Configure' : 'Set up'}
        </button>
      </div>
    </div>
  )
}
