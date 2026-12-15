
package app.dto;

import lombok.Data;

@Data
public class PaymentResponse {

    private String bookingId;

    private String razorpayOrderId;

    private String razorpayKeyId;

    private long amount;

    private String currency;

    private String paymentStatus;
}
