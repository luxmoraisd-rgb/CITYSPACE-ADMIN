package app.dto;

import java.time.LocalDateTime;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class VendorItemDto {

    private String vendorId;
    private String vendorName;
    private String username;
    private String contactName;
    private String email;
    private String countryCode;
    private String mobileNumber;
    private String city;
    private String status;
    private LocalDateTime joinedAt;
    private List<VendorCategoryDto> categories;
}
