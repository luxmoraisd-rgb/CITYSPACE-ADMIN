
package app.service;

public interface EmailService {

    void sendOtpEmail(String toEmail, String otp, String purpose);

    void sendPasswordResetEmail(String toEmail, String resetLink);
}
