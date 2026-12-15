
package app.controller;

import java.time.LocalDate;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import app.dto.GatewayAnalytics;
import app.dto.TransactionSummary;
import app.dto.TransactionTrend;
import app.service.PaymentService;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

@RestController
@RequestMapping("/api/admin/payment-reports/transactions")
@Validated
public class TransactionController {

    private final PaymentService paymentService;

    public TransactionController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    // Get Transaction Summary
    @GetMapping("/summary")
    public TransactionSummary getTransactionSummary() {
        return paymentService.getTransactionSummary();
    }

    // Get Transaction Trends
    @GetMapping("/trends")
    public List<TransactionTrend> getTransactionTrends(
            @RequestParam LocalDate startDate,
            @RequestParam LocalDate endDate) {

        return paymentService.getTransactionTrends(startDate, endDate);
    }

    // Get Gateway Analytics
    @GetMapping("/gateways")
    public List<GatewayAnalytics> getGatewayAnalytics() {
        return paymentService.getGatewayAnalytics();
    }

    // Get Paginated Transactions
    @GetMapping
    public ResponseEntity<?> getTransactions(
            @RequestParam(defaultValue = "") String search,
            @RequestParam(defaultValue = "") String status,
            @RequestParam(defaultValue = "") String gateway,
            @RequestParam(defaultValue = "") String paymentMethod,
            @RequestParam(required = false) LocalDate startDate,
            @RequestParam(required = false) LocalDate endDate,
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "10") @Min(1) @Max(100) int size,
            @RequestParam(defaultValue = "transactionDate") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDirection) {

        if (page < 0) {
            return ResponseEntity.badRequest()
                    .body("Page number cannot be negative");
        }

        if (size < 1 || size > 100) {
            return ResponseEntity.badRequest()
                    .body("Page size must be between 1 and 100");
        }

        return ResponseEntity.ok(paymentService.getTransactions(
                search, status, gateway, paymentMethod,
                startDate, endDate, page, size,
                sortBy, sortDirection));
    }
}
