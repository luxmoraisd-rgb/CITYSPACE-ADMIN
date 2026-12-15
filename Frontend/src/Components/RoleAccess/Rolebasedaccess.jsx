import { useCallback, useEffect, useMemo, useState } from "react";
import AddIcon from "@mui/icons-material/Add";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import PersonIcon from "@mui/icons-material/Person";
import CloseIcon from "@mui/icons-material/Close";
import {
  createAdmin as createAdminApi,
  createRole as createRoleApi,
  deleteAdminAccount,
  deleteRole as deleteRoleApi,
  getAllAdmins,
  getAllPermissions,
  getAllRoles,
  updateAdminAccount,
  updateAdminStatus,
  updateRole as updateRoleApi,
} from "../../Api/roleAccessApi";
import "./Rolebasedaccess.css";

const Plus = ({ size = 18, ...props }) => <AddIcon sx={{ fontSize: size }} {...props} />;
const ShieldCheck = ({ size = 18, ...props }) => <VerifiedUserIcon sx={{ fontSize: size }} {...props} />;
const UserRound = ({ size = 18, ...props }) => <PersonIcon sx={{ fontSize: size }} {...props} />;
const X = ({ size = 18, ...props }) => <CloseIcon sx={{ fontSize: size }} {...props} />;

const extractError = (err, fallback) => {
  const data = err?.response?.data;
  if (typeof data === "string" && data.trim()) return data;
  if (data?.message) return data.message;
  return err?.message || fallback;
};

const formatTimestamp = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function Modal({ title, onClose, children }) {
  return (
    <div
      className="rba-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className="rba-modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="rba-modal-head">
          <h2>{title}</h2>
          <button type="button" className="rba-icon-btn" onClick={onClose} aria-label="Close dialog">
            <X size={18} />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}

export default function RoleBasedAccess({ onAccessChanged }) {
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [activeTab, setActiveTab] = useState("roles");
  const [modal, setModal] = useState("");
  const [editingRoleId, setEditingRoleId] = useState(null);
  const [roleName, setRoleName] = useState("");
  const [roleDescription, setRoleDescription] = useState("");
  const [selectedPermissionIds, setSelectedPermissionIds] = useState([]);

  const [adminName, setAdminName] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [adminRoleId, setAdminRoleId] = useState("");

  const [errorMessage, setErrorMessage] = useState("");
  const [modalError, setModalError] = useState("");
  const [sessionAudit, setSessionAudit] = useState([]);

  const loadRoleAccessData = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMessage("");
      const [rolesRes, permissionsRes, adminsRes] = await Promise.all([
        getAllRoles(),
        getAllPermissions(),
        getAllAdmins({ page: 0, size: 100 }),
      ]);

      const loadedRoles = Array.isArray(rolesRes.data) ? rolesRes.data : [];
      const loadedPermissions = Array.isArray(permissionsRes.data) ? permissionsRes.data : [];
      const loadedAdmins = Array.isArray(adminsRes.data?.admins)
        ? adminsRes.data.admins
        : Array.isArray(adminsRes.data)
          ? adminsRes.data
          : [];

      setRoles(loadedRoles);
      setPermissions(loadedPermissions);
      setAdmins(loadedAdmins);

      if (loadedRoles.length > 0 && !adminRoleId) {
        setAdminRoleId(String(loadedRoles[0].roleId));
      }
    } catch (error) {
      console.error("Failed to load role access data:", error);
      setErrorMessage(extractError(error, "Failed to load role access data."));
    } finally {
      setLoading(false);
    }
  }, [adminRoleId]);

  useEffect(() => {
    loadRoleAccessData();
  }, [loadRoleAccessData]);

  const recordAudit = (message) => {
    setSessionAudit((prev) => [
      { text: message, time: formatTimestamp(new Date().toISOString()) },
      ...prev,
    ]);
  };

  const auditEntries = useMemo(() => {
    const derived = [];
    roles.forEach((role) => {
      if (role.updatedAt) {
        derived.push({
          text: `Role updated: ${role.roleName}`,
          time: formatTimestamp(role.updatedAt),
          sortKey: new Date(role.updatedAt).getTime(),
        });
      } else if (role.createdAt) {
        derived.push({
          text: `Role configured: ${role.roleName}`,
          time: formatTimestamp(role.createdAt),
          sortKey: new Date(role.createdAt).getTime(),
        });
      }
    });
    admins.forEach((admin) => {
      const ts = admin.updatedAt || admin.createdAt;
      if (ts) {
        derived.push({
          text: `Admin account (${admin.role || "ADMIN"}): ${admin.adminName || admin.email}`,
          time: formatTimestamp(ts),
          sortKey: new Date(ts).getTime(),
        });
      }
    });
    derived.sort((a, b) => (b.sortKey || 0) - (a.sortKey || 0));
    return [...sessionAudit, ...derived];
  }, [roles, admins, sessionAudit]);

  const isSuperAdminRole = (role) =>
    String(role?.roleName || "").trim().toLowerCase() === "super admin";

  const openCreateRoleModal = () => {
    setEditingRoleId(null);
    setRoleName("");
    setRoleDescription("");
    setSelectedPermissionIds([]);
    setModalError("");
    setModal("role");
  };

  const openEditRoleModal = (role) => {
    setEditingRoleId(role.roleId);
    setRoleName(role.roleName || "");
    setRoleDescription(role.description || "");
    setSelectedPermissionIds(
      (role.permissions || []).map((perm) => perm.permissionId)
    );
    setModalError("");
    setModal("role");
  };

  const handleSaveRole = async (event) => {
    event.preventDefault();
    const normalizedName = roleName.trim();
    if (!normalizedName) {
      setModalError("Enter a role name.");
      return;
    }

    try {
      setSaving(true);
      setModalError("");
      const payload = {
        roleName: normalizedName,
        description: roleDescription.trim() || null,
        status: "ACTIVE",
        permissionIds: selectedPermissionIds,
      };

      if (editingRoleId) {
        await updateRoleApi(editingRoleId, payload);
        recordAudit(`Role updated: ${normalizedName}`);
      } else {
        await createRoleApi(payload);
        recordAudit(`Role created: ${normalizedName}`);
      }

      setEditingRoleId(null);
      setRoleName("");
      setRoleDescription("");
      setSelectedPermissionIds([]);
      setModal("");
      await loadRoleAccessData();
      onAccessChanged?.();
    } catch (error) {
      setModalError(
        extractError(
          error,
          editingRoleId ? "Failed to update role." : "Failed to create role."
        )
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteRole = async (role) => {
    if (isSuperAdminRole(role) || saving) return;
    if (!window.confirm(`Delete role "${role.roleName}"?`)) {
      return;
    }

    try {
      setSaving(true);
      setErrorMessage("");
      await deleteRoleApi(role.roleId);
      recordAudit(`Role deleted: ${role.roleName}`);
      await loadRoleAccessData();
      onAccessChanged?.();
    } catch (error) {
      setErrorMessage(extractError(error, "Failed to delete role."));
    } finally {
      setSaving(false);
    }
  };

  const handleCreateAdmin = async (event) => {
    event.preventDefault();
    const trimmedName = adminName.trim();
    const normalizedEmail = adminEmail.trim().toLowerCase();
    if (!trimmedName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setModalError("Enter a valid full name and email address.");
      return;
    }
    if (!adminPassword || adminPassword.length < 8) {
      setModalError("Password must be at least 8 characters.");
      return;
    }
    const chosenRole = roles.find((item) => String(item.roleId) === String(adminRoleId));
    if (!chosenRole) {
      setModalError("Select an active role.");
      return;
    }

    try {
      setSaving(true);
      setModalError("");
      await createAdminApi({
        adminName: trimmedName,
        email: normalizedEmail,
        password: adminPassword,
        emailVerified: true,
        roleId: chosenRole.roleId,
        role: chosenRole.roleName,
        status: "ACTIVE",
      });
      recordAudit(`Administrator added: ${normalizedEmail} (${chosenRole.roleName})`);
      setAdminName("");
      setAdminEmail("");
      setAdminPassword("");
      setModal("");
      await loadRoleAccessData();
    } catch (error) {
      setModalError(extractError(error, "Failed to add administrator."));
    } finally {
      setSaving(false);
    }
  };

  const toggleAdminStatus = async (admin) => {
    const isActive = String(admin.status || "").toUpperCase() === "ACTIVE";
    const nextStatus = isActive ? "INACTIVE" : "ACTIVE";
    try {
      setSaving(true);
      setErrorMessage("");
      await updateAdminStatus(admin.adminId, nextStatus);
      recordAudit(
        `${admin.adminName || admin.email} marked ${nextStatus.toLowerCase()}`
      );
      await loadRoleAccessData();
      onAccessChanged?.();
    } catch (error) {
      setErrorMessage(extractError(error, "Failed to update administrator status."));
    } finally {
      setSaving(false);
    }
  };

  const handleAdminRoleChange = async (admin, newRoleId) => {
    const selectedRole = roles.find((item) => String(item.roleId) === String(newRoleId));
    if (!selectedRole) return;
    try {
      setSaving(true);
      setErrorMessage("");
      await updateAdminAccount(admin.adminId, {
        adminName: admin.adminName || admin.email,
        email: admin.email,
        roleId: selectedRole.roleId,
        role: selectedRole.roleName,
        status: admin.status || "ACTIVE",
      });
      recordAudit(
        `Changed role for ${admin.adminName || admin.email} to ${selectedRole.roleName}`
      );
      await loadRoleAccessData();
      onAccessChanged?.();
    } catch (error) {
      setErrorMessage(extractError(error, "Failed to update administrator role."));
    } finally {
      setSaving(false);
    }
  };

  const removeAdmin = async (admin) => {
    if (
      !window.confirm(
        `Remove administrator ${admin.adminName || admin.email}?`
      )
    ) {
      return;
    }
    try {
      setSaving(true);
      setErrorMessage("");
      await deleteAdminAccount(admin.adminId);
      recordAudit(`Administrator removed: ${admin.email}`);
      await loadRoleAccessData();
    } catch (error) {
      setErrorMessage(extractError(error, "Failed to remove administrator."));
    } finally {
      setSaving(false);
    }
  };

  const activeAdminsCount = admins.filter(
    (admin) => String(admin.status || "").toUpperCase() === "ACTIVE"
  ).length;

  return (
    <main className="rba-app">
      <section className="rba-stats" aria-label="Access statistics">
        {[
          ["Roles", roles.length],
          ["Administrators", admins.length],
          ["Active Admins", activeAdminsCount],
          ["Modules", permissions.length],
        ].map(([label, value]) => (
          <article className="rba-stat" key={label}>
            <span className="rba-stat-icon">
              <ShieldCheck size={20} />
            </span>
            <div>
              <small>{label}</small>
              <strong>{value}</strong>
            </div>
          </article>
        ))}
      </section>

      <div className="rba-toolbar">
        <nav className="rba-tabs" aria-label="Access management views">
          {[
            ["roles", "Roles & Permissions"],
            ["admins", "Admin Users"],
            ["audit", "Audit Log"],
          ].map(([id, label]) => (
            <button
              type="button"
              key={id}
              className={activeTab === id ? "active" : ""}
              aria-current={activeTab === id ? "page" : undefined}
              onClick={() => setActiveTab(id)}
            >
              {label}
            </button>
          ))}
        </nav>

        <div className="rba-heading-actions">
          <button
            type="button"
            className="rba-btn rba-btn-outline"
            onClick={() => {
              setModalError("");
              if (!adminRoleId && roles.length > 0) {
                setAdminRoleId(String(roles[0].roleId));
              }
              setModal("admin");
            }}
          >
            <UserRound size={16} /> Invite Admin
          </button>
          <button
            type="button"
            className="rba-btn rba-btn-primary"
            onClick={openCreateRoleModal}
          >
            <Plus size={17} /> Create Role
          </button>
        </div>
      </div>

      {errorMessage && (
        <p className="rba-notice" role="alert">
          {errorMessage}
        </p>
      )}

      {activeTab === "roles" && (
        <section className="rba-panel">
          <div className="rba-panel-head">
            <h2>Roles &amp; Allowed Pages</h2>
            <p>Each role only accesses the modules listed below.</p>
          </div>
          <div className="rba-table-scroll">
            <table className="rba-table rba-roles-table">
              <thead>
                <tr>
                  <th>Role</th>
                  <th>Email</th>
                  <th>Allowed Modules</th>
                  <th>Status</th>
                  <th style={{ textAlign: "center" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="5" className="rba-empty">
                      Loading roles and permissions...
                    </td>
                  </tr>
                ) : roles.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="rba-empty">
                      No roles created yet. Click &ldquo;+ Create Role&rdquo; to add one.
                    </td>
                  </tr>
                ) : (
                  roles.map((role) => {
                    const locked = isSuperAdminRole(role);
                    const grantedPermissions = Array.isArray(role.permissions)
                      ? role.permissions
                      : [];
                    const assignedAdmins = admins.filter(
                      (admin) =>
                        String(admin.roleId) === String(role.roleId) ||
                        String(admin.role || "").trim().toLowerCase() ===
                          String(role.roleName || "").trim().toLowerCase()
                    );
                    const isActive =
                      String(role.status || "ACTIVE").toUpperCase() === "ACTIVE";

                    return (
                      <tr key={role.roleId}>
                        <td>
                          <strong className="rba-role-name">{role.roleName}</strong>
                          {role.description && (
                            <small className="rba-role-desc">{role.description}</small>
                          )}
                        </td>
                        <td>
                          {assignedAdmins.length === 0 ? (
                            <span className="rba-muted">-</span>
                          ) : (
                            <div className="rba-module-badges">
                              {assignedAdmins.map((admin) => (
                                <span
                                  key={admin.adminId}
                                  className="rba-admin-chip"
                                  title={admin.adminName || admin.email}
                                >
                                  {admin.email}
                                </span>
                              ))}
                            </div>
                          )}
                        </td>
                        <td>
                          {grantedPermissions.length === 0 ? (
                            <span className="rba-muted">No modules assigned</span>
                          ) : (
                            <div className="rba-module-badges">
                              {grantedPermissions.map((perm) => (
                                <span
                                  key={perm.permissionId}
                                  className="rba-module-badge"
                                >
                                  {perm.moduleName || perm.permissionName}
                                </span>
                              ))}
                            </div>
                          )}
                        </td>
                        <td>
                          <span className={`rba-status${isActive ? "" : " inactive"}`}>
                            <i />
                            {isActive ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td className="rba-admin-actions">
                          {locked ? (
                            <span className="rba-muted">Fixed</span>
                          ) : (
                            <>
                              <button
                                type="button"
                                disabled={saving}
                                onClick={() => openEditRoleModal(role)}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                disabled={saving}
                                onClick={() => handleDeleteRole(role)}
                              >
                                Delete
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === "admins" && (
        <section className="rba-panel">
          <div className="rba-panel-head">
            <h2>Administrator Accounts</h2>
            <span>{admins.length} accounts</span>
          </div>
          <div className="rba-table-scroll">
            <table className="rba-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th style={{ textAlign: "center" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="5" className="rba-empty">
                      Loading administrators...
                    </td>
                  </tr>
                ) : admins.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="rba-empty">
                      No administrators found.
                    </td>
                  </tr>
                ) : (
                  admins.map((admin) => {
                    const isActive =
                      String(admin.status || "").toUpperCase() === "ACTIVE";
                    const matchedRole = roles.find(
                      (item) =>
                        String(item.roleId) === String(admin.roleId) ||
                        String(item.roleName || "").toLowerCase() ===
                          String(admin.role || "").toLowerCase()
                    );
                    const selectValue = matchedRole ? String(matchedRole.roleId) : "";

                    return (
                      <tr key={admin.adminId}>
                        <td>
                          <strong>{admin.adminName || "-"}</strong>
                        </td>
                        <td className="rba-muted">{admin.email}</td>
                        <td>
                          <select
                            aria-label={`Role for ${admin.adminName || admin.email}`}
                            className="rba-inline-select"
                            disabled={saving || roles.length === 0}
                            value={selectValue}
                            onChange={(event) =>
                              handleAdminRoleChange(admin, event.target.value)
                            }
                          >
                            {!matchedRole && (
                              <option value="" disabled>
                                {admin.role || "Unassigned"}
                              </option>
                            )}
                            {roles.map((role) => (
                              <option key={role.roleId} value={String(role.roleId)}>
                                {role.roleName}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td>
                          <span
                            className={`rba-status${isActive ? "" : " inactive"}`}
                          >
                            <i />
                            {isActive ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td className="rba-admin-actions">
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => toggleAdminStatus(admin)}
                          >
                            {isActive ? "Deactivate" : "Activate"}
                          </button>
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => removeAdmin(admin)}
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === "audit" && (
        <section className="rba-panel">
          <div className="rba-panel-head">
            <h2>Recent Activity</h2>
            <span>{auditEntries.length} events</span>
          </div>
          {auditEntries.length ? (
            <ol className="rba-audit-list">
              {auditEntries.map((entry, index) => (
                <li key={`${entry.text}-${index}`} className="rba-audit-item">
                  <span>{entry.text}</span>
                  {entry.time && <small className="rba-muted">{entry.time}</small>}
                </li>
              ))}
            </ol>
          ) : (
            <p className="rba-empty">No recent activity.</p>
          )}
        </section>
      )}

      {modal === "role" && (
        <Modal
          title={editingRoleId ? "Edit role permissions" : "Create role"}
          onClose={() => {
            setEditingRoleId(null);
            setModal("");
          }}
        >
          <form className="rba-form" onSubmit={handleSaveRole}>
            <label>
              Role name
              <input
                autoFocus
                maxLength={60}
                value={roleName}
                onChange={(event) => setRoleName(event.target.value)}
                required
              />
            </label>
            <label>
              Description
              <input
                maxLength={200}
                value={roleDescription}
                onChange={(event) => setRoleDescription(event.target.value)}
                placeholder="Optional short description"
              />
            </label>
            <fieldset>
              <legend>Permissions</legend>
              {permissions.map((perm) => (
                <label className="rba-checkbox" key={perm.permissionId}>
                  <input
                    type="checkbox"
                    checked={selectedPermissionIds.includes(perm.permissionId)}
                    onChange={(event) =>
                      setSelectedPermissionIds((current) =>
                        event.target.checked
                          ? [...current, perm.permissionId]
                          : current.filter((id) => id !== perm.permissionId)
                      )
                    }
                  />
                  {perm.moduleName || perm.permissionName}
                </label>
              ))}
            </fieldset>
            {modalError && (
              <p className="rba-notice" role="alert">
                {modalError}
              </p>
            )}
            <button
              type="submit"
              className="rba-btn rba-btn-primary"
              disabled={saving}
            >
              {saving
                ? editingRoleId
                  ? "Saving..."
                  : "Creating..."
                : editingRoleId
                  ? "Save changes"
                  : "Create role"}
            </button>
          </form>
        </Modal>
      )}

      {modal === "admin" && (
        <Modal title="Invite administrator" onClose={() => setModal("")}>
          {roles.length === 0 ? (
            <div className="rba-form">
              <p className="rba-notice" role="status">
                No roles exist yet. Create a role first so you can assign pages to this administrator.
              </p>
              <button
                type="button"
                className="rba-btn rba-btn-primary"
                onClick={openCreateRoleModal}
              >
                <Plus size={16} /> Create Role First
              </button>
            </div>
          ) : (
            <form className="rba-form" onSubmit={handleCreateAdmin}>
            <label>
              Full name
              <input
                autoFocus
                maxLength={100}
                value={adminName}
                onChange={(event) => setAdminName(event.target.value)}
                required
              />
            </label>
            <label>
              Email address
              <input
                type="email"
                maxLength={254}
                value={adminEmail}
                onChange={(event) => setAdminEmail(event.target.value)}
                required
              />
            </label>
            <label>
              Password (minimum 8 characters)
              <input
                type="password"
                minLength={8}
                maxLength={128}
                value={adminPassword}
                onChange={(event) => setAdminPassword(event.target.value)}
                required
              />
            </label>
            <label>
              Role
              <select
                value={adminRoleId}
                onChange={(event) => setAdminRoleId(event.target.value)}
              >
                {roles.map((role) => (
                  <option key={role.roleId} value={role.roleId}>
                    {role.roleName}
                  </option>
                ))}
              </select>
            </label>
            {modalError && (
              <p className="rba-notice" role="alert">
                {modalError}
              </p>
            )}
            <button
              type="submit"
              className="rba-btn rba-btn-primary"
              disabled={saving}
            >
              {saving ? "Adding..." : "Add administrator"}
            </button>
          </form>
          )}
        </Modal>
      )}
    </main>
  );
}
