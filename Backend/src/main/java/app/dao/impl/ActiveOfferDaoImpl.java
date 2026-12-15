package app.dao.impl;

import app.dao.ActiveOfferDao;
import app.dto.*;
import app.mapper.*;
import java.util.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.env.Environment;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class ActiveOfferDaoImpl implements ActiveOfferDao {
    @Autowired
    private NamedParameterJdbcTemplate jdbc;
    @Autowired
    private Environment env;

    private final ActiveOfferRowMapper offers = new ActiveOfferRowMapper();
    private final ActiveOfferSummaryRowMapper summaryMapper = new ActiveOfferSummaryRowMapper();
    private final ActiveOfferChartRowMapper chart = new ActiveOfferChartRowMapper();

    private String sql(String key) {
        return env.getRequiredProperty("active.offers.base") + " "
                + env.getRequiredProperty("active.offers." + key);
    }

    @Override
    public ActiveOfferSummaryDto summary(Map<String,Object> p) {
        return jdbc.queryForObject(sql("summary"), p, summaryMapper);
    }

    @Override
    public List<ActiveOfferChartDto> types(Map<String,Object> p) {
        return jdbc.query(sql("types"), p, chart);
    }

    @Override
    public List<ActiveOfferChartDto> levels(Map<String,Object> p) {
        return jdbc.query(sql("levels"), p, chart);
    }

    @Override
    public List<ActiveOfferChartDto> top(Map<String,Object> p) {
        return jdbc.query(sql("top"), p, chart);
    }

    @Override
    public long count(Map<String,Object> p) {
        return jdbc.queryForObject(sql("count"), p, Long.class);
    }

    @Override
    public List<ActiveOfferResponse> page(Map<String,Object> p) {
        return jdbc.query(sql("page"), p, offers);
    }
}
