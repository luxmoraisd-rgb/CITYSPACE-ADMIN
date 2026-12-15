
package app.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import app.dto.TotalUsersResponse;
import app.dto.DailyUsersResponse;
import app.service.TotalUsersService;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/total-users")
@RequiredArgsConstructor
public class TotalUsersController {

    private final TotalUsersService totalUsersService;

    // Get Total Users Count
    @GetMapping("/count")
    public ResponseEntity<Long> getTotalUsersCount() {

        long totalUsers = totalUsersService.getTotalUsers();

        return ResponseEntity.ok(totalUsers);
    }

    // Get All Users
    @GetMapping
    public ResponseEntity<List<TotalUsersResponse>> getAllUsers() {

        List<TotalUsersResponse> users =
                totalUsersService.getAllUsers();

        return ResponseEntity.ok(users);
    }

    // Get New Users Count
    @GetMapping("/new")
    public ResponseEntity<Long> getNewUsers(
            @RequestParam(defaultValue = "7") int days) {

        long newUsers = totalUsersService.getNewUsers(days);

        return ResponseEntity.ok(newUsers);
    }

    // Get Active Users Count
    @GetMapping("/active")
    public ResponseEntity<Long> getActiveUsers() {

        long activeUsers = totalUsersService.getActiveUsers();

        return ResponseEntity.ok(activeUsers);
    }

    // Get Daily New Users
    @GetMapping("/daily")
    public ResponseEntity<List<DailyUsersResponse>> getDailyNewUsers(
            @RequestParam(defaultValue = "7") int days) {

        List<DailyUsersResponse> response =
                totalUsersService.getDailyNewUsers(days);

        return ResponseEntity.ok(response);
    }
    
 // Get Returning Users Rate
    @GetMapping("/returning-rate")
    public ResponseEntity<Double> getReturningRate() {

        double returningRate =
                totalUsersService.getReturningRate();

        return ResponseEntity.ok(returningRate);
    }
}
