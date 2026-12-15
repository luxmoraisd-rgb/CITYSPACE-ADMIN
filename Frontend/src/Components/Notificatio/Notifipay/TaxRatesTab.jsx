import { useState } from 'react'
import './TaxRatesTab.css'

const EMPTY_FORM = {
  name: '',
  region: '',
  rate: '',
  inclusive: false,
}

export default function TaxRatesTab({ taxSettings, onChange }) {
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState('')

  const openAddForm = () => {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setFormError('')
    setFormOpen(true)
  }

  const openEditForm = (item) => {
    setEditingId(item.id)
    setForm({
      name: item.name,
      region: item.region,
      rate: String(item.rate),
      inclusive: item.inclusive,
    })
    setFormError('')
    setFormOpen(true)
  }

  const closeForm = () => {
    setFormOpen(false)
    setEditingId(null)
    setForm(EMPTY_FORM)
    setFormError('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const parsedRate = Number(form.rate)
    if (!form.name.trim() || !form.region.trim()) {
      setFormError('Tax name and region are required.')
      return
    }
    if (Number.isNaN(parsedRate) || parsedRate < 0 || parsedRate > 100) {
      setFormError('Rate must be between 0 and 100.')
      return
    }

    const nextRates = editingId
      ? taxSettings.rates.map((r) =>
          r.id === editingId
            ? {
                ...r,
                name: form.name.trim(),
                region: form.region.trim(),
                rate: parsedRate,
                inclusive: form.inclusive,
              }
            : r,
        )
      : [
          ...taxSettings.rates,
          {
            id: `tax-${Date.now()}`,
            name: form.name.trim(),
            region: form.region.trim(),
            rate: parsedRate,
            inclusive: form.inclusive,
            enabled: true,
          },
        ]

    onChange({ ...taxSettings, rates: nextRates })
    closeForm()
  }

  const handleToggleRate = (id, enabled) => {
    onChange({
      ...taxSettings,
      rates: taxSettings.rates.map((r) =>
        r.id === id ? { ...r, enabled } : r,
      ),
    })
  }

  const handleDeleteRate = (id) => {
    onChange({
      ...taxSettings,
      rates: taxSettings.rates.filter((r) => r.id !== id),
    })
    if (editingId === id) closeForm()
  }

  return (
    <div className="tab-content">
      <section className="card">
        <div className="tax-settings-row">
          <div>
            <div className="tax-settings-title">Automatic tax calculation</div>
            <div className="tax-settings-desc">
              Automatically calculate and collect applicable taxes during Razorpay checkout.
            </div>
          </div>
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={taxSettings.autoCalculate}
              onChange={(e) =>
                onChange({ ...taxSettings, autoCalculate: e.target.checked })
              }
              aria-label="Automatic tax calculation"
            />
            <span className="toggle-slider" />
          </label>
        </div>

        <div className="tax-settings-row">
          <div>
            <div className="tax-settings-title">Include tax in product prices</div>
            <div className="tax-settings-desc">
              Show tax-inclusive prices by default across checkout totals.
            </div>
          </div>
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={taxSettings.pricesIncludeTax}
              onChange={(e) =>
                onChange({ ...taxSettings, pricesIncludeTax: e.target.checked })
              }
              aria-label="Include tax in product prices"
            />
            <span className="toggle-slider" />
          </label>
        </div>
      </section>

      <section className="card">
        <div className="tax-section-header">
          <div>
            <h2>Regional Tax Rates</h2>
            <p>Manage GST, VAT, and regional tax rules for your store.</p>
          </div>
          <button type="button" className="btn btn-primary" onClick={openAddForm}>
            + Add Tax Rate
          </button>
        </div>

        {formOpen && (
          <form className="tax-inline-form" onSubmit={handleSubmit}>
            <div className="tax-inline-form-grid">
              <div className="field-group">
                <label className="field-label" htmlFor="tax-name">
                  Tax Name
                </label>
                <input
                  id="tax-name"
                  type="text"
                  className="text-input"
                  placeholder="e.g. Standard GST"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="tax-region">
                  Region / Country
                </label>
                <input
                  id="tax-region"
                  type="text"
                  className="text-input"
                  placeholder="e.g. India (IN)"
                  value={form.region}
                  onChange={(e) => setForm({ ...form, region: e.target.value })}
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="tax-rate">
                  Rate (%)
                </label>
                <input
                  id="tax-rate"
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  className="text-input"
                  placeholder="18"
                  value={form.rate}
                  onChange={(e) => setForm({ ...form, rate: e.target.value })}
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="tax-type">
                  Calculation
                </label>
                <select
                  id="tax-type"
                  className="select-input"
                  value={form.inclusive ? 'inclusive' : 'exclusive'}
                  onChange={(e) =>
                    setForm({ ...form, inclusive: e.target.value === 'inclusive' })
                  }
                >
                  <option value="exclusive">Exclusive</option>
                  <option value="inclusive">Inclusive</option>
                </select>
              </div>
            </div>

            {formError && <p className="tax-form-error">{formError}</p>}

            <div className="tax-form-actions">
              <button type="button" className="btn btn-sm" onClick={closeForm}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary btn-sm">
                {editingId ? 'Update Rate' : 'Add Rate'}
              </button>
            </div>
          </form>
        )}

        <div className="tax-table-wrap">
          <table className="tax-table">
            <thead>
              <tr>
                <th>Tax Name</th>
                <th>Region</th>
                <th>Rate</th>
                <th>Type</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {taxSettings.rates.length === 0 ? (
                <tr>
                  <td colSpan="6" className="tax-empty-cell">
                    No tax rates configured. Click &ldquo;+ Add Tax Rate&rdquo; to create one.
                  </td>
                </tr>
              ) : (
                taxSettings.rates.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.name}</strong>
                    </td>
                    <td>{item.region}</td>
                    <td>{item.rate}%</td>
                    <td>
                      <span className="pill-badge">
                        {item.inclusive ? 'Inclusive' : 'Exclusive'}
                      </span>
                    </td>
                    <td>
                      <label className="toggle-switch">
                        <input
                          type="checkbox"
                          checked={item.enabled}
                          onChange={(e) =>
                            handleToggleRate(item.id, e.target.checked)
                          }
                          aria-label={`Enable ${item.name}`}
                        />
                        <span className="toggle-slider" />
                      </label>
                    </td>
                    <td>
                      <div className="inline-action-group">
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => openEditForm(item)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger-ghost"
                          onClick={() => handleDeleteRate(item.id)}
                        >
                          Remove
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
