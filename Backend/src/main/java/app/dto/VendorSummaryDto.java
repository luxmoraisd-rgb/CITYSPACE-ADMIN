package app.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class VendorSummaryDto {

    private long totalVendors;
    private long activeAccounts;
    private long pendingVerification;
    private long blockedAccounts;
}
