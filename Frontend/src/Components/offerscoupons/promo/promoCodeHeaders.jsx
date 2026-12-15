
import { Badge, Box, Text } from "@chakra-ui/react";

export const promoHeaders = [
  {
    label: "Code/Promo Name",
    key: "code",
    render: (value, row) => (
      <Box>
        <Text fontWeight="bold" color="#172b4d" fontSize="sm">
          {value}
        </Text>

        <Text fontSize="xs" color="#758195" whiteSpace="normal">
          {row.name}
        </Text>
      </Box>
    ),
  },
  {
    label: "Campaign Type",
    key: "campaignType",
    render: (value) => (
      <Text
        color={value === "Referral" ? "#8052a0" : "#3182ce"}
        fontWeight="medium"
        fontSize="sm"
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
    label: "Valid Date",
    key: "validDate",
  },
  {
    label: "Usage Limit",
    key: "usage",
  },
  {
    label: "Status",
    key: "status",
    render: (value) => (
      <Badge
        colorPalette={
          value === "Active"
            ? "green"
            : value === "Inactive" || value === "Expired"
              ? "red"
              : "purple"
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
];
