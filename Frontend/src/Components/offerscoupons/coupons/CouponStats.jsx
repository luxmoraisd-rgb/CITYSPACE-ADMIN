
import { SimpleGrid, Card, Text, Heading, HStack } from "@chakra-ui/react";
import { ArrowUp, ArrowDown } from "lucide-react";

const CouponStats = ({ summary, loading }) => {
  const stats = [
    {
      title: "Total Coupons",
      value: summary.totalCoupons,
      percentage: summary.monthOverMonthGrowth,
      direction: Number(summary.monthOverMonthGrowth) >= 0 ? "up" : "down",
      subtitle: "vs last month",
    },
    {
      title: "Active Coupons",
      value: summary.activeCoupons,
      percentage: summary.activeCouponsPercentage,
      direction: "up",
      subtitle: "of total coupons",
    },
    {
      title: "Expired Coupons",
      value: summary.expiredCoupons,
      percentage: summary.expiredCouponPercentage,
      direction: "down",
      subtitle: "of total coupons",
    },
    {
      title: "Total Usage",
      value: summary.totalCouponUsage,
      percentage: null,
      direction: "up",
      subtitle: "Total coupon redemptions",
    },
  ];

  return (
    <SimpleGrid columns={{ base: 1, sm: 2, xl: 4 }} gap={4} mb={6}>
      {stats.map((stat, index) => {
        const isUp = stat.direction === "up";
        const TrendIcon = isUp ? ArrowUp : ArrowDown;

        return (
          <Card.Root
            key={stat.title}
            bg="white"
            border="1px solid #e8edf3"
            borderRadius="xl"
            boxShadow="sm"
            transition="all 0.3s ease"
            animation="fadeInUp 0.6s ease both"
            style={{
              animationDelay: `${index * 120}ms`,
            }}
            _hover={{
              transform: "translateY(-5px)",
              boxShadow: "0 12px 28px rgba(23, 60, 43, 0.10)",
              borderColor: "#b8d9c8",
            }}
          >
            <Card.Body p={5}>
              <Text fontSize="13px" color="#758195" fontWeight="medium">
                {stat.title}
              </Text>

              <Heading mt={2} size="xl" color="#172b4d">
                {loading
                  ? "..."
                  : Number(stat.value || 0).toLocaleString("en-IN")}
              </Heading>

              <HStack mt={3} gap={2}>
                {stat.percentage !== null && (
                  <HStack gap={1} color={isUp ? "#159568" : "#dc5555"}>
                    <TrendIcon size={15} />
                    <Text fontSize="xs" fontWeight="bold">
                      {Number(stat.percentage || 0).toFixed(2)}%
                    </Text>
                  </HStack>
                )}

                <Text fontSize="xs" color="#98a2b3">
                  {stat.subtitle}
                </Text>
              </HStack>
            </Card.Body>
          </Card.Root>
        );
      })}

      <style>
        {`
          @keyframes fadeInUp {
            from {
              opacity: 0;
              transform: translateY(18px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          @media (prefers-reduced-motion: reduce) {
            * {
              animation: none !important;
              transition: none !important;
            }
          }
        `}
      </style>
    </SimpleGrid>
  );
};

export default CouponStats;
