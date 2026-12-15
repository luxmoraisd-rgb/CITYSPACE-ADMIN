package app.configuration;

import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import app.dao.AdminDao;
import app.dao.AdminPermissionDao;
import app.dao.AdminRoleDao;
import app.dao.AdminRolePermissionDao;
import app.entity.AdminPermission;

@Configuration
public class AdminInitializer {

    @Bean
    public CommandLineRunner initializeAdminSchema(
            AdminDao adminDAO,
            AdminRoleDao roleDao,
            AdminPermissionDao permissionDao,
            AdminRolePermissionDao rolePermissionDao) {
        return args -> {
            adminDAO.ensureAdminIdAutoIncrement();

            if (adminDAO.deleteAdminByEmail("manimaran2151@gmail.com")) {
                System.out.println("Deleted default admin account: manimaran2151@gmail.com");
            }

            roleDao.ensureRoleTables();
            ensurePermissions(permissionDao);
            removeSeededDefaultRoles(adminDAO, roleDao, rolePermissionDao);
        };
    }

    private void ensurePermissions(AdminPermissionDao permissionDao) {
        String[][] modules = {
            { "User Management", "USER_MANAGEMENT", "User Management", "Manage platform user accounts and activity" },
            { "Vendor Management", "VENDOR_MANAGEMENT", "Vendor Management", "Manage vendor onboarding and accounts" },
            { "Booking Management", "BOOKING_MANAGEMENT", "Booking Management", "View and manage customer bookings" },
            { "Payments & Refunds", "PAYMENTS_REFUNDS", "Payments & Refunds", "Manage transactions, payouts and refunds" },
            { "Analytics & Reports", "ANALYTICS_REPORTS", "Analytics & Reports", "View analytics and downloadable reports" },
            { "Security Settings", "SECURITY_SETTINGS", "Security Settings", "Manage admin roles and security settings" },
        };

        for (String[] def : modules) {
            if (permissionDao.getPermissionByKey(def[1]).isEmpty()) {
                AdminPermission created = new AdminPermission();
                created.setPermissionName(def[0]);
                created.setPermissionKey(def[1]);
                created.setModuleName(def[2]);
                created.setDescription(def[3]);
                permissionDao.savePermission(created);
            }
        }
    }

    private void removeSeededDefaultRoles(
            AdminDao adminDAO,
            AdminRoleDao roleDao,
            AdminRolePermissionDao rolePermissionDao) {
        List<String> defaultRoleNames = List.of(
                "Super Admin",
                "Operations Admin",
                "Finance Admin",
                "Support Admin"
        );

        for (String roleName : defaultRoleNames) {
            roleDao.getRoleByName(roleName).ifPresent(role -> {
                adminDAO.clearRoleAssignments(role.getRoleId());
                rolePermissionDao.removePermissions(role.getRoleId());
                roleDao.deleteRole(role.getRoleId());
            });
        }
    }
}
