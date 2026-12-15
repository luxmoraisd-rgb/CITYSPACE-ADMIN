
package app.service;

import app.dto.LoginRequest;
import app.dto.LoginResponse;

public interface AuthService {

    LoginResponse login(LoginRequest request);

    void logout(Long adminId, boolean logoutOtherDevices);

}
