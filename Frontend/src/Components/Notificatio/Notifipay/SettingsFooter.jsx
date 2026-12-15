import './SettingsFooter.css'

export default function SettingsFooter({
  lastUpdated,
  updatedBy,
  hasChanges,
  savedNotice,
  onCancel,
  onSave,
}) {
  return (
    <footer className="settings-footer">
      <p className="audit-text">
        Last updated {lastUpdated} by {updatedBy}. Changes are recorded in the audit log.
        {savedNotice && <span className="save-toast">{savedNotice}</span>}
      </p>

      <div className="footer-actions">
        <button
          type="button"
          className="btn"
          onClick={onCancel}
          disabled={!hasChanges}
        >
          Cancel
        </button>
        <button
          type="button"
          className="btn btn-save"
          onClick={onSave}
          disabled={!hasChanges}
        >
          Save Changes
        </button>
      </div>
    </footer>
  )
}
