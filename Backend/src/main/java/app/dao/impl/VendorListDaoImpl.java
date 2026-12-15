package app.dao.impl;

import app.dto.VendorListRequest;
import app.dto.*;
import app.dao.VendorListDao;
import app.mapper.*;

import java.util.*;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.PropertySource;
import org.springframework.core.env.Environment;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
@PropertySource("classpath:sql.properties")
public class VendorListDaoImpl implements VendorListDao {

	@Autowired
	private NamedParameterJdbcTemplate db;

	@Autowired
	private Environment env;

	@Value("${admin.vendor-list.business-details:false}")
	private boolean business;

	private final VendorRowMapper vendorMapper = new VendorRowMapper();

	private final VendorCategoryRowMapper categoryMapper = new VendorCategoryRowMapper();

	private final VendorSummaryRowMapper summaryMapper = new VendorSummaryRowMapper();

	private String sql(String key) {
		return " " + env.getRequiredProperty("vendor.list." + key) + " ";
	}

	private String source() {
		return sql("from") + (business ? sql("join") : "");
	}

	private String filters() {
		return sql("search") + (business ? sql("extra") : "") + sql("filter");
	}

	@Override
	public VendorSummaryDto summary() {

		return db.queryForObject(sql("summary"), Map.of(), summaryMapper);
	}

	@Override
	public VendorFiltersDto options() {

		Set<String> categories = new TreeSet<>();
		Set<String> cities = new TreeSet<>();

		db.query(sql("options"), Map.of(), r -> {

			String category = r.getString("category_name");
			String city = r.getString("location");

			if (category != null && !category.isBlank()) {
				categories.add(category);
			}

			if (city != null && !city.isBlank()) {
				cities.add(city);
			}
		});

		return new VendorFiltersDto(categories, cities);
	}

	private Map<String, Object> params(VendorListRequest request) {

		String q = request.getSearch().toLowerCase(Locale.ROOT).replace("!", "!!").replace("%", "!%").replace("_",
				"!_");

		return Map.of("q", q.isEmpty() ? "" : "%" + q + "%", "status", request.getStatus(), "category",
				request.getCategory(), "city", request.getCity(), "size", request.getSize(), "offset",
				(long) request.getPage() * request.getSize());
	}

	@Override
	public long count(VendorListRequest request) {

		String query = sql("count") + source() + filters();

		return db.queryForObject(query, params(request), Long.class);
	}

	@Override
	public List<VendorItemDto> page(VendorListRequest request) {

		String order = sql("NEWEST".equals(request.getSort()) ? "newest" : "oldest");

		return read(params(request), filters() + order);
	}

	@Override
	public Optional<VendorItemDto> find(String vendorId) {

		return read(Map.of("id", vendorId), sql("byId")).stream().findFirst();
	}

	private List<VendorItemDto> read(Map<String, ?> params, String tail) {

		String query = sql("fields") + sql(business ? "business" : "basic") + source() + tail;

		List<VendorItemDto> items = db.query(query, params, vendorMapper);

		if (items.isEmpty()) {
			return items;
		}

		Map<String, List<VendorCategoryDto>> groups = new HashMap<>();

		for (VendorItemDto item : items) {
			groups.put(item.getVendorId(), item.getCategories());
		}

		db.query(sql("categories"), Map.of("ids", groups.keySet()), r -> {
			groups.get(r.getString("vendor_id")).add(categoryMapper.mapRow(r, 0));
		});

		return items;
	}
}