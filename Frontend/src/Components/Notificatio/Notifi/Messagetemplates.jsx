import { useState } from "react";
import "./Messagetemplates.css";

const MessageTemplates = ({ templates, onCreate, onEdit }) => {
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({
    name: "",
    channel: "Email",
    trigger: "",
  });
  const [formError, setFormError] = useState("");

  const sanitizeLetters = (value) => value.replace(/[^\p{L}\s]/gu, "");

  const handleCreate = () => {
    const name = form.name.trim();
    const trigger = form.trigger.trim();

    if (!name || !trigger) {
      setFormError("Enter a template name and trigger.");
      return;
    }
    if (
      !/^\p{L}[\p{L}\s]*$/u.test(name) ||
      !/^\p{L}[\p{L}\s]*$/u.test(trigger)
    ) {
      setFormError("Template name and trigger can contain letters only.");
      return;
    }

    onCreate({ ...form, name, trigger });
    setForm({ name: "", channel: "Email", trigger: "" });
    setFormError("");
    setShowCreate(false);
  };

  return (
    <section className="section">
      <div className="section-header">
        <div>
          <h2 className="section-title">Message templates</h2>
          <p className="section-desc">
            Use variables like {"{{order_id}}"} and {"{{customer_name}}"} in any template.
          </p>
        </div>
        <button className="btn-primary" onClick={() => setShowCreate(true)}>
          + New Template
        </button>
      </div>

      {showCreate && (
        <div className="create-form">
          <input
            type="text"
            placeholder="Template name"
            value={form.name}
            onChange={(e) => {
              setForm({ ...form, name: sanitizeLetters(e.target.value) });
              setFormError("");
            }}
          />
          <select
            value={form.channel}
            onChange={(e) => setForm({ ...form, channel: e.target.value })}
          >
            <option value="Email">Email</option>
            <option value="SMS">SMS</option>
          </select>
          <input
            type="text"
            placeholder="Trigger (e.g. Order placed)"
            value={form.trigger}
            onChange={(e) => {
              setForm({ ...form, trigger: sanitizeLetters(e.target.value) });
              setFormError("");
            }}
          />
          <button className="btn-primary" onClick={handleCreate}>
            Create
          </button>
          <button
            className="btn-secondary"
            onClick={() => {
              setShowCreate(false);
              setForm({ name: "", channel: "Email", trigger: "" });
              setFormError("");
            }}
          >
            Cancel
          </button>
        </div>
      )}
      {formError && (
        <p className="template-form-error" role="alert">
          {formError}
        </p>
      )}

      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>TEMPLATE</th>
              <th>CHANNEL</th>
              <th>TRIGGER</th>
              <th>LAST EDITED</th>
              <th>STATUS</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {templates.map((t) => (
              <tr key={t.id}>
                <td className="name-cell">{t.name}</td>
                <td>{t.channel}</td>
                <td>{t.trigger}</td>
                <td>{t.lastEdited}</td>
                <td>
                  <span className={`status-badge ${t.status.toLowerCase()}`}>
                    {t.status}
                  </span>
                </td>
                <td>
                  <button className="btn-link" onClick={() => onEdit(t)}>
                    Edit preview
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default MessageTemplates;