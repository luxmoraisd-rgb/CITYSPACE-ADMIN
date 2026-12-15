import { useEffect, useRef, useState } from "react";
import {
  Badge,
  Box,
  Card,
  Flex,
  Heading,
  Input,
  Text,
} from "@chakra-ui/react";
import { Search } from "lucide-react";

import Tables from "@/UIComponents/Table";
import { offerStatusOptions } from "@/Components/Constants/discountOfferConstants";

const couponHeaders = [
  { label: "Coupon Code", key: "code" },
  { label: "Name", key: "name" },
  { label: "Type", key: "type" },
  { label: "Discount", key: "discount" },
  { label: "Valid Until", key: "validUntil" },
  {
    label: "Status",
    key: "status",
    render: (value) => (
      <Badge
        colorPalette={
          value === "ACTIVE"
            ? "green"
            : value === "EXPIRED"
              ? "red"
              : "orange"
        }
        variant="subtle"
        borderRadius="full"
        px={3}
        py={1}
      >
        {value}
      </Badge>
    ),
  },
  {
    label: "Usage",
    key: "usage",
    render: (value, row) =>
      `${Number(value || 0).toLocaleString("en-IN")} / ${
        row.limit === "Unlimited"
          ? "Unlimited"
          : Number(row.limit || 0).toLocaleString("en-IN")
      }`,
  },
];

// // The old status tabs are now the options of the Status filter.
// const statusOptions = couponTabs.map((tab) => ({
//   value: tab.value,
//   label: tab.value === "ALL" ? "All Statuses" : tab.label,
// }));

const selectStyle = {
  width: "100%",
  height: "40px",
  padding: "0 12px",
  border: "1px solid #e2e8f0",
  borderRadius: "8px",
  background: "#f9fafb",
  color: "#344054",
  fontSize: "13px",
};

const CouponList = ({ coupons, loading, onFilterChange }) => {
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [searchCoupon, setSearchCoupon] = useState("");
  const [discountTypeFilter, setDiscountTypeFilter] = useState("ALL");

  const isFirstRender = useRef(true);

  // Call backend whenever filters change
  useEffect(() => {
    // Initial coupon fetch is already handled by useCoupons
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const timer = setTimeout(() => {
      const params = {};

      // Status filter
      if (statusFilter !== "ALL") {
        params.couponStatus = statusFilter.toLowerCase();
      }

      // Discount type filter
      if (discountTypeFilter !== "ALL") {
        params.discountType =
          discountTypeFilter === "FLAT_AMOUNT"
            ? "FIXED"
            : discountTypeFilter;
      }

      // Search filter
      if (searchCoupon.trim()) {
        params.search = searchCoupon.trim();
      }

      console.log("Coupon filters:", params);

      onFilterChange(params);
    }, 400);

    return () => clearTimeout(timer);
  }, [
    statusFilter,
    discountTypeFilter,
    searchCoupon,
    onFilterChange,
  ]);

  return (
    <Card.Root
      bg="white"
      border="1px solid #e8edf3"
      borderRadius="xl"
      boxShadow="sm"
      minW="0"
    >
      <Card.Body p={{ base: 4, md: 5 }}>
        <Box mb={5}>
          <Heading size="md" color="#172b4d">
            Coupon List
          </Heading>

          <Text mt={1} fontSize="xs" color="#98a2b3">
            Manage all your promotional coupons
          </Text>
        </Box>

        {/* Search + Status + Discount Type filters */}
        <Flex
          width="100%"
          gap={3}
          mb={5}
          direction={{ base: "column", md: "row" }}
        >
          <Box position="relative" flex="1" maxW={{ md: "350px" }}>
            <Box
              position="absolute"
              left={3}
              top="50%"
              transform="translateY(-50%)"
              color="#075d4b"
              zIndex={1}
              pointerEvents="none"
            >
              <Search size={16} />
            </Box>

            <Input
              pl={10}
              h="40px"
              placeholder="Search coupons..."
              value={searchCoupon}
              onChange={(event) =>
                setSearchCoupon(event.target.value)
              }
              borderRadius="lg"
              bg="#f9fafb"
              fontSize="13px"
            />
          </Box>

          <Box minW={{ base: "100%", md: "170px" }}>
            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
              style={selectStyle}
            >
              {offerStatusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </Box>

          <Box minW={{ base: "100%", md: "170px" }}>
            <select
              value={discountTypeFilter}
              onChange={(event) =>
                setDiscountTypeFilter(event.target.value)
              }
              style={selectStyle}
            >
              <option value="ALL">All Discount Types</option>
              <option value="PERCENTAGE">Percentage</option>
              <option value="FLAT_AMOUNT">Flat Amount</option>
            </select>
          </Box>
        </Flex>

        {/* Coupon Table */}
        {loading ? (
          <Text textAlign="center" py={8} color="#758195">
            Loading coupons...
          </Text>
        ) : (
          <Tables
            headers={couponHeaders}
            data={coupons}
          />
        )}
      </Card.Body>
    </Card.Root>
  );
};

export default CouponList;