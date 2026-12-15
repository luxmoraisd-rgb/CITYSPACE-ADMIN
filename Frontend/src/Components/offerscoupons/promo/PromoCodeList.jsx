import { useEffect, useMemo, useRef, useState } from "react";
import {
  Box,
  Card,
  Flex,
  Input,
  Text,
} from "@chakra-ui/react";

import { Search } from "lucide-react";

import Tables from "@/UIComponents/Table";
import DateInput from "@/UIComponents/DateInput";
import Dropdown from "@/UIComponents/Dropdown";

import { promoHeaders } from "./promoCodeHeaders";
import { filterPromoCodes } from "@/Components/Helpers/OffersHelpers/promoCodeHelpers";
import {
  CAMPAIGN_FILTER_OPTIONS,
  STATUS_FILTER_OPTIONS,
} from "@/Components/Constants/promoCodeConstants";

const ALL_CAMPAIGNS = "All Campaign Type";
const ALL_STATUSES = "All Statuses";

export default function PromoCodeList({
  promoCodes = [],
  loading = false,
  onFiltersChange,
}) {
  const [searchValue, setSearchValue] = useState("");
  const [campaignFilter, setCampaignFilter] = useState(ALL_CAMPAIGNS);
  const [statusFilter, setStatusFilter] = useState(ALL_STATUSES);
  const [selectedDate, setSelectedDate] = useState("");

  // Keep the latest callback in a ref so the debounce timer is never
  // reset just because the parent re-rendered with a new function.
  const onFiltersChangeRef = useRef(onFiltersChange);

  useEffect(() => {
    onFiltersChangeRef.current = onFiltersChange;
  }, [onFiltersChange]);

  useEffect(() => {
    console.log("Selected Campaign:", campaignFilter);

console.log("Campaign API Value:",)
    const timer = setTimeout(() => {
onFiltersChangeRef.current?.({
  search: searchValue.trim(),
  promoCampaignType:
    campaignFilter === ALL_CAMPAIGNS
      ? "ALL"
      : campaignFilter,
  status:
    statusFilter === ALL_STATUSES
      ? "ALL"
      : statusFilter.toUpperCase(),
  startDate: selectedDate,
  endDate: selectedDate,
});
    }, 400);

    return () => clearTimeout(timer);
  }, [searchValue, campaignFilter, statusFilter, selectedDate]);

  const visiblePromoCodes = useMemo(() => {
    return filterPromoCodes(
      promoCodes,
      "",
      "All Promo Codes",
      ALL_CAMPAIGNS,
      selectedDate
    );
  }, [promoCodes, selectedDate]);

  return (
    <Card.Root
      bg="white"
      border="1px solid #e8edf3"
      borderRadius="xl"
      boxShadow="sm"
      minW="0"
    >
      <Card.Body p={{ base: 4, md: 5 }}>
        {/* SEARCH + FILTERS */}
        <Flex
          align="center"
          gap={3}
          mb={5}
          width="100%"
          wrap="wrap"
        >
          <Box position="relative" flex="1" minW="200px">
            <Box
              position="absolute"
              left={3}
              top="50%"
              transform="translateY(-50%)"
              color="#075d4b"
              zIndex={1}
              pointerEvents="none"
            >
              <Search size={17} />
            </Box>

            <Input
              pl={10}
              h="42px"
              placeholder="Search by promo code..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              borderRadius="lg"
              bg="#f9fafb"
              border="1px solid #e5e7eb"
              fontSize="xs"
              _placeholder={{ color: "#98a2b3" }}
              _hover={{ borderColor: "#c4bdf5" }}
              _focus={{
                bg: "white",
                boxShadow: "0 0 0 1px #075d4b",
              }}
            />
          </Box>

          <Box minW="150px">
            <Dropdown
              value={campaignFilter}
              onChange={setCampaignFilter}
              width="100%"
              options={CAMPAIGN_FILTER_OPTIONS}
            />
          </Box>

          <Box minW="150px">
            <Dropdown
              value={statusFilter}
              onChange={setStatusFilter}
              width="100%"
              options={STATUS_FILTER_OPTIONS}
            />
          </Box>

          <Box minW="160px">
            <DateInput
              value={selectedDate}
              onChange={setSelectedDate}
              showLabel={false}
            />
          </Box>
        </Flex>

        {/* TABLE */}
        <Box width="100%" overflowX="auto">
          {loading ? (
            <Text textAlign="center" color="#758195" py={8}>
              Loading promo codes...
            </Text>
          ) : (
            <Tables
              headers={promoHeaders}
              data={visiblePromoCodes}
            />
          )}
        </Box>
      </Card.Body>
    </Card.Root>
  );
}