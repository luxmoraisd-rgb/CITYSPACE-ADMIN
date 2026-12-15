package app.entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "store_registration")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class StoreRegistration {

    @Column(name = "category_id", length = 50)
    private String categoryId;

    @Id
    @Column(name = "vendor_id", nullable = false, length = 50)
    private String vendorId;

    @Column(name = "first_name", length = 100)
    private String firstName;

    @Column(name = "last_name", length = 100)
    private String lastName;

    @Column(name = "phone_number", length = 30)
    private String phoneNumber;

    @Column(name = "email", length = 150)
    private String email;

    @Column(name = "store_name", length = 200)
    private String storeName;

    @Column(name = "business_type", length = 100)
    private String businessType;

    @Column(name = "store_description", length = 2000)
    private String storeDescription;

    @Column(name = "store_category", length = 100)
    private String storeCategory;

    @Column(name = "main_category", length = 100)
    private String mainCategory;

    @Column(name = "order_processing_time", length = 100)
    private String orderProcessingTime;

    @Column(name = "return_policy", length = 1000)
    private String returnPolicy;

    @Column(name = "return_window", length = 100)
    private String returnWindow;

    @Column(name = "cancellation_policy", length = 1000)
    private String cancellationPolicy;

    @Column(name = "gift_wrapping", length = 100)
    private String giftWrapping;

    @Column(name = "street_address", length = 500)
    private String streetAddress;

    @Column(name = "address_type", length = 50)
    private String addressType;

    @Column(name = "city", length = 100)
    private String city;

    @Column(name = "area", length = 150)
    private String area;

    @Column(name = "state", length = 100)
    private String state;

    @Column(name = "postal_code", length = 20)
    private String postalCode;

    @Column(name = "latitude", precision = 10, scale = 7)
    private BigDecimal latitude;

    @Column(name = "longitude", precision = 10, scale = 7)
    private BigDecimal longitude;

    @Column(name = "store_logo", length = 500)
    private String storeLogo;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}
