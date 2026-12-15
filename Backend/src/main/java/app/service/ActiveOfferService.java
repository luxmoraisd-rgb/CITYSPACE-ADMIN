package app.service;

import app.dto.ActiveOfferRequest;
import app.dto.*;

public interface ActiveOfferService {
    ActiveOfferDashboardResponse dashboard(int days);
    ActiveOfferListResponse list(ActiveOfferRequest request);
}
