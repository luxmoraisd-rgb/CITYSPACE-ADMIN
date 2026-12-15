package app.dao;

import app.dto.*;
import java.util.*;

public interface ActiveOfferDao {
    ActiveOfferSummaryDto summary(Map<String,Object> params);
    List<ActiveOfferChartDto> types(Map<String,Object> params);
    List<ActiveOfferChartDto> levels(Map<String,Object> params);
    List<ActiveOfferChartDto> top(Map<String,Object> params);
    long count(Map<String,Object> params);
    List<ActiveOfferResponse> page(Map<String,Object> params);
}
