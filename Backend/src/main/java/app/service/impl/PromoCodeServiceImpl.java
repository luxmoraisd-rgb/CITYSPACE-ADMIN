
package app.service.impl;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Objects;

import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;
import app.util.CampaignStatus;
import jakarta.validation.Validator;

import app.dao.OffersDao;
import app.dao.PromoCodeDao;
import app.dao.BookingDao;

import app.dto.*;
import app.entity.*;
import app.util.*;

import app.service.OffersService.BookingGateway;
import app.service.PromoCodeService;

import app.exception.GlobalExceptionHandler.*;
import app.exception.InvalidBookingException;
import app.exception.ResourceNotFoundException;

@Service
@Validated
@Transactional(isolation = Isolation.READ_COMMITTED)
public class PromoCodeServiceImpl extends CampaignServiceSupport
        implements PromoCodeService {

    private final PromoCodeDao promoCodeDao;
    private final BookingDao bookingDao;

    public PromoCodeServiceImpl(
            OffersDao offersDao,
            Validator validator,
            ObjectProvider<BookingGateway> gatewayProvider,
            PromoCodeDao promoCodeDao,
            BookingDao bookingDao) {

        super(offersDao, validator, gatewayProvider);

        this.promoCodeDao = promoCodeDao;
        this.bookingDao = bookingDao;
    }

    // Save the promo code and its usage rules in the same transaction.
    @Override
    public PromoCodeResponseDTO createPromoCode(
            PromoCodeRequestDTO request,
            String adminId) {

        validateAdmin(adminId);
        validateRequest(request);

        LocalDateTime currentTime = currentDateTime();
        String code = normalizeCode(request.getPromoCode());

        checkDuplicateCode(code);

        PromoCode promoCode = new PromoCode();

        promoCode.setCampaignName(request.getCampaignName());
        promoCode.setCampaignType(request.getCampaignType());
        promoCode.setDescription(request.getDescription());
        promoCode.setDiscountType(request.getDiscountType());
        promoCode.setDiscountValue(request.getDiscountValue());
        promoCode.setValidFrom(request.getValidFrom());
        promoCode.setValidUntil(request.getValidUntil());
        promoCode.setApplicability(request.getApplicability());
        promoCode.setEnabled(request.getEnabled());
        promoCode.setPromoCode(code);

        promoCode.setCampaignStatus(
                calculateStatus(
                        request.getEnabled(),
                        request.getValidFrom(),
                        request.getValidUntil(),
                        currentTime
                )
        );

        promoCode.setCreatedBy(adminId);
        promoCode.setUpdatedBy(adminId);
        promoCode.setCreatedAt(currentTime);
        promoCode.setUpdatedAt(currentTime);

        Long id = offersDao.createPromoCode(promoCode);

        registerCampaign(
                CampaignType.PROMO_CODE,
                id,
                code,
                request.getUsageLimit(),
                request.getPerUserLimit(),
                request.getMinimumOrderValue(),
                request.getMaximumDiscount(),
                request.getApplicableEvents(),
                adminId,
                currentTime
        );

        return toPromoCode(
                requireRecord(offersDao.findPromoCodeById(id))
        );
    }

    @Override
    public PromoCodeResponseDTO updatePromoCode(
            Long id,
            PromoCodeRequestDTO request,
            String adminId) {

        validateAdmin(adminId);
        validateRequest(request);

        CampaignCode campaign =
                lockCampaignRegistry(CampaignType.PROMO_CODE, id);

        PromoCode promoCode =
                requireRecord(offersDao.lockPromoCode(id));

        if (promoCode.getArchivedAt() != null) {
            throw new InvalidStatusException("Campaign is archived");
        }

        if (!promoCode.getPromoCode().equals(
                normalizeCode(request.getPromoCode()))) {

            throw new BadRequestException(
                    "Campaign code is immutable"
            );
        }

        if (!Objects.equals(
                promoCode.getEnabled(),
                request.getEnabled())) {

            throw new BadRequestException(
                    "Use the status endpoint to change enabled status"
            );
        }

        LocalDateTime currentTime = currentDateTime();

        CampaignStatus previousStatus =
                promoCode.getCampaignStatus();

        promoCode.setCampaignName(request.getCampaignName());
        promoCode.setCampaignType(request.getCampaignType());
        promoCode.setDescription(request.getDescription());
        promoCode.setDiscountType(request.getDiscountType());
        promoCode.setDiscountValue(request.getDiscountValue());
        promoCode.setValidFrom(request.getValidFrom());
        promoCode.setValidUntil(request.getValidUntil());
        promoCode.setApplicability(request.getApplicability());
        promoCode.setUpdatedBy(adminId);
        promoCode.setUpdatedAt(currentTime);

        verifyUpdatedRows(offersDao.updatePromoCode(promoCode));

        saveUsageLimits(
                getUsageLimits(campaign.getCampaignId()),
                request.getUsageLimit(),
                request.getPerUserLimit(),
                request.getMinimumOrderValue(),
                request.getMaximumDiscount(),
                adminId,
                currentTime
        );

        replaceApplicableEvents(
                campaign.getCampaignId(),
                request.getApplicableEvents(),
                currentTime
        );

        CampaignStatus newStatus =
                calculateAutomaticStatus(
                        previousStatus,
                        promoCode.getEnabled(),
                        promoCode.getValidFrom(),
                        promoCode.getValidUntil(),
                        currentTime
                );

        saveCampaignStatus(
                campaign,
                previousStatus,
                newStatus,
                promoCode.getEnabled(),
                "Campaign updated",
                adminId,
                currentTime
        );

        return toPromoCode(
                requireRecord(offersDao.findPromoCodeById(id))
        );
    }

    @Override
    public PromoCodeResponseDTO getPromoCode(Long id) {

        PromoCode promoCode =
                requireRecord(offersDao.findPromoCodeById(id));

        if (promoCode.getArchivedAt() != null) {
            throw new ResourceNotFoundException(
                    "Campaign not found"
            );
        }

        return toPromoCode(promoCode);
    }

    @Override
    public PaginationResponseDTO<PromoCodeResponseDTO> getPromoCodes(
            CampaignFilterDTO filter) {

        validateFilter(filter);

        String type = name(filter.getPromoCampaignType());
        String state = name(filter.getStatus());

        List<PromoCode> rows =
                offersDao.searchPromoCodes(
                        filter.getSearch(),
                        type,
                        state,
                        filter.getFromDate(),
                        filter.getToDate(),
                        filter.getEventId(),
                        filter.getSortBy(),
                        "DESC".equalsIgnoreCase(
                                filter.getSortDirection()),
                        filter.getPage(),
                        filter.getSize()
                );

        long total =
                offersDao.countPromoCodes(
                        filter.getSearch(),
                        type,
                        state,
                        filter.getFromDate(),
                        filter.getToDate(),
                        filter.getEventId()
                );

        List<PromoCodeResponseDTO> responses =
                new ArrayList<>();

        for (PromoCode promoCode : rows) {
            responses.add(toPromoCode(promoCode));
        }

        return buildPage(
                Collections.unmodifiableList(responses),
                filter,
                total
        );
    }

    private PromoCodeResponseDTO toPromoCode(
            PromoCode promoCode) {

        PromoCodeResponseDTO response =
                new PromoCodeResponseDTO();

        BeanUtils.copyProperties(promoCode, response);

        Long id = findCampaignRegistry(
                CampaignType.PROMO_CODE,
                promoCode.getPromoCodeId()
        ).getCampaignId();

        CampaignUsageLimit usageLimit =
                getUsageLimits(id);

        long successfulUsage =
                offersDao.countSuccessfulRedemptions(id);

        long occupiedUsage =
                offersDao.countOccupiedRedemptions(
                        id,
                        currentDateTime()
                );

        response.setCampaignId(id);
        response.setApplicableEvents(getApplicableEvents(id));
        response.setUsageLimit(usageLimit.getGlobalLimit());
        response.setPerUserLimit(usageLimit.getPerUserLimit());
        response.setMinimumOrderValue(
                usageLimit.getMinimumOrderValue()
        );
        response.setMaximumDiscount(
                usageLimit.getMaximumDiscount()
        );

        response.setTotalRedemptions(successfulUsage);

        response.setReservedUsage(
                Math.max(0, occupiedUsage - successfulUsage)
        );

        response.setRemainingUsage(
                calculateRemainingUsage(
                        usageLimit.getGlobalLimit(),
                        occupiedUsage
                )
        );

        response.setUnlimitedUsage(
                usageLimit.getGlobalLimit() == null
        );

        response.setExpired(
                !promoCode.getValidUntil().isAfter(
                        currentDateTime()
                )
        );

        List<ReferralTracking> referrals =
                offersDao.findReferralTrackingsByCampaignId(id);

        response.setTotalReferrals(
                (long) referrals.size()
        );

        response.setSuccessfulReferrals(
                referrals.stream()
                        .filter(redemption ->
                                redemption.getReferralStatus()
                                        == ReferralStatus.QUALIFIED
                                || redemption.getReferralStatus()
                                        == ReferralStatus.REWARDED
                        )
                        .count()
        );

        response.setTotalDiscountGiven(
                offersDao.findCampaignRedemptionsByCampaignId(id)
                        .stream()
                        .filter(redemption ->
                                redemption.getRedemptionStatus()
                                        == RedemptionStatus.SUCCESS
                        )
                        .map(CampaignRedemption::getDiscountAmount)
                        .reduce(BigDecimal.ZERO, BigDecimal::add)
        );

        return response;
    }

    @Override
    public void updatePromoCodeStatus(
            Long id,
            CampaignStatusRequestDTO request,
            String adminId) {

        validateAdmin(adminId);
        validateRequest(request);

        updateManualStatus(
                lockCampaignRegistry(CampaignType.PROMO_CODE, id),
                request,
                adminId
        );
    }

    @Override
    public void archivePromoCode(Long id, String adminId) {

        validateAdmin(adminId);

        CampaignCode campaign =
                lockCampaignRegistry(CampaignType.PROMO_CODE, id);

        Snapshot campaignDetails =
                getCampaignSnapshot(campaign);

        LocalDateTime currentTime = currentDateTime();

        if (offersDao.countOccupiedRedemptions(
                campaign.getCampaignId(),
                currentTime
        ) > offersDao.countSuccessfulRedemptions(
                campaign.getCampaignId()
        )) {

            throw new InvalidStatusException(
                    "Campaign has pending reservations"
            );
        }

        verifyUpdatedRows(
                offersDao.archivePromoCode(
                        id,
                        adminId,
                        currentTime
                )
        );

        saveStatusHistory(
                campaign.getCampaignId(),
                campaignDetails.status(),
                CampaignStatus.ARCHIVED,
                "Archived",
                adminId,
                currentTime
        );
    }

    @Override
    public PromoCodeSummaryDTO getPromoCodeSummary() {

        Map<String, Object> metrics =
                offersDao.getPromoCodeSummary(currentDateTime());

        PromoCodeSummaryDTO response =
                new PromoCodeSummaryDTO();

        response.setTotalPromoCodes(
                readLong(metrics, "total")
        );

        response.setActiveCodes(
                readLong(metrics, "active")
        );

        response.setInactiveCodes(
                readLong(metrics, "inactive")
        );

        response.setExpiredCodes(
                readLong(metrics, "expired")
        );

        response.setTotalRedemptions(
                readLong(metrics, "total_usage")
        );

        List<PromoCode> rows =
                offersDao.findAllPromoCodes();

        response.setMarketingCampaigns(
                rows.stream()
                        .filter(promoCode ->
                                promoCode.getCampaignType()
                                        == PromoCampaignType.MARKETING)
                        .count()
        );

        response.setReferralCampaigns(
                rows.stream()
                        .filter(promoCode ->
                                promoCode.getCampaignType()
                                        == PromoCampaignType.REFERRAL)
                        .count()
        );

        response.setTotalDiscountGiven(
                rows.stream()
                        .map(this::toPromoCode)
                        .map(PromoCodeResponseDTO::getTotalDiscountGiven)
                        .reduce(BigDecimal.ZERO, BigDecimal::add)
        );

        return response;
    }

    @Override
    public List<ReferralTrackingDTO> getReferrals(Long promoId) {

        PromoCode promo =
                requireRecord(offersDao.findPromoCodeById(promoId));

        Long id = findCampaignRegistry(
                CampaignType.PROMO_CODE,
                promoId
        ).getCampaignId();

        return offersDao.findReferralTrackingsByCampaignId(id)
                .stream()
                .map(referral -> {

                    ReferralTrackingDTO response =
                            new ReferralTrackingDTO();

                    BeanUtils.copyProperties(referral, response);

                    response.setCampaignName(
                            promo.getCampaignName()
                    );

                    response.setPromoCode(
                            promo.getPromoCode()
                    );

                    return response;
                })
                .toList();
    }

    @Override
    public PromoCodeResponseDTO validatePromoCode(
            PromoCodeRequestDTO requestDto) {

        if (requestDto.getPromoCode() == null
                || requestDto.getPromoCode().isBlank()) {

            throw new InvalidBookingException(
                    "Please enter a promo code"
            );
        }

        BigDecimal subtotal =
                requestDto.getTicketSubtotal();

        if (subtotal == null || subtotal.signum() <= 0) {

            throw new InvalidBookingException(
                    "Invalid ticket subtotal"
            );
        }

        PromoCodeResponseDTO response =
                new PromoCodeResponseDTO();

        String code =
                requestDto.getPromoCode()
                        .trim()
                        .toUpperCase();

        response.setPromoCode(code);
        response.setTicketSubtotal(subtotal);

        try {

            PromoCode promo =
                    promoCodeDao.getPromoCodeByCode(code);

            LocalDateTime now = LocalDateTime.now();

            if (promo.getCampaignStatus() != CampaignStatus.ACTIVE) {

                return invalidResponse(
                        response,
                        subtotal,
                        "This promo code is inactive"
                );
            }

            if (now.isBefore(promo.getValidFrom())
                    || now.isAfter(promo.getValidUntil())) {

                return invalidResponse(
                        response,
                        subtotal,
                        "This promo code has expired or is not yet valid"
                );
            }
            CampaignUsageLimit usageLimit = getUsageLimits(
                    findCampaignRegistry(
                            CampaignType.PROMO_CODE,
                            promo.getPromoCodeId()
                    ).getCampaignId()
            );
            
            if (usageLimit.getGlobalLimit() != null
                    && promo.getUsedCount() != null
                    && ((Number) promo.getUsedCount()).intValue()
                            >= usageLimit.getGlobalLimit()) {

                return invalidResponse(
                        response,
                        subtotal,
                        "Promo code usage limit has been reached"
                );
            }



            if (subtotal.compareTo(
                    usageLimit.getMinimumOrderValue()) < 0) {

                return invalidResponse(
                        response,
                        subtotal,
                        "Minimum purchase amount is ₹"
                        		+ usageLimit.getMinimumOrderValue()                );
            }

            BigDecimal discount;

            if (promo.getDiscountType() == DiscountType.PERCENTAGE) {

                discount = subtotal
                        .multiply(promo.getDiscountValue())
                        .divide(
                                new BigDecimal("100"),
                                2,
                                RoundingMode.HALF_UP
                        );

                if (usageLimit.getMaximumDiscount() != null
                        && discount.compareTo(usageLimit.getMaximumDiscount()) > 0) {

                    discount = usageLimit.getMaximumDiscount();
                }
                
            } else if (promo.getDiscountType() == DiscountType.FLAT_AMOUNT) {
                discount = promo.getDiscountValue();

            } else {

                return invalidResponse(
                        response,
                        subtotal,
                        "Unsupported promo discount type"
                );
            }

            if (discount.compareTo(subtotal) > 0) {
                discount = subtotal;
            }

            discount = discount.setScale(
                    2,
                    RoundingMode.HALF_UP
            );

            response.setValid(true);
            response.setMessage(
                    "Promo code applied successfully"
            );

            response.setDiscountAmount(discount);

            // Amount after discount, before GST and other fees
            response.setFinalAmount(
                    subtotal.subtract(discount)
            );

            return response;

        } catch (ResourceNotFoundException ex) {

            return invalidResponse(
                    response,
                    subtotal,
                    "Invalid promo code"
            );
        }
    }

    private PromoCodeResponseDTO invalidResponse(
            PromoCodeResponseDTO response,
            BigDecimal subtotal,
            String message) {

        response.setValid(false);
        response.setMessage(message);

        response.setDiscountAmount(
                BigDecimal.ZERO.setScale(2)
        );

        response.setFinalAmount(subtotal);

        return response;
    }

    @Override
    public PromoCodeResponseDTO applyPromoCode(
            String bookingId,
            PromoCodeRequestDTO requestDto) {

        if (bookingId == null || bookingId.isBlank()) {

            throw new InvalidBookingException(
                    "Booking ID is required"
            );
        }

        // Retrieve actual booking from database
        Booking booking =
                bookingDao.getBookingById(bookingId);

        if (!"PENDING".equalsIgnoreCase(
                booking.getBookingStatus())) {

            throw new InvalidBookingException(
                    "Promo code can only be applied to pending bookings"
            );
        }

        // Use the stored booking amount, not frontend subtotal
        BigDecimal subtotal =
                booking.getTotalAmount();

        PromoCodeRequestDTO validationRequest =
                new PromoCodeRequestDTO();

        validationRequest.setPromoCode(
                requestDto.getPromoCode()
        );

        validationRequest.setTicketSubtotal(subtotal);

        // Validate promo code and calculate discount
        PromoCodeResponseDTO response =
                validatePromoCode(validationRequest);

        if (!response.isValid()) {
            return response;
        }

        // Save promo code and discount against booking
        boolean updated =
                bookingDao.applyPromoCode(
                        bookingId,
                        response.getPromoCode(),
                        response.getDiscountValue()    
                        );

        if (!updated) {

            throw new InvalidBookingException(
                    "Unable to apply promo code to booking"
            );
        }

        return response;
    }
}
