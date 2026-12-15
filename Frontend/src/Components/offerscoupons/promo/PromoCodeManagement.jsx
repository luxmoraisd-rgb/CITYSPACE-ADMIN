import {
  Box,
  Grid,
  Heading,
  Text,
} from "@chakra-ui/react";


import PromoCodeStats from "./PromoCodeStats";
import PromoCodeList from "./PromoCodeList";
import PromoCodeForm from "./PromoCodeForm";
import usePromoCodes from "@/Components/hooks/usePromoCodes";

export default function PromoCodeManagement() {
  const {
    promoCodes,
    summary,
    loading,
    saving,
    error,
    createPromoCode,
    setFilters,
  } = usePromoCodes();

  const handleCreatePromoCode = async (payload) => {
    return await createPromoCode(payload);
  };

  return (
    <>
      <Box mb={6}>
        <Heading size="lg" color="#172b4d">
          Promo Code
        </Heading>

        <Text mt={2} color="#758195" fontSize="13px">
          Create and manage codes for marketing campaigns referral
          program and special code
        </Text>
      </Box>

      {/* PROMO CODE STATISTICS */}
      <PromoCodeStats summary={summary} />

      {/* API ERROR */}
      {error && (
        <Box
          mb={4}
          p={3}
          borderRadius="lg"
          bg="#fff1f1"
          border="1px solid #f5caca"
        >
          <Text fontSize="sm" color="#d34e5b">
            {error}
          </Text>
        </Box>
      )}

      {/* MAIN LAYOUT */}
      <Grid
        templateColumns={{
          base: "1fr",
          xl: "minmax(0, 65fr) minmax(340px, 35fr)",
        }}
        gap={5}
        alignItems="start"
        width="100%"
      >
        {/* LEFT: PROMO CODE TABLE */}
        <PromoCodeList
          promoCodes={promoCodes}
          loading={loading}
          onFiltersChange={setFilters}
        />

        {/* RIGHT: CREATE PROMO CODE FORM */}
        <PromoCodeForm
          onSubmit={handleCreatePromoCode}
          saving={saving}
        />
      </Grid>
    </>
  );
}