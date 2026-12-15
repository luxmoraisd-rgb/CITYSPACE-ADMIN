import { useState } from "react";
import "./Apikeys.css";

const ApiKeys = ({ apiKeys, onCreate, onCopy, onRevoke, onDelete }) => {
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [newChannel, setNewChannel] = useState("Email");
  const [newLastUsed, setNewLastUsed] = useState("Never");
  const [nameError, setNameError] = useState("");

  const sanitizeLetters = (value) => value.replace(/[^\p{L}\s]/gu, "");

  const handleCreate = () => {
    const name = newName.trim();
    if (!name) {
      setNameError("Enter an API key name.");
      return;
    }
    if (!/^\p{L}[\p{L}\s]*$/u.test(name)) {
      setNameError("The API key name can contain letters only.");
      return;
    }

    onCreate({
      name,
      channel: newChannel,
      lastUsed: newLastUsed.trim() || "Never",
    });
    setNewName("");
    setNewLastUsed("Never");
    setNameError("");
    setShowCreate(false);
  };

  return (
    <section className="section">
      <div className="section-header">
        <div>
          <h2 className="section-title">API keys</h2>
          <p className="section-desc">
            Keys are shown once when created. Revoke a key to stop it immediately.
          </p>
        </div>
        <button
          className="btn-primary"
          onClick={() => {
            setNameError("");
            setShowCreate(true);
          }}
        >
          + Create API Key
        </button>
      </div>

      {showCreate && (
        <div className="create-form">
          <input
            type="text"
            placeholder="Key name (e.g. Order alerts)"
            aria-label="API key name"
            aria-invalid={Boolean(nameError)}
            aria-describedby={nameError ? "api-key-name-error" : undefined}
            value={newName}
            onChange={(e) => {
              setNewName(sanitizeLetters(e.target.value));
              setNameError("");
            }}
          />
          <input
            type="text"
            placeholder="Last used"
            aria-label="Last used"
            value={newLastUsed}
            onChange={(e) =>
              setNewLastUsed(sanitizeLetters(e.target.value))
            }
          />
          <select value={newChannel} onChange={(e) => setNewChannel(e.target.value)}>
            <option value="Email">Email</option>
            <option value="SMS">SMS</option>
          </select>
          <button className="btn-primary" onClick={handleCreate}>
            Create
          </button>
          <button
            className="btn-secondary"
            onClick={() => {
              setShowCreate(false);
              setNewName("");
              setNewLastUsed("Never");
              setNameError("");
            }}
          >
            Cancel
          </button>
        </div>
      )}
      {nameError && (
        <p id="api-key-name-error" className="api-key-name-error" role="alert">
          {nameError}
        </p>
      )}

      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>NAME</th>
              <th>KEY</th>
              <th>CHANNEL</th>
              <th>CREATED</th>
              <th>LAST USED</th>
              <th>STATUS</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {apiKeys.map((key) => (
              <tr key={key.id}>
                <td className="name-cell">{key.name}</td>
                <td className="key-cell">{key.key}</td>
                <td>{key.channel}</td>
                <td>{key.created}</td>
                <td>{key.lastUsed}</td>
                <td>
                  <span className={`status-badge ${key.status.toLowerCase()}`}>
                    {key.status}
                  </span>
                </td>
                <td className="actions-cell">
                  {key.status === "Active" ? (
                    <>
                      <button
                        className="btn-link"
                        onClick={() => onCopy(key.fullKey)}
                      >
                        Copy
                      </button>
                      <button
                        className="btn-link danger"
                        onClick={() => onRevoke(key.id)}
                      >
                        Revoke
                      </button>
                    </>
                  ) : (
                    <button
                      className="btn-link danger"
                      onClick={() => onDelete(key.id)}
                    >
                      Delete
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default ApiKeys;