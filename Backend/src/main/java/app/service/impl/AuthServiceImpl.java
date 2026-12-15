
package app.service.impl;

import java.util.Optional;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import app.dao.AdminDao;
import app.dto.LoginRequest;
import app.dto.LoginResponse;
import app.entity.Admin;
import app.service.AuthService;
import app.service.OtpService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final AdminDao adminDAO;
    private final PasswordEncoder passwordEncoder;
    private final OtpService otpService;

    @Override
    public LoginResponse login(LoginRequest request) {

        String email = request.getEmail() == null
                ? ""
                : request.getEmail().trim().toLowerCase();

        System.out.println("========== ADMIN LOGIN DEBUG ==========");

        Optional<Admin> adminOptional = adminDAO.getAdminByEmail(email);
        System.out.println("Admin Found: " + adminOptional.isPresent());

        if (adminOptional.isEmpty()) {
            System.out.println("Login Failed: Admin not found");

            return new LoginResponse(
                    false,
                    "Invalid email or password",
                    null,
                    false
            );
        }

        Admin admin = adminOptional.get();

        System.out.println("Admin Status: " + admin.getStatus());
        System.out.println("Password Hash Available: "
                + (admin.getPassword() != null
                && !admin.getPassword().isBlank()));

        if (!"ACTIVE".equalsIgnoreCase(admin.getStatus())) {
            System.out.println("Login Failed: Account inactive");

            return new LoginResponse(
                    false,
                    "Your account is inactive",
                    null,
                    false
            );
        }

        boolean passwordMatches =
                admin.getPassword() != null
                && request.getPassword() != null
                && passwordEncoder.matches(
                        request.getPassword(),
                        admin.getPassword()
                );

        System.out.println("Password Matches: " + passwordMatches);

        if (!passwordMatches) {
            System.out.println("Login Failed: Password mismatch");

            return new LoginResponse(
                    false,
                    "Invalid email or password",
                    null,
                    false
            );
        }

        System.out.println("Password Verified Successfully");

        boolean otpSent = otpService.generateAndSendOtp(
                admin.getAdminId(),
                admin.getEmail(),
                "LOGIN"
        );

        if (!otpSent) {
            System.out.println("Login Failed: OTP sending failed");

            return new LoginResponse(
                    false,
                    "Unable to send OTP. Please try again.",
                    null,
                    false
            );
        }

        System.out.println("OTP Sent Successfully");
        System.out.println("=======================================");

        return new LoginResponse(
                true,
                "OTP sent successfully. Please verify your email.",
                admin.getEmail(),
                true
        );
    }

    @Override
    public void logout(Long adminId, boolean logoutOtherDevices) {
        // Session invalidation will be implemented
        // after configuring session management.
    }
}
