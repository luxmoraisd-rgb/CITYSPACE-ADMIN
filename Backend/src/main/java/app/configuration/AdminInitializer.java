
package app.configuration;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import app.dao.AdminDao;

@Configuration
public class AdminInitializer {

    @Value("${app.admin.email:manimaran2151@gmail.com}")
    private String adminEmail;

    @Value("${app.admin.initial-password:}")
    private String initialPassword;

    @Bean
    public CommandLineRunner createDefaultAdmin(
            AdminDao adminDAO,
            PasswordEncoder passwordEncoder) {

        return args -> {

            var existingAdmin = adminDAO.getAdminByEmail(adminEmail);

            if (existingAdmin.isPresent()) {
                System.out.println("Admin already exists. No password change.");
                return;
            }

            if (initialPassword == null || initialPassword.isBlank()) {
                throw new IllegalStateException(
                    "Admin account not found and initial password is not configured."
                );
            }

            // Admin creation must be implemented using your existing AdminDao.
            System.out.println("Admin account is missing: " + adminEmail);
        };
    }
}
