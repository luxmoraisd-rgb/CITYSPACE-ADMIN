import React, { useState } from "react";
import {
  Badge,
  Box,
  Card,
  Flex,
  Heading,
  HStack,
  SimpleGrid,
  Text,
} from "@chakra-ui/react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

import "../../style/Analytics.css";
import Pagination, {
  DEFAULT_ROWS_PER_PAGE,
} from "@/UIComponents/Pagination";
import Tables from "@/UIComponents/Table";

import { currencyFormatter, numberFormatter, percentFormatter,  formatRangeLabel,
  getCampaignTypeMeta,
  getDiscountTypeMeta,
  getStatusMeta,
 } from "@/Components/Helpers/OffersHelpers/analyticsHelpers";
import useAnalytics from "@/Components/hooks/useAnalytics";


export default function OfferAnalytics() {
  const { metrics, campaigns, range, loading, error, refetch } = useAnalytics();

  const [selectedMetric, setSelectedMetric] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const rowsPerPage = DEFAULT_ROWS_PER_PAGE;
  const totalPages = Math.max(1, Math.ceil(campaigns.length / rowsPerPage));
  const page = Math.min(currentPage, totalPages);

  const paginatedCampaigns = campaigns.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage
  );

  const maxConversionRate = campaigns.reduce(
    (maximum, c) => Math.max(maximum, c.conversionRate || 0),
    0
  );

  function toggleMetric(label) {
    setSelectedMetric((current) => (current === label ? null : label));
  }

  const badge = (meta) => (
    <Badge
      colorPalette={meta.color}
      variant="subtle"
      borderRadius="md"
      px={2}
      py={1}
    >
      {meta.label}
    </Badge>
  );

  const campaignHeaders = [
    { label: "Campaign", key: "name" },
    {
      label: "Campaign Type",
      key: "campaignType",
      render: (value) => badge(getCampaignTypeMeta(value)),
    },
    {
      label: "Discount",
      key: "discountType",
      render: (value) => badge(getDiscountTypeMeta(value)),
    },
    {
      label: "Views",
      key: "views",
      render: (value) => numberFormatter.format(value),
    },
    {
      label: "Redemptions",
      key: "redemptions",
      render: (value) => numberFormatter.format(value),
    },
    {
      label: "Discount Given",
      key: "discount",
      render: (value) => currencyFormatter.format(value),
    },
    {
      label: "Conversion",
      key: "conversionRate",
      render: (value) => {
        const barWidth =
          value == null || maxConversionRate === 0
            ? 0
            : Math.min(100, (value / maxConversionRate) * 100);

        return (
          <div className="analytics-conversion">
            <span className="conversion-bar" aria-hidden="true">
              <span style={{ width: `${barWidth}%` }} />
            </span>
            <span>
              {value == null ? "" : `${percentFormatter.format(value)}%`}
            </span>
          </div>
        );
      },
    },
    {
      label: "Status",
      key: "status",
      render: (value) => badge(getStatusMeta(value)),
    },
  ];

  return (
    <section
      className="analytics"
      id="offer-analytics"
      aria-labelledby="analytics-title"
    >
      <header className="analytics-header">
        <h3 id="analytics-title">Offer Analytics</h3>
        <p>Overview of campaigns · {formatRangeLabel(range)}</p>
      </header>

      {error && (
        <Flex
          mb={5}
          p={3}
          borderRadius="lg"
          bg="#fef2f2"
          color="#b91c1c"
          justify="space-between"
          align="center"
          fontSize="14px"
        >
          <Text>{error}</Text>
          <Text as="button" fontWeight="600" onClick={refetch}>
            Retry
          </Text>
        </Flex>
      )}

      <SimpleGrid columns={{ base: 1, sm: 2, xl: 4 }} gap={5} mb={8}>
        {metrics.map((metric) => {
          const IconComponent = metric.icon;
          const isSelected = selectedMetric === metric.label;
          const trend =
            metric.change > 0 ? "up" : metric.change < 0 ? "down" : "down";
          const trendStyle = {
            up: { bg: "#ecfdf5", color: "#059669", Icon: TrendingUp },
            down: { bg: "#fef2f2", color: "#dc2626", Icon: TrendingDown },
            flat: { bg: "#f1f5f9", color: "#64748b", Icon: Minus },
          }[trend];
          const TrendIcon = trendStyle.Icon;

          return (
            <Card.Root
              key={metric.label}
              position="relative"
              overflow="hidden"
              bg={
                isSelected
                  ? "linear-gradient(180deg, #f6fdf9 0%, #ffffff 100%)"
                  : "white"
              }
              border="1px solid"
              borderColor={isSelected ? "#08735d" : "#e2e8f0"}
              borderRadius="2xl"
              boxShadow={
                isSelected
                  ? "0 12px 24px -6px rgba(8, 115, 93, 0.16)"
                  : "0 2px 10px -2px rgba(15, 23, 42, 0.04)"
              }
              transition="all 0.25s cubic-bezier(0.4, 0, 0.2, 1)"
              cursor="pointer"
              opacity={loading ? 0.6 : 1}
              onClick={() => toggleMetric(metric.label)}
              _hover={{
                transform: "translateY(-4px)",
                borderColor: isSelected ? "#08735d" : "#cbd5e1",
                boxShadow: "0 16px 32px -8px rgba(15, 23, 42, 0.10)",
              }}
            >
              <Box
                position="absolute"
                top={0}
                left={0}
                right={0}
                h="3px"
                bg={metric.accentColor}
                opacity={isSelected ? 1 : 0}
                transition="opacity 0.25s ease"
              />

              <Card.Body p={5}>
                <Flex justify="space-between" align="center" mb={3}>
                  <Text
                    fontSize="13px"
                    fontWeight="600"
                    color="#64748b"
                    letterSpacing="0.01em"
                  >
                    {metric.label}
                  </Text>

                  <Flex
                    align="center"
                    justify="center"
                    w="38px"
                    h="38px"
                    borderRadius="xl"
                    bg={metric.iconBg}
                    color={metric.accentColor}
                  >
                    <IconComponent size={19} strokeWidth={2.2} />
                  </Flex>
                </Flex>

                <Heading
                  fontSize="28px"
                  fontWeight="700"
                  color="#0f172a"
                  letterSpacing="-0.025em"
                  lineHeight="1.2"
                  mb={3}
                >
                  {metric.currency
                    ? currencyFormatter.format(metric.value)
                    : numberFormatter.format(metric.value)}
                </Heading>

                <HStack gap={2} align="center" minH="22px">
                  {metric.hasTrend && (
                    <HStack
                      gap={1}
                      px={2}
                      py={0.5}
                      borderRadius="full"
                      bg={trendStyle.bg}
                      color={trendStyle.color}
                      fontSize="12px"
                      fontWeight="600"
                    >
                      <TrendIcon size={13} strokeWidth={2.5} />
                      <Text>
                        {percentFormatter.format(Math.abs(metric.change))}%
                      </Text>
                    </HStack>
                  )}

                  {metric.subtext && (
                    <Text fontSize="12px" color="#94a3b8" fontWeight="500">
                      {metric.subtext}
                    </Text>
                  )}
                </HStack>
              </Card.Body>
            </Card.Root>
          );
        })}
      </SimpleGrid>

      <h2 className="campaign-heading">Campaign Performance</h2>

      {loading && campaigns.length === 0 ? (
        <Text color="#64748b" py={6}>Loading campaigns…</Text>
      ) : campaigns.length === 0 && !error ? (
        <Text color="#64748b" py={6}>
          No campaign activity in this period.
        </Text>
      ) : (
        <>
          <Tables headers={campaignHeaders} data={paginatedCampaigns} />
          <Pagination
            currentPage={page}
            totalItems={campaigns.length}
            rowsPerPage={rowsPerPage}
            onPageChange={setCurrentPage}
          />
        </>
      )}
    </section>
  );
}