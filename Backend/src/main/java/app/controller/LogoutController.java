
package app.controller;

import java.util.Map;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import org.springframework.session.FindByIndexNameSessionRepository;
import org.springframework.session.Session;

import org.springframework.web.bind.annotation.*;

import app.dto.LogoutRequest;
import app.dto.LogoutResponse;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class LogoutController {

    private final FindByIndexNameSessionRepository<? extends Session>
            sessionRepository;

    @PostMapping("/logout")
    public ResponseEntity<LogoutResponse> logout(
            @RequestBody LogoutRequest request,
            HttpServletRequest httpRequest) {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null
                || !authentication.isAuthenticated()
                || "anonymousUser".equals(authentication.getPrincipal())) {

            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new LogoutResponse(
                            false, "Admin is not logged in", false));
        }

        String adminEmail = authentication.getName();

        if (request.isLogoutOtherDevices()) {

            Map<String, ? extends Session> sessions =
                    sessionRepository.findByPrincipalName(adminEmail);

            for (String sessionId : sessions.keySet()) {
                sessionRepository.deleteById(sessionId);
            }

            SecurityContextHolder.clearContext();

            return ResponseEntity.ok(
                    new LogoutResponse(
                            true,
                            "Logged out from all devices successfully",
                            true));
        }

        invalidateCurrentSession(httpRequest);

        return ResponseEntity.ok(
                new LogoutResponse(
                        true,
                        "Logged out successfully",
                        false));
    }

    private void invalidateCurrentSession(
            HttpServletRequest request) {

        HttpSession session = request.getSession(false);

        if (session != null) {
            session.invalidate();
        }

        SecurityContextHolder.clearContext();
    }
}
