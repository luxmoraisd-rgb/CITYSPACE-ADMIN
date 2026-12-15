
import { PROMO_CODE_STATS_CONFIG } from "@/Components/Constants/promoCodeConstants";
import {
  Card,
  Heading,
  SimpleGrid,
  Text,
} from "@chakra-ui/react";


export default function PromoCodeStats({ summary = {} }) {
  return (
    <SimpleGrid columns={{ base: 1, sm: 2, xl: 4 }} gap={4} mb={6}>
      {PROMO_CODE_STATS_CONFIG.map((stat) => (
        <Card.Root
          key={stat.key}
          bg="white"
          border="1px solid #e8edf3"
          borderRadius="xl"
          boxShadow="sm"
          transition="all 0.3s ease"
          _hover={{
            transform: "translateY(-5px)",
            boxShadow: "0 12px 28px rgba(23, 60, 43, 0.10)",
            borderColor: "#b8d9c8",
          }}
        >
          <Card.Body p={5}>
            <Text fontSize="13px" color={stat.color} fontWeight="medium">
              {stat.title}
            </Text>

            <Heading mt={2} size="xl" color="#172b4d">
              {Number(summary[stat.key] || 0).toLocaleString("en-IN")}
            </Heading>
          </Card.Body>
        </Card.Root>
      ))}
    </SimpleGrid>
  );
}
