import { useEffect, useState } from "react";
import paymentApi from "../../../Api/notifipayment.js";
import PaymentGatewaysTab from "./PaymentGatewaysTab";

const createCredentials = () => ({
  test: {
    keyId: "",
    keySecretMasked: "",
    keySecretDraft: null,
    webhookSecretMasked: "",
    webhookSecretDraft: null,
  },
  live: {
    keyId: "",
    keySecretMasked: "",
    keySecretDraft: null,
    webhookSecretMasked: "",
    webhookSecretDraft: null,
  },
});

function mapGatewayConfig(response) {
  const config = response?.data ?? response ?? {};
  const mode = String(config.environment || "TEST").toLowerCase() === "live"
    ? "live"
    : "test";
  const credentials = createCredentials();
  credentials[mode] = {
    ...credentials[mode],
    keyId: config.razorpayKeyId || "",
    keySecretMasked: config.configId ? "••••••••" : "",
  };

  return {
    configId: config.configId ?? null,
    name: "Razorpay",
    shortCode: "R",
    description: "Secure payment gateway",
    enabled: Boolean(config.gatewayEnabled),
    connected: String(config.connectionStatus || "").toUpperCase() === "CONNECTED",
    mode,
    webhookUrl: config.webhookUrl || "",
    credentials,
  };
}

function areGatewaySettingsEqual(left, right) {
  return JSON.stringify(left) === JSON.stringify(right);
}

export default function PaymentSettings() {
  const [gateway, setGateway] = useState(null);
  const [savedGateway, setSavedGateway] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    let active = true;

    paymentApi
      .getGatewayConfig()
      .then((response) => {
        if (!active) return;
        const config = mapGatewayConfig(response);
        setGateway(config);
        setSavedGateway(config);
      })
      .catch((error) => {
        if (active) {
          setLoadError(error.message || "Unable to load payment settings.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const hasChanges =
    gateway !== null &&
    savedGateway !== null &&
    !areGatewaySettingsEqual(gateway, savedGateway);

  const handleSave = async () => {
    if (!gateway || !savedGateway || saving) return;

    const credentials = gateway.credentials[gateway.mode];
    const savedCredentials = savedGateway.credentials[savedGateway.mode];
    const keyId = credentials.keyId.trim();
    const keySecret = credentials.keySecretDraft?.trim() || "";
    const webhookSecret = credentials.webhookSecretDraft?.trim() || "";

    if (!keyId) {
      setSaveError("Razorpay Key ID is required.");
      return;
    }

    const keyChanged =
      gateway.mode !== savedGateway.mode ||
      keyId !== savedCredentials.keyId.trim();
    if (!gateway.configId && !keySecret) {
      setSaveError("Razorpay Key secret is required for a new configuration.");
      return;
    }
    if (gateway.configId && keyChanged && !keySecret) {
      setSaveError("Enter the Key secret when changing the Key ID or environment.");
      return;
    }
    if (gateway.enabled && !gateway.connected) {
      setSaveError("Test the gateway connection successfully before enabling it.");
      return;
    }

    const { enabled, ...gatewayWithoutStatus } = gateway;
    const { enabled: savedEnabled, ...savedWithoutStatus } = savedGateway;
    const statusOnlyChange =
      gateway.configId &&
      enabled !== savedEnabled &&
      areGatewaySettingsEqual(gatewayWithoutStatus, savedWithoutStatus);

    const payload = {
      razorpayKeyId: keyId,
      environment: gateway.mode.toUpperCase(),
      gatewayEnabled: gateway.enabled,
    };
    if (gateway.webhookUrl.trim()) payload.webhookUrl = gateway.webhookUrl.trim();
    if (keySecret) payload.razorpayKeySecret = keySecret;
    if (webhookSecret) payload.webhookSecret = webhookSecret;

    setSaving(true);
    setSaveError("");
    setSaveMessage("");

    try {
      const response = statusOnlyChange
        ? await paymentApi.updateGatewayStatus(gateway.enabled)
        : gateway.configId
          ? await paymentApi.updateGatewayConfig(payload)
          : await paymentApi.createGatewayConfig(payload);
      const config = mapGatewayConfig(response);
      setGateway(config);
      setSavedGateway(config);
      setSaveMessage("Payment settings saved.");
    } catch (error) {
      setSaveError(error.message || "Unable to save payment settings.");
    } finally {
      setSaving(false);
    }
  };

  const handleTestConnection = async () => {
    if (!gateway?.configId || hasChanges) {
      throw new Error("Save the payment settings before testing the connection.");
    }

    const response = await paymentApi.testGatewayConnection();
    const config = mapGatewayConfig(response);
    setGateway(config);
    setSavedGateway(config);
    return response;
  };

  const handleCancel = () => {
    if (!saving && savedGateway) {
      setGateway(savedGateway);
      setSaveError("");
      setSaveMessage("");
    }
  };

  return (
    <section className="notification-payment-settings">
      <header className="page-header">
        <h1>Payment Settings</h1>
        <p>Manage payment gateway configuration.</p>
      </header>

      {loading && <p role="status">Loading payment settings…</p>}
      {loadError && (
        <p className="payment-settings-error" role="alert">
          {loadError}
        </p>
      )}

      {!loading && !loadError && gateway && (
        <>
          <PaymentGatewaysTab
            razorpay={gateway}
            onChange={(nextGateway) => {
              setGateway(nextGateway);
              setSaveError("");
              setSaveMessage("");
            }}
            onTestConnection={handleTestConnection}
            canTestConnection={Boolean(gateway.configId) && !hasChanges && !saving}
          />

          <div className="payment-settings-actions">
            <button
              type="button"
              className="btn"
              onClick={handleCancel}
              disabled={!hasChanges || saving}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleSave}
              disabled={!hasChanges || saving}
            >
              {saving ? "Saving…" : "Save Changes"}
            </button>
            {saveMessage && (
              <span className="payment-settings-success" role="status">
                {saveMessage}
              </span>
            )}
            {saveError && (
              <span className="payment-settings-error" role="alert">
                {saveError}
              </span>
            )}
          </div>
        </>
      )}
    </section>
  );
}
