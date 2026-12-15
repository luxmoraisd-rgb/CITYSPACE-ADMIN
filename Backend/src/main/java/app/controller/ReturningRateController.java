
package app.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import app.service.ReturningRateService;

@RestController
@RequestMapping("/api/total-users/returning")
public class ReturningRateController {

    private final ReturningRateService returningRateService;

    public ReturningRateController(
            ReturningRateService returningRateService) {

        this.returningRateService = returningRateService;
    }

    // Get Returning User Percentage
    @GetMapping("/rate")
    public ResponseEntity<Double> getReturningRate() {

        double returningRate =
                returningRateService.getReturningRate();

        return ResponseEntity.ok(returningRate);
    }
}
