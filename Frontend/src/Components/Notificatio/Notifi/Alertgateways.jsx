import "./Alertgateways.css";

const AlertGateways = ({ gateways, onToggle, onConfigure }) => {
  const getIcon = (type) => {
    if (type === "email") {
      return (
        <div className="gateway-icon email">
          <span>@</span>
        </div>
      );
    }
    if (type === "sms") {
      return (
        <div className="gateway-icon sms">
          <span>SMS</span>
        </div>
      );
    }
    return null;
  };

  return (
    <section className="section">
      <h2 className="section-title">Alert gateways</h2>

      <div className="gateways-grid">
        {gateways.map((gateway) => (
          <div key={gateway.id} className="gateway-card">
            <div className="gateway-header">
              {getIcon(gateway.icon)}
              <div className="gateway-info">
                <div className="gateway-type">{gateway.type}</div>
                <div className="gateway-provider">{gateway.provider}</div>
              </div>

              <label className="toggle">
                <input
                  type="checkbox"
                  checked={gateway.enabled}
                  onChange={() => onToggle(gateway.id)}
                />
                <span className="slider"></span>
              </label>
            </div>

            <div className="gateway-footer">
              <span className={`status-pill ${gateway.connected ? "connected" : ""}`}>
                {gateway.connected ? "Connected" : "Not connected"}
              </span>
              <button
                className="btn-configure"
                onClick={() => onConfigure(gateway)}
              >
                Configure
              </button>
            </div>

            <div className="sender-info">
              Sender {gateway.type === "Email" ? ":" : "ID:"}{" "}
              <strong>{gateway.sender}</strong>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default AlertGateways;