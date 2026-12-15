
package app.dao;

import java.util.List;
import java.util.Optional;

import app.entity.Admin;

public interface AdminDao {

    // Get all admins with filters and pagination
    List<Admin> getAllAdmins(
            String role,
            String status,
            String keyword,
            int limit,
            int offset
    );

    // Count admins with filters
    long countAdmins(
            String role,
            String status,
            String keyword
    );

    // Get admins for export without pagination
    List<Admin> exportAdmins(
            String role,
            String status,
            String keyword
    );

    // Get admin by ID
    Optional<Admin> getAdminById(Long adminId);

    // Get admin by email
    Optional<Admin> getAdminByEmail(String email);

    // Save admin
    Admin saveAdmin(Admin admin);

    // Update admin
    boolean updateAdmin(Admin admin);

    // Update admin status
    boolean updateAdminStatus(
            Long adminId,
            String status,
            String updatedBy
    );

    // Update admin password
    boolean updateAdminPassword(
            Long adminId,
            String password
    );

    // Delete admin
    boolean deleteAdmin(Long adminId);

    // Delete admin by email
    boolean deleteAdminByEmail(String email);

    // Get admin summary
    int[] getAdminSummary();

    // Get role ID using role name
    Optional<Long> getRoleIdByName(String roleName);

    // Check whether the role is active
    boolean isRoleActive(Long roleId);

    // Get role name using role ID
    Optional<String> getRoleNameById(Long roleId);

    // Ensure admin_id uses AUTO_INCREMENT when missing
    void ensureAdminIdAutoIncrement();

    // Clear role assignments before deleting seeded default roles
    int clearRoleAssignments(Long roleId);
}
