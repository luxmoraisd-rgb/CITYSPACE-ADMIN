
import { useEffect, useRef, useState } from "react";

import {
  Badge,
  Box,
  Button,
  Card,
  Flex,
  Heading,
  HStack,
  Input,
  Text,
} from "@chakra-ui/react";

import { Search } from "lucide-react";

import Tables from "@/UIComponents/Table";

import {
  offerDiscountTypeOptions,
  offerSortOptions,
  offerStatusOptions,
} from "@/Components/Constants/discountOfferConstants";

import {
  buildOfferFilterParams,
} from "@/Components/Helpers/OffersHelpers/discountOfferHelpers";

const offerHeaders = [
  {
    label: "Offer",
    key: "name",
    render: (value, row) => (
      <Box minW="145px">
        <Text fontSize="sm" fontWeight="700" color="#344054">
          {value}
        </Text>

        <Text fontSize="xs" color="#84958d" whiteSpace="normal">
          {row.code}
        </Text>

        {/* {row.description ? (
          <Text fontSize="xs" color="#98a2b3" whiteSpace="normal">
            {row.description}
          </Text>
        ) : null} */}
      </Box>
    ),
  },
  {
    label: "Type",
    key: "type",
    render: (value) => (
      <Text
        fontSize="sm"
        fontWeight="medium"
        color={value === "Percentage" ? "#159568" : "#8750a3"}
      >
        {value}
      </Text>
    ),
  },
  {
    label: "Discount",
    key: "discount",
  },
  {
    label: "Valid Period",
    key: "validDate",
  },
  {
    label: "Status",
    key: "status",
    render: (value) => {
      const palette = {
        ACTIVE: "green",
        INACTIVE: "gray",
        SCHEDULED: "blue",
        EXPIRED: "red",
        PAUSED: "orange",
        COMPLETED: "purple",
        EXHAUSTED: "yellow",
        ARCHIVED: "gray",
      };

      return (
        <Badge
          colorPalette={palette[value] || "gray"}
          variant="subtle"
          borderRadius="full"
          px={3}
          py={1}
        >
          {value}
        </Badge>
      );
    },
  },
  {
    label: "Redemptions",
    key: "usage",
    render: (value, row) =>
      `${Number(value || 0).toLocaleString("en-IN")} / ${
        row.limit === "Unlimited"
          ? "Unlimited"
          : Number(row.limit || 0).toLocaleString("en-IN")
      }`,
  },
];


const selectStyle = {
  width: "100%",
  height: "40px",
  padding: "0 12px",
  border: "1px solid #e2e8f0",
  borderRadius: "8px",
  background: "#f9fafb",
  color: "#344054",
  fontSize: "13px",
  outline: "none",
};
const DiscountOfferList = ({
  offers = [],
  loading,
  pageInfo,
  onFilterChange,
}) => {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [discountType, setDiscountType] = useState("ALL");
  const [sort, setSort] = useState("createdAt:DESC");

  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return undefined;
    }

    const timer = setTimeout(() => {
      const params = buildOfferFilterParams({
        search,
        status,
        discountType,
        sort,
        page: 0,
        size: pageInfo?.size || 10,
      });

      onFilterChange(params);
    }, 350);

    return () => clearTimeout(timer);
  }, [
    search,
    status,
    discountType,
    sort,
    pageInfo?.size,
    onFilterChange,
  ]);


  const changePage = (nextPage) => {
    const params = buildOfferFilterParams({
      search,
      status,
      discountType,
      sort,
      page: nextPage,
      size: pageInfo?.size || 10,
    });

    onFilterChange(params);
  };

  return (
    <Card.Root
      bg="white"
      border="1px solid #e8edf3"
      borderRadius="xl"
      boxShadow="sm"
      minW="0"
    >
      <Card.Body p={{ base: 4, md: 5 }}>

        {/* HEADER */}

        <Box mb={5}>
          <Heading size="md" color="#172b4d">
            Discount Offers
          </Heading>

          <Text mt={1} fontSize="xs" color="#98a2b3">
            Search, filter and manage discount campaigns
          </Text>
        </Box>

        {/* SEARCH AND FILTERS */}

        <Flex
          width="100%"
          gap={3}
          mb={4}
          direction={{ base: "column", lg: "row" }}
          wrap="wrap"
        >
          {/* SEARCH */}

          <Box
            position="relative"
            flex="2"
            minW={{ base: "100%", lg: "190px" }}
          >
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
              placeholder="Search offer name or code..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              borderRadius="lg"
              bg="#f9fafb"
              fontSize="13px"
            />
          </Box>

          {/* STATUS FILTER */}

          <Box minW={{ base: "100%", sm: "145px" }} flex="1">
            <select
              style={selectStyle}
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              {offerStatusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </Box>

          {/* DISCOUNT TYPE FILTER */}

          <Box minW={{ base: "100%", sm: "155px" }} flex="1">
            <select
              style={selectStyle}
              value={discountType}
              onChange={(event) => setDiscountType(event.target.value)}
            >
              {offerDiscountTypeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </Box>

          {/* SORTING */}

          <Box minW={{ base: "100%", sm: "145px" }} flex="1">
            <select
              style={selectStyle}
              value={sort}
              onChange={(event) => setSort(event.target.value)}
            >
              {offerSortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </Box>
        </Flex>

        {/* OFFERS TABLE */}

        {loading ? (
          <Text textAlign="center" py={8} color="#758195">
            Loading discount offers...
          </Text>
        ) : offers.length > 0 ? (
          <Box width="100%" overflowX="auto">
            <Tables
              headers={offerHeaders}
              data={offers}
            />
          </Box>
        ) : (
          <Text textAlign="center" py={8} color="#758195">
            No discount offers found.
          </Text>
        )}

        {/* PAGINATION */}

        <Flex
          mt={4}
          justify="space-between"
          align="center"
          gap={3}
          wrap="wrap"
        >
          <Text fontSize="xs" color="#98a2b3">
            {pageInfo?.totalElements ?? offers.length} offer(s) found
          </Text>

          <HStack>
            <Button
              size="sm"
              variant="outline"
              disabled={!pageInfo?.hasPrevious || loading}
              onClick={() =>
                changePage(
                  Math.max(0, (pageInfo?.page || 0) - 1)
                )
              }
            >
              Previous
            </Button>

            <Text fontSize="xs" color="#667085">
              Page {(pageInfo?.page ?? 0) + 1} of{" "}
              {Math.max(pageInfo?.totalPages ?? 1, 1)}
            </Text>

            <Button
              size="sm"
              variant="outline"
              disabled={!pageInfo?.hasNext || loading}
              onClick={() =>
                changePage((pageInfo?.page || 0) + 1)
              }
            >
              Next
            </Button>
          </HStack>
        </Flex>

      </Card.Body>
    </Card.Root>
  );
};

export default DiscountOfferList;
