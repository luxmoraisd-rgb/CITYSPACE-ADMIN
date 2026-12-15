import { useState } from 'react'
import './CurrenciesTab.css'

function formatSamplePrice(amountInBase, rate, code) {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: code,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amountInBase * rate)
  } catch {
    return `${code} ${(amountInBase * rate).toFixed(2)}`
  }
}

export default function CurrenciesTab({
  availableCurrencies,
  currencySettings,
  onChange,
}) {
  const [newCode, setNewCode] = useState('')

  const unaddedCurrencies = availableCurrencies.filter(
    (c) => !currencySettings.currencies.some((item) => item.code === c.code),
  )

  const handlePrimaryChange = (nextPrimary) => {
    const selected = currencySettings.currencies.find(
      (c) => c.code === nextPrimary,
    )
    const divisor = selected && selected.rate > 0 ? selected.rate : 1

    const rebased = currencySettings.currencies.map((c) => ({
      ...c,
      rate:
        c.code === nextPrimary
          ? 1
          : Number((c.rate / divisor).toFixed(4)),
      enabled: c.code === nextPrimary ? true : c.enabled,
    }))

    onChange({
      ...currencySettings,
      primaryCurrency: nextPrimary,
      currencies: rebased,
    })
  }

  const handleToggleCurrency = (code, enabled) => {
    if (code === currencySettings.primaryCurrency) return
    onChange({
      ...currencySettings,
      currencies: currencySettings.currencies.map((c) =>
        c.code === code ? { ...c, enabled } : c,
      ),
    })
  }

  const handleRateChange = (code, rawValue) => {
    const parsed = Number(rawValue)
    if (Number.isNaN(parsed) || parsed < 0) return

    onChange({
      ...currencySettings,
      currencies: currencySettings.currencies.map((c) =>
        c.code === code ? { ...c, rate: parsed } : c,
      ),
    })
  }

  const handleAddCurrency = () => {
    const target = availableCurrencies.find((c) => c.code === newCode)
    if (!target) return

    const baseInfo = availableCurrencies.find(
      (c) => c.code === currencySettings.primaryCurrency,
    )
    const relativeRate = baseInfo
      ? Number((target.defaultRate / baseInfo.defaultRate).toFixed(4))
      : target.defaultRate

    onChange({
      ...currencySettings,
      currencies: [
        ...currencySettings.currencies,
        {
          code: target.code,
          name: target.name,
          symbol: target.symbol,
          rate: relativeRate,
          enabled: true,
        },
      ],
    })
    setNewCode('')
  }

  const handleRemoveCurrency = (code) => {
    if (code === currencySettings.primaryCurrency) return
    onChange({
      ...currencySettings,
      currencies: currencySettings.currencies.filter((c) => c.code !== code),
    })
  }

  const primaryObj = currencySettings.currencies.find(
    (c) => c.code === currencySettings.primaryCurrency,
  )

  return (
    <div className="tab-content">
      <section className="card">
        <div className="currency-settings-row">
          <div>
            <div className="currency-settings-title">
              Primary settlement currency
            </div>
            <div className="currency-settings-desc">
              Base currency used for store pricing and Razorpay payouts. Preview:{' '}
              <strong>
                {formatSamplePrice(
                  1000,
                  1,
                  currencySettings.primaryCurrency,
                )}
              </strong>
            </div>
          </div>

          <select
            aria-label="Primary settlement currency"
            className="select-input currency-primary-select"
            value={currencySettings.primaryCurrency}
            onChange={(e) => handlePrimaryChange(e.target.value)}
          >
            {currencySettings.currencies.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code} ({c.symbol}) - {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="currency-settings-row">
          <div>
            <div className="currency-settings-title">
              Auto-convert checkout prices
            </div>
            <div className="currency-settings-desc">
              Convert product prices automatically using the exchange rates below.
            </div>
          </div>
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={currencySettings.autoConvert}
              onChange={(e) =>
                onChange({ ...currencySettings, autoConvert: e.target.checked })
              }
              aria-label="Auto-convert checkout prices"
            />
            <span className="toggle-slider" />
          </label>
        </div>
      </section>

      <section className="card">
        <div className="currency-section-header">
          <div>
            <h2>Accepted Currencies</h2>
            <p>
              Exchange rates relative to 1{' '}
              {primaryObj?.code ?? currencySettings.primaryCurrency}.
            </p>
          </div>

          {unaddedCurrencies.length > 0 && (
            <div className="inline-action-group">
              <select
                aria-label="Select currency to add"
                className="select-input currency-add-select"
                value={newCode}
                onChange={(e) => setNewCode(e.target.value)}
              >
                <option value="">Select currency...</option>
                {unaddedCurrencies.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} - {c.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="btn btn-primary"
                disabled={!newCode}
                onClick={handleAddCurrency}
              >
                + Add
              </button>
            </div>
          )}
        </div>

        <div className="currency-table-wrap">
          <table className="currency-table">
            <thead>
              <tr>
                <th>Currency</th>
                <th>Exchange Rate</th>
                <th>1,000 Base Preview</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {currencySettings.currencies.map((item) => {
                const isPrimary = item.code === currencySettings.primaryCurrency
                return (
                  <tr key={item.code}>
                    <td>
                      <strong>{item.code}</strong>{' '}
                      <span className="currency-muted">
                        ({item.symbol}) &middot; {item.name}
                      </span>
                      {isPrimary && (
                        <span className="pill-badge currency-primary-badge">
                          Primary
                        </span>
                      )}
                    </td>
                    <td>
                      {isPrimary ? (
                        <span>1.0000</span>
                      ) : (
                        <input
                          type="number"
                          min="0"
                          step="0.0001"
                          aria-label={`${item.code} exchange rate`}
                          className="currency-rate-input"
                          value={item.rate}
                          onChange={(e) =>
                            handleRateChange(item.code, e.target.value)
                          }
                        />
                      )}
                    </td>
                    <td>{formatSamplePrice(1000, item.rate, item.code)}</td>
                    <td>
                      <label className="toggle-switch">
                        <input
                          type="checkbox"
                          checked={item.enabled}
                          disabled={isPrimary}
                          onChange={(e) =>
                            handleToggleCurrency(item.code, e.target.checked)
                          }
                          aria-label={`Enable ${item.code}`}
                        />
                        <span className="toggle-slider" />
                      </label>
                    </td>
                    <td>
                      {isPrimary ? (
                        <span className="currency-default-label">Default</span>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-danger-ghost"
                          onClick={() => handleRemoveCurrency(item.code)}
                        >
                          Remove
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
