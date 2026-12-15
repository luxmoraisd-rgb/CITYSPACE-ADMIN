
import { memo, useCallback, useState } from "react";

import { Box, Grid, Heading, Text } from "@chakra-ui/react";

import CouponForm from "./CouponForm";
import CouponList from "./CouponList";
import CouponStats from "./CouponStats";

import {
  validateCouponForm,
} from "@/Components/Helpers/OffersHelpers/couponHelpers";

import {
  initialForm,
} from "@/Components/Constants/couponConstants";

import { useCoupons } from "@/Components/hooks/useCoupons";

import SuccessPopup from "@/UIComponents/SuccessPopup";
import ErrorPopup from "@/UIComponents/ErrorPopup";
import Loader from "@/UIComponents/Loader";

const MemoCouponList = memo(CouponList);
const MemoCouponStats = memo(CouponStats);

function CouponsManagement() {
  const {
    coupons,
    summary,
    couponsLoading,
    summaryLoading,
    codeLoading,
    formLoading,
    fetchCoupons,
    generateCouponCode,
    checkCouponCode,
    createCoupon,
  } = useCoupons();

  const [form, setForm] = useState(initialForm);
  const [codeMode, setCodeMode] = useState("Custom Code");

  const [successOpen, setSuccessOpen] = useState(false);
  const [errorOpen, setErrorOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [feedback, setFeedback] = useState("");
  const [feedbackSuccess, setFeedbackSuccess] = useState(false);

  // Section-level loader
  const isLoading =
    couponsLoading ||
    summaryLoading ||
    formLoading;

  // Update form fields
  const updateForm = useCallback((field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }, []);

  // Feedback message
  const showFeedback = useCallback((message, success = false) => {
    setFeedback(message);
    setFeedbackSuccess(success);
  }, []);

  // Generate coupon code
  const handleGenerateCode = useCallback(async () => {
    try {
      showFeedback("");

      const response = await generateCouponCode();

      const generatedCode =
        typeof response === "string"
          ? response
          : response?.couponCode ||
            response?.code ||
            response?.data?.couponCode ||
            response?.data?.code;

      if (!generatedCode) {
        throw new Error("Unable to generate coupon code.");
      }

      updateForm("couponCode", generatedCode);

      showFeedback("Coupon code generated successfully.", true);
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          error.message ||
          "Failed to generate coupon code."
      );

      setErrorOpen(true);
    }
  }, [generateCouponCode, updateForm, showFeedback]);

  // Check coupon code
  const handleCheckCode = useCallback(async () => {
    const couponCode = form.couponCode?.trim();

    if (!couponCode) {
      setErrorMessage("Please enter a coupon code.");
      setErrorOpen(true);
      return;
    }

    try {
      showFeedback("");

      const response = await checkCouponCode(couponCode);

      const isAvailable =
        response?.available ??
        response?.isAvailable ??
        response?.valid ??
        response?.data?.available;

      if (isAvailable === true) {
        showFeedback("Coupon code is available.", true);
      } else if (isAvailable === false) {
        showFeedback("Coupon code already exists.", false);
      } else {
        showFeedback(
          response?.message || "Coupon code checked successfully.",
          true
        );
      }
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          error.message ||
          "Failed to check coupon code."
      );

      setErrorOpen(true);
    }
  }, [form.couponCode, checkCouponCode, showFeedback]);

  // Create coupon
  const handleCreateCoupon = useCallback(
    async (event) => {
      event.preventDefault();

      const validationMessage = validateCouponForm(form);

      if (validationMessage) {
        setErrorMessage(validationMessage);
        setErrorOpen(true);
        return;
      }

      const payload = {
        couponType:
          codeMode === "Custom Code"
            ? "CUSTOM"
            : "AUTO_GENERATED",

        couponCode: form.couponCode.trim().toUpperCase(),
        couponName: form.couponName.trim(),
        companyName: form.companyName.trim(),

        discountType:
          form.discountType === "Percentage"
            ? "PERCENTAGE"
            : "FLAT_AMOUNT",

        discountValue: Number(form.discountValue),

        validFrom: `${form.validFrom}T00:00:00`,
        validUntil: `${form.validUntil}T23:59:59`,

        usageLimit: form.usageLimit
          ? Number(form.usageLimit)
          : null,

        applicability: form.applicability,
        couponStatus: form.couponStatus,
      };

      try {
        showFeedback("");

        await createCoupon(payload);

        setErrorOpen(false);
        setSuccessOpen(true);

        setForm(initialForm);
        setCodeMode("Custom Code");

        showFeedback("");
      } catch (error) {
        const validationErrors = error.response?.data?.errors;

        const message = Array.isArray(validationErrors)
          ? validationErrors
              .map((item) => item.defaultMessage || item.message)
              .filter(Boolean)
              .join(", ")
          : validationErrors &&
              typeof validationErrors === "object"
            ? Object.values(validationErrors)
                .filter(Boolean)
                .join(", ")
            : null;

        setErrorMessage(
          message ||
            error.response?.data?.message ||
            error.response?.data?.error ||
            error.message ||
            "Failed to create coupon."
        );

        setErrorOpen(true);
      }
    },
    [form, codeMode, createCoupon, showFeedback]
  );

return (
  <>
    <Box
      p={6}
      position="relative"
      minH="calc(100vh - 80px)"
      width="100%"
    >
      {/* Page Header */}
      <Box mb={6}>
        <Heading size="lg" color="#101828" fontWeight="700" mb={2}>
          Coupon Management
        </Heading>

        <Text fontSize="sm" color="#667085">
          Create, manage and track your promotional coupons.
        </Text>
      </Box>

      {/* Coupon Statistics */}
      <MemoCouponStats summary={summary} />

      {/* Coupon List and Form */}
      <Grid
        templateColumns={{
          base: "1fr",
          xl: "1.5fr 1fr",
        }}
        gap={6}
        mt={6}
        alignItems="start"
      >
        <MemoCouponList
          coupons={coupons}
          loading={couponsLoading}
          fetchCoupons={fetchCoupons}
        />

        <CouponForm
          form={form}
          updateForm={updateForm}
          codeMode={codeMode}
          setCodeMode={setCodeMode}
          onGenerateCode={handleGenerateCode}
          onCheckCode={handleCheckCode}
          onSubmit={handleCreateCoupon}
          codeLoading={codeLoading}
          formLoading={formLoading}
          feedback={feedback}
          feedbackSuccess={feedbackSuccess}
        />
      </Grid>

      {/* Success Popup */}
      <SuccessPopup
        open={successOpen}
        onClose={() => setSuccessOpen(false)}
        title="Coupon Created Successfully!"
        message="Your coupon has been created successfully."
      />

      {/* Error Popup */}
      <ErrorPopup
        open={errorOpen}
        onClose={() => setErrorOpen(false)}
        message={errorMessage}
        autoCloseMs={0}
      />
    </Box>

    {/* Loader outside page container */}
    <Loader open={isLoading} />
  </>
);
}

export default CouponsManagement;
