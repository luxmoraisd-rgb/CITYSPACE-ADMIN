import { memo, useCallback, useState } from "react";
import { Box, Grid, Heading, Text } from "@chakra-ui/react";

import DiscountOfferForm from "./DiscountOfferForm";
import DiscountOfferList from "./DiscountOfferList";
import DiscountOfferStats from "./DiscountOfferStats";

import { useDiscountOffers } from "@/Components/hooks/useDiscountOffers";
import {
  ADMIN_ID,
  initialOfferForm,
} from "@/Components/Constants/discountOfferConstants";
import {
  buildOfferPayload,
  getApiErrorMessage,
  validateOfferForm,
} from "@/Components/Helpers/OffersHelpers/discountOfferHelpers";

const MemoDiscountOfferList = memo(DiscountOfferList);
const MemoDiscountOfferStats = memo(DiscountOfferStats);

function DiscountOffers() {
  const {
    offers,
    summary,
    pageInfo,
    offersLoading,
    summaryLoading,
    formLoading,
    fetchOffers,
    createOffer,
  } = useDiscountOffers();

  const [form, setForm] = useState(initialOfferForm);
  const [feedback, setFeedback] = useState("");
  const [feedbackSuccess, setFeedbackSuccess] = useState(false);

  const updateForm = useCallback((field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }, []);

  const handleCreateOffer = useCallback(async (event) => {
    event.preventDefault();
    setFeedback("");

    const validationMessage = validateOfferForm(form);
    if (validationMessage) {
      setFeedbackSuccess(false);
      setFeedback(validationMessage);
      return;
    }

    try {
      const payload = buildOfferPayload(form);
      const response = await createOffer(payload, ADMIN_ID);

      setFeedbackSuccess(true);
      setFeedback(response?.message || "Discount offer created successfully.");
      setForm(initialOfferForm);
    } catch (error) {
      setFeedbackSuccess(false);
      setFeedback(getApiErrorMessage(error, "Failed to create discount offer."));
    }
  }, [form, createOffer]);

  return (
    <>
      <Box mb={6}>
        <Heading size="lg" color="#172b4d">Discount Offers</Heading>
        <Text mt={2} color="#758195" fontSize="13px">
          Create, manage and track discount campaigns for events.
        </Text>
      </Box>

      <MemoDiscountOfferStats summary={summary} loading={summaryLoading} />

      <Grid
        templateColumns={{
          base: "minmax(0, 1fr)",
          xl: "minmax(0, 65fr) minmax(0, 35fr)",
        }}
        gap={5}
        alignItems="start"
        width="100%"
      >
        <MemoDiscountOfferList
          offers={offers}
          loading={offersLoading}
          pageInfo={pageInfo}
          onFilterChange={fetchOffers}
        />

        <DiscountOfferForm
          form={form}
          formLoading={formLoading}
          feedback={feedback}
          feedbackSuccess={feedbackSuccess}
          updateForm={updateForm}
          onSubmit={handleCreateOffer}
        />
      </Grid>
    </>
  );
}

export default DiscountOffers;
