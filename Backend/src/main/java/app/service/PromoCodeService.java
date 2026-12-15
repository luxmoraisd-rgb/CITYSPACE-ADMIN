package app.service;

import java.util.List;

import app.dto.CampaignFilterDTO;
import app.dto.CampaignStatusRequestDTO;
import app.dto.PaginationResponseDTO;
import app.dto.PromoCodeRequestDTO;
import app.dto.PromoCodeResponseDTO;
import app.dto.PromoCodeSummaryDTO;
import app.dto.ReferralTrackingDTO;

public interface PromoCodeService {

    PromoCodeResponseDTO createPromoCode(PromoCodeRequestDTO request, String adminId);

    PromoCodeResponseDTO updatePromoCode(Long id, PromoCodeRequestDTO request, String adminId);

    PromoCodeResponseDTO getPromoCode(Long id);

    PaginationResponseDTO<PromoCodeResponseDTO> getPromoCodes(CampaignFilterDTO filter);

    PromoCodeSummaryDTO getPromoCodeSummary();

    void updatePromoCodeStatus(Long id, CampaignStatusRequestDTO request, String adminId);

    void archivePromoCode(Long id, String adminId);

    List<ReferralTrackingDTO> getReferrals(Long promoId);
	
	
	PromoCodeResponseDTO validatePromoCode(
            PromoCodeRequestDTO requestDto);

    // Apply promo code to a booking
    PromoCodeResponseDTO applyPromoCode(
            String bookingId,
            PromoCodeRequestDTO requestDto);
}
