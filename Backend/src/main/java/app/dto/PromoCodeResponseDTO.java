package app.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import app.util.ApplicabilityType;
import app.util.CampaignStatus;
import app.util.DiscountType;
import app.util.PromoCampaignType;
import lombok.Data;

@Data
public class PromoCodeResponseDTO {

    private Long promoCodeId;

    private Long campaignId;

    private String promoCode;

    private String campaignName;

    private PromoCampaignType campaignType;

    private String description;

    private DiscountType discountType;

    private BigDecimal discountValue;

    private LocalDateTime validFrom;

    private LocalDateTime validUntil;

    private Integer usageLimit;

    private Integer perUserLimit;

    private Long totalRedemptions;

    private Long reservedUsage;

    private Long remainingUsage;

    private BigDecimal minimumOrderValue;

    private BigDecimal maximumDiscount;

    private BigDecimal totalDiscountGiven;

    private Long totalReferrals;

    private Long successfulReferrals;

    private ApplicabilityType applicability;

    private List<String> applicableEvents;

    private CampaignStatus campaignStatus;

    private Boolean enabled;

    private Boolean expired;

    private Boolean unlimitedUsage;

    private String createdBy;

    private String updatedBy;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    private LocalDateTime archivedAt;

	public boolean isValid() {
		// TODO Auto-generated method stub
		return false;
	}

	public void setFinalAmount(BigDecimal subtotal) {
		// TODO Auto-generated method stub
		
	}

	public void setDiscountAmount(BigDecimal setScale) {
		// TODO Auto-generated method stub
		
	}

	public void setMessage(String message) {
		// TODO Auto-generated method stub
		
	}

	public void setValidFrom(boolean b) {
		// TODO Auto-generated method stub
		
	}

	public void setValid(boolean b) {
		// TODO Auto-generated method stub
		
	}

	public void setTicketSubtotal(BigDecimal subtotal) {
		// TODO Auto-generated method stub
		
	}
}