import {
  Card,
  Heading,
  HStack,
  SimpleGrid,
  Text,
} from "@chakra-ui/react";
import {
  BadgePercent,
  CircleDollarSign,
  ClipboardList,
  CheckCircle2,
} from "lucide-react";

const statConfig = [
  { key: "totalOffers", title: "Total Offers", icon: ClipboardList, color: "#5145cd" },
  { key: "percentageDiscounts", title: "Percentage Discounts", icon: BadgePercent, color: "#159568" },
  { key: "flatRateDiscounts", title: "Flat-Rate Discounts", icon: CircleDollarSign, color: "#8750a3" },
  { key: "activeOffers", title: "Active Offers", icon: CheckCircle2, color: "#159568" },
];

const DiscountOfferStats = ({ summary, loading }) => (
  <SimpleGrid columns={{ base: 1, sm: 2, xl: 4 }} gap={4} mb={6}>
    {statConfig.map((stat) => {
      const Icon = stat.icon;

      return (
        <Card.Root
          key={stat.key}
          bg="white"
          border="1px solid #e8edf3"
          borderRadius="xl"
          boxShadow="sm"
        >
          <Card.Body p={4}>
            <HStack justify="space-between" align="center">
              <Text fontSize="13px" color="#758195" fontWeight="medium">
                {stat.title}
              </Text>
              <Icon size={18} color={stat.color} />
            </HStack>
            <Heading mt={3} size="xl" color="#172b4d">
              {loading ? "..." : Number(summary?.[stat.key] ?? 0).toLocaleString("en-IN")}
            </Heading>
          </Card.Body>
        </Card.Root>
      );
    })}
  </SimpleGrid>
);

export default DiscountOfferStats;
