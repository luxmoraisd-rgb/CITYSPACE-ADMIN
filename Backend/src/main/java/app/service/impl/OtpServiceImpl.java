
package app.service.impl;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.HexFormat;
import java.util.Optional;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import app.dao.AdminDao;
import app.dao.AdminOtpDao;
import app.dao.AdminPasswordResetTokendao;
import app.dto.OtpVerificationRequest;
import app.dto.OtpVerificationResponse;
import app.dto.ResendOtpRequest;
import app.dto.ResendOtpResponse;
import app.entity.Admin;
import app.entity.AdminOtp;
import app.entity.AdminPasswordResetToken;
import app.service.EmailService;
import app.service.OtpService;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class OtpServiceImpl implements OtpService {

    private final AdminOtpDao adminOtpDAO;
    private final AdminDao adminDAO;
    private final AdminPasswordResetTokendao resetTokenDAO;
    private final EmailService emailService;
    private final PasswordEncoder passwordEncoder;

    private final SecureRandom secureRandom = new SecureRandom();

    // Generate and Send OTP
    @Override
    @Transactional
    public boolean generateAndSendOtp(
            Long adminId, String email, String purpose) {

        if (!"LOGIN".equals(purpose)
                && !"FORGOT_PASSWORD".equals(purpose)) {

            throw new IllegalArgumentException("Invalid OTP purpose");
        }

        String otp = String.format(
                "%06d", secureRandom.nextInt(1_000_000));

        adminOtpDAO.invalidatePreviousOtp(adminId, purpose);

        AdminOtp adminOtp = new AdminOtp();

        adminOtp.setAdminId(adminId);
        adminOtp.setOtpHash(passwordEncoder.encode(otp));
        adminOtp.setPurpose(purpose);
        adminOtp.setExpiryTime(
                LocalDateTime.now().plusMinutes(5));
        adminOtp.setUsed(false);

        boolean saved = adminOtpDAO.saveOtp(adminOtp);

        if (!saved) {
            return false;
        }

        emailService.sendOtpEmail(email, otp, purpose);

        return true;
    }

    // Verify OTP
    @Override
    @Transactional
    public OtpVerificationResponse verifyOtp(
            OtpVerificationRequest request) {

        Optional<Admin> adminOptional =
        		adminDAO.getAdminByEmail(request.getEmail().trim().toLowerCase());
        if (adminOptional.isEmpty()) {
            return new OtpVerificationResponse(
                    false, "Invalid OTP", null);
        }

        Long adminId = adminOptional.get().getAdminId();

        Optional<AdminOtp> otpOptional =
                adminOtpDAO.findLatestOtp(
                        adminId, request.getPurpose());

        if (otpOptional.isEmpty()) {
            return new OtpVerificationResponse(
                    false, "Invalid or expired OTP", null);
        }

        AdminOtp savedOtp = otpOptional.get();

        if (Boolean.TRUE.equals(savedOtp.getUsed())
                || !LocalDateTime.now().isBefore(
                        savedOtp.getExpiryTime())) {

            return new OtpVerificationResponse(
                    false, "OTP expired. Please resend OTP.", null);
        }

        if (!passwordEncoder.matches(
                request.getOtp(), savedOtp.getOtpHash())) {

            return new OtpVerificationResponse(
                    false, "Invalid OTP", null);
        }

        // Forgot Password OTP Verification
        if ("FORGOT_PASSWORD".equals(request.getPurpose())) {

            byte[] randomBytes = new byte[32];
            secureRandom.nextBytes(randomBytes);

            String resetToken =
                    HexFormat.of().formatHex(randomBytes);

            resetTokenDAO.invalidatePreviousTokens(adminId);

            AdminPasswordResetToken token =
                    new AdminPasswordResetToken();

            token.setAdminId(adminId);
            token.setTokenHash(
                    passwordEncoder.encode(resetToken));
            token.setExpiryTime(
                    LocalDateTime.now().plusMinutes(10));
            token.setUsed(false);

            boolean tokenSaved = resetTokenDAO.saveToken(token);

            if (!tokenSaved) {
                throw new IllegalStateException(
                        "Unable to create password reset token");
            }

            adminOtpDAO.markOtpAsUsed(savedOtp.getOtpId());

            return new OtpVerificationResponse(
                    true,
                    "OTP verified successfully",
                    "RESET_PASSWORD",
                    resetToken);
        }

        // Login OTP Verification
        if ("LOGIN".equals(request.getPurpose())) {

            adminOtpDAO.markOtpAsUsed(savedOtp.getOtpId());

            return new OtpVerificationResponse(
                    true,
                    "OTP verified successfully",
                    "LOGIN_SUCCESS");
        }

        return new OtpVerificationResponse(
                false, "Invalid OTP purpose", null);
    }

    // Resend OTP
    @Override
    @Transactional
    public ResendOtpResponse resendOtp(
            ResendOtpRequest request) {

        Optional<Admin> adminOptional =
        		adminDAO.getAdminByEmail(request.getEmail().trim().toLowerCase());
        if (adminOptional.isEmpty()) {
            return new ResendOtpResponse(
                    false, "Unable to resend OTP", 0, 5);
        }

        Long adminId = adminOptional.get().getAdminId();

        Optional<AdminOtp> latestOtp =
                adminOtpDAO.findLatestOtpForCooldown(
                        adminId, request.getPurpose());

        if (latestOtp.isPresent()) {

            LocalDateTime nextAllowedTime =
                    latestOtp.get().getCreatedAt().plusSeconds(30);

            if (LocalDateTime.now().isBefore(nextAllowedTime)) {

                int remainingSeconds = (int)
                        java.time.Duration.between(
                                LocalDateTime.now(),
                                nextAllowedTime).getSeconds();

                return new ResendOtpResponse(
                        false,
                        "Please wait before requesting another OTP",
                        Math.max(remainingSeconds, 1),
                        5);
            }
        }

        boolean sent = generateAndSendOtp(
                adminId,
                request.getEmail(),
                request.getPurpose());

        return new ResendOtpResponse(
                sent,
                sent ? "OTP sent successfully"
                     : "Unable to send OTP",
                sent ? 30 : 0,
                5);
    }
}
