package app.service.impl;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.Collections;
import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;

import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;
import jakarta.validation.Validator;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.ConstraintViolationException;

import app.dao.OffersDao;
import app.dto.*;
import app.entity.*;
import app.util.*;
import app.service.OffersService.BookingGateway;
import app.service.OffersService.BookingSnapshot;
import app.exception.GlobalExceptionHandler.*;

import app.service.OfferValidityService;

@Service
@Validated
@Transactional(isolation = Isolation.READ_COMMITTED)
public class OfferValidityServiceImpl extends CampaignServiceSupport implements OfferValidityService {

    public OfferValidityServiceImpl(OffersDao offersDao, Validator validator,
            ObjectProvider<BookingGateway> gatewayProvider) {
        super(offersDao, validator, gatewayProvider);
    }

    private LocalDateTime readDateTime(Object value) {
        if (value instanceof LocalDateTime dateValue) {
            return dateValue;
        }
        if (value instanceof java.sql.Timestamp dateValue) {
            return dateValue.toLocalDateTime();
        }
        return value == null ? null : LocalDateTime.parse(value.toString().replace(' ', 'T'));
    }

    @Override
    public List<ValidityResponseDTO> getValidityCampaigns(CampaignFilterDTO filter) {
        validateFilter(filter);
        LocalDateTime currentTime = currentDateTime();
        return offersDao.findValidityCampaigns(filter.getCampaignType(), filter.getStatus(), filter.getFromDate(), filter.getToDate(),
                filter.getPage(), filter.getSize()).stream().map(result -> {
                    ValidityResponseDTO response = new ValidityResponseDTO();
                    response.setCampaignId(readLong(result, "campaign_id"));
                    response.setCampaignName((String) result.get("campaign_name"));
                    response.setCampaignType(CampaignType.valueOf(result.get("campaign_type").toString()));
                    response.setDiscountType(DiscountType.valueOf(result.get("discount_type").toString()));
                    response.setCampaignStatus(CampaignStatus.valueOf(result.get("status").toString()));
                    response.setValidFrom(readDateTime(result.get("valid_from")));
                    response.setValidUntil(readDateTime(result.get("valid_until")));
                    response.setCreatedAt(readDateTime(result.get("created_at")));
                    Object enabled = result.get("enabled");
                    response.setEnabled(Boolean.TRUE.equals(enabled) || (enabled instanceof Number n && n.intValue() != 0));
                    response.setExpired(!response.getValidUntil().isAfter(currentTime));
                    response.setScheduled(response.getValidFrom().isAfter(currentTime));
                    response.setRemainingDays(
                            Math.max(0, java.time.temporal.ChronoUnit.DAYS.between(currentTime, response.getValidUntil())));
                    return response;
                }).toList();
    }

    @Override
    public ValiditySummaryDTO getValiditySummary() {
        Map<String, Long> counts = new HashMap<>();
        for (Map<String, Object> result : offersDao.getValiditySummary()) {
            counts.put(result.get("status").toString(), readLong(result, "total"));
        }
        ValiditySummaryDTO response = new ValiditySummaryDTO();
        response.setTotalCampaigns(counts.values().stream().mapToLong(Long::longValue).sum());
        response.setActiveCampaigns(counts.getOrDefault("ACTIVE", 0L));
        response.setInactiveCampaigns(counts.getOrDefault("INACTIVE", 0L));
        response.setScheduledCampaigns(counts.getOrDefault("SCHEDULED", 0L));
        response.setExpiredCampaigns(counts.getOrDefault("EXPIRED", 0L));
        response.setPausedCampaigns(counts.getOrDefault("PAUSED", 0L));
        response.setCompletedCampaigns(counts.getOrDefault("COMPLETED", 0L));
        response.setExhaustedCampaigns(counts.getOrDefault("EXHAUSTED", 0L));
        return response;
    }

    @Override
    public void updateValidity(CampaignType type, Long referenceId, ValidityRequestDTO request, String adminId) {
        validateAdmin(adminId);
        validateRequest(request);
        CampaignCode campaign = lockCampaignRegistry(type, referenceId);
        Snapshot campaignDetails = getCampaignSnapshot(campaign);
        LocalDateTime currentTime = currentDateTime();
        if (Set.of(CampaignStatus.ARCHIVED, CampaignStatus.COMPLETED).contains(campaignDetails.status())) {
            throw new InvalidStatusException("Campaign is closed");
        }
        int rows = switch (type) {
        case COUPON ->
            offersDao.updateCouponValidity(referenceId, request.getValidFrom(), request.getValidUntil(), adminId, currentTime);
        case DISCOUNT_OFFER -> offersDao.updateDiscountOfferValidity(referenceId, request.getValidFrom(),
                request.getValidUntil(), adminId, currentTime);
        case PROMO_CODE ->
            offersDao.updatePromoCodeValidity(referenceId, request.getValidFrom(), request.getValidUntil(), adminId, currentTime);
        };
        verifyUpdatedRows(rows);
        CampaignStatus next = calculateAutomaticStatus(campaignDetails.status(), campaignDetails.enabled(), request.getValidFrom(), request.getValidUntil(), currentTime);
        saveCampaignStatus(campaign, campaignDetails.status(), next, campaignDetails.enabled(), "Validity updated", adminId, currentTime);
    }

    // Recalculate validity without overriding manually paused or disabled campaigns.
    @Override
    public int refreshValidity() {
        // Scan stable reference IDs, lock registry before campaign row, then record
        // audit history.
        List<CampaignCode> campaigns = new ArrayList<>();
        for (Coupon entity : offersDao.findAllCoupons()) {
            offersDao.findCampaignByReference(CampaignType.COUPON, entity.getCouponId()).ifPresent(campaigns::add);
        }
        for (DiscountOffer entity : offersDao.findAllDiscountOffers()) {
            offersDao.findCampaignByReference(CampaignType.DISCOUNT_OFFER, entity.getOfferId()).ifPresent(campaigns::add);
        }
        for (PromoCode entity : offersDao.findAllPromoCodes()) {
            offersDao.findCampaignByReference(CampaignType.PROMO_CODE, entity.getPromoCodeId()).ifPresent(campaigns::add);
        }
        campaigns.sort(Comparator.comparing(CampaignCode::getCampaignId));
        int count = 0;
        for (CampaignCode campaignEntry : campaigns) {
            CampaignCode campaign = requireRecord(offersDao.lockCampaign(campaignEntry.getCampaignId()));
            Snapshot campaignDetails = getCampaignSnapshot(campaign);
            LocalDateTime currentTime = currentDateTime();
            CampaignStatus next = calculateAutomaticStatus(campaignDetails.status(), campaignDetails.enabled(), campaignDetails.from(), campaignDetails.until(), currentTime);
            if (next != campaignDetails.status()) {
                saveCampaignStatus(campaign, campaignDetails.status(), next, campaignDetails.enabled(), "Automatic validity update", "SYSTEM", currentTime);
                count++;
            }
        }
        return count;
    }

    @Override
    public List<CampaignStatusHistoryDTO> getStatusHistory(Long campaignId) {
        requireRecord(offersDao.findCampaignCodeById(campaignId));
        return offersDao.findCampaignStatusHistorysByCampaignId(campaignId).stream().map(statusHistory -> {
            CampaignStatusHistoryDTO response = new CampaignStatusHistoryDTO();
            BeanUtils.copyProperties(statusHistory, response);
            return response;
        }).toList();
    }
}
