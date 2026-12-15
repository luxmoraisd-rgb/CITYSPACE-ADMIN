import { useState } from "react";
import {
  Box,
  Button,
  Card,
  Flex,
  Heading,
  HStack,
  RadioGroup,
  SimpleGrid,
  Text,
} from "@chakra-ui/react";
import { Plus } from "lucide-react";
import TextInput from "@/UIComponents/TextInput";
import DateInput from "@/UIComponents/DateInput";
import DiscountTypeSelector from "@/UIComponents/DiscountTypeSelector";
import { INITIAL_PROMO_FORM } from "@/Components/Constants/promoCodeConstants";
import { getPromoCodePayload } from "@/Components/Helpers/OffersHelpers/promoCodeHelpers";

export default function PromoCodeForm({
  onSubmit,
  saving = false,
}) {
  const [form, setForm] = useState(INITIAL_PROMO_FORM);
  const [feedback, setFeedback] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const updateForm = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const resetForm = () => {
    setForm(INITIAL_PROMO_FORM);
    setFeedback("");
    setIsSuccess(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFeedback("");
    setIsSuccess(false);

    if (
      !form.promoCode.trim() ||
      !form.campaignName.trim() ||
      !form.discountValue ||
      !form.validFrom ||
      !form.validUntil
    ) {
      setFeedback("Please fill in all required fields.");
      return;
    }

    if (form.validUntil < form.validFrom) {
      setFeedback("End date must be after start date.");
      return;
    }

    const value = Number(form.discountValue);

    if (
      !Number.isFinite(value) ||
      value <= 0 ||
      (form.discountType === "Percentage" && value > 100)
    ) {
      setFeedback(
        form.discountType === "Percentage"
          ? "Percentage discount must be between 1 and 100."
          : "Discount value must be greater than zero."
      );
      return;
    }

    if (
      form.usageLimit &&
      (
        !Number.isInteger(Number(form.usageLimit)) ||
        Number(form.usageLimit) <= 0
      )
    ) {
      setFeedback("Usage limit must be a positive whole number.");
      return;
    }

    if (
      form.perUserLimit &&
      (
        !Number.isInteger(Number(form.perUserLimit)) ||
        Number(form.perUserLimit) <= 0
      )
    ) {
      setFeedback("Per user limit must be a positive whole number.");
      return;
    }

    if (
      form.minimumOrderValue &&
      !(Number(form.minimumOrderValue) >= 0)
    ) {
      setFeedback("Minimum order value cannot be negative.");
      return;
    }

    if (
      form.maximumDiscount &&
      !(Number(form.maximumDiscount) > 0)
    ) {
      setFeedback("Maximum discount must be greater than zero.");
      return;
    }

    const payload = getPromoCodePayload(form);

    try {
      const response = await onSubmit(payload);

      setFeedback(
        response?.message || "Promo code created successfully!"
      );

      setIsSuccess(true);
      setForm(INITIAL_PROMO_FORM);
    } catch (error) {
      setIsSuccess(false);
      const data = error.response?.data;
      const fieldErrors = data?.errors
        ? Object.entries(data.errors)
            .map(([field, message]) => `${field}: ${message}`)
            .join(" | ")
        : "";

      setFeedback(
        fieldErrors ||
          data?.message ||
          error.message ||
          "Unable to create promo code."
      );
    }
  };

  return (
    <Card.Root
      bg="white"
      border="1px solid #e9eaf2"
      borderRadius="2xl"
      boxShadow="0 8px 30px rgba(31, 41, 55, 0.06)"
      minW="0"
    >
      <Card.Body p={{ base: 4, md: 5 }}>
        {/* FORM HEADER */}
        <Flex align="center" gap={3} mb={6}>
          <Flex
            w="40px"
            h="40px"
            align="center"
            justify="center"
            borderRadius="xl"
            bg="linear-gradient(135deg, #eeeaff, #e4e0ff)"
            color="#5145cd"
          >
            <Plus size={16} />
          </Flex>

          <Box>
            <Heading size="md" color="#202544">
              Create Promo Code
            </Heading>

            <Text fontSize="xs" color="#9299aa" mt={1}>
              Set up promotional codes for marketing or referral campaigns
            </Text>
          </Box>
        </Flex>

        <form onSubmit={handleSubmit}>
          {/* CAMPAIGN TYPE */}
          <SimpleGrid columns={2} gap={3} mb={5}>
            {[
              {
                value: "Marketing",
                description:
                  "For general promotions, discounts and special offers",
              },
              {
                value: "Referral",
                description:
                  "For referral rewards and bring-a-friend programs",
              },
            ].map((item) => {
              const selected = form.campaignType === item.value;

              return (
                <Box
                  key={item.value}
                  p={3}
                  border="1px solid"
                  borderColor={selected ? "#08735d" : "#e5e7eb"}
                  bg={selected ? "#f0f8f4" : "white"}
                  borderRadius="lg"
                  cursor="pointer"
                  onClick={() =>
                    updateForm("campaignType", item.value)
                  }
                >
                  <Text
                    fontWeight="bold"
                    fontSize="sm"
                    color="#172b4d"
                  >
                    {item.value}
                  </Text>

                  <Text
                    mt={1}
                    fontSize="xs"
                    color="#758195"
                    lineHeight="1.5"
                  >
                    {item.description}
                  </Text>
                </Box>
              );
            })}
          </SimpleGrid>

          {/* PROMO CODE */}
          <Box mb={4}>
            <TextInput
              label="Promo Code"
              placeholder="Enter promo code"
              value={form.promoCode}
              onChange={(value) =>
                updateForm(
                  "promoCode",
                  value.replace(/\s+/g, "").toUpperCase()
                )
              }
              required
            />
          </Box>

          {/* CAMPAIGN NAME */}
          <Box mb={4}>
            <TextInput
              label="Campaign Name"
              placeholder="Enter campaign name"
              value={form.campaignName}
              onChange={(value) =>
                updateForm("campaignName", value)
              }
              required
            />
          </Box>

          {/* DISCOUNT TYPE */}
          <DiscountTypeSelector
            label="Discount Type"
            value={form.discountType}
            onChange={(value) =>
              updateForm("discountType", value)
            }
            mb={4}
            options={[
              {
                value: "Percentage",
                title: "Percentage",
              },
              {
                value: "Flat Rate",
                title: "Flat Rate",
              },
            ]}
          />

          {/* DISCOUNT VALUE */}
          <Box mb={4}>
            <TextInput
              label="Discount Value"
              placeholder="Enter value"
              value={form.discountValue}
              onChange={(value) =>
                updateForm("discountValue", value)
              }
              required
            />
          </Box>

          {/* VALID DATE RANGE */}
          <Box mb={4}>
            <Text
              fontSize="sm"
              fontWeight="bold"
              mb={2}
              color="#344054"
            >
              Valid Date Range *
            </Text>

            <SimpleGrid columns={2} gap={3}>
              <DateInput
                label="Start Date"
                value={form.validFrom}
                onChange={(value) =>
                  updateForm("validFrom", value)
                }
              />

              <DateInput
                label="End Date"
                value={form.validUntil}
                min={form.validFrom}
                onChange={(value) =>
                  updateForm("validUntil", value)
                }
              />
            </SimpleGrid>
          </Box>

          {/* USAGE LIMIT */}
          <Box mb={4}>
            <TextInput
              label="Usage Limit"
              placeholder="Enter usage limit (optional)"
              value={form.usageLimit}
              onChange={(value) =>
                updateForm("usageLimit", value)
              }
            />
          </Box>

          {/* PER USER LIMIT */}
          <Box mb={4}>
            <TextInput
              label="Per User Limit"
              placeholder="Enter per user limit (optional)"
              value={form.perUserLimit}
              onChange={(value) =>
                updateForm("perUserLimit", value)
              }
            />
          </Box>

          {/* MINIMUM ORDER VALUE */}
          <Box mb={4}>
            <TextInput
              label="Minimum Order Value (₹)"
              placeholder="Enter minimum order value (optional)"
              value={form.minimumOrderValue}
              onChange={(value) =>
                updateForm("minimumOrderValue", value)
              }
            />
          </Box>

          {/* MAXIMUM DISCOUNT (percentage only) */}
          {form.discountType === "Percentage" && (
            <Box mb={4}>
              <TextInput
                label="Maximum Discount (₹)"
                placeholder="Enter maximum discount (optional)"
                value={form.maximumDiscount}
                onChange={(value) =>
                  updateForm("maximumDiscount", value)
                }
              />
            </Box>
          )}

          {/* DESCRIPTION */}
          <Box mb={4}>
            <TextInput
              label="Description"
              placeholder="Enter description (optional)"
              value={form.description}
              onChange={(value) =>
                updateForm("description", value)
              }
            />
          </Box>

          {/* APPLICABLE TO */}
          {/* <Box mb={5}>
            <Text
              fontSize="sm"
              fontWeight="bold"
              mb={3}
              color="#344054"
            >
              Applicable To
            </Text>

            <RadioGroup.Root
              value={form.applicableTo}
              onValueChange={(details) =>
                updateForm("applicableTo", details.value)
              }
            >
              <HStack gap={5} wrap="wrap">
                {["All Events", "Selected Events"].map((item) => (
                  <RadioGroup.Item key={item} value={item}>
                    <RadioGroup.ItemHiddenInput />
                    <RadioGroup.ItemIndicator />
                    <RadioGroup.ItemText
                      fontSize="sm"
                      color="#667085"
                    >
                      {item}
                    </RadioGroup.ItemText>
                  </RadioGroup.Item>
                ))}
              </HStack>
            </RadioGroup.Root>
          </Box> */}
          {/* STATUS */}
          <Box mb={5}>
            <Text
              fontSize="sm"
              fontWeight="bold"
              color="#344054"
            >
              Status
            </Text>

            <Text
              mt={2}
              color="#159947"
              fontSize="sm"
              fontWeight="medium"
            >
              Active
            </Text>
          </Box>

          {/* FEEDBACK */}
          {feedback && (
            <Box
              p={3}
              mb={4}
              borderRadius="lg"
              bg={isSuccess ? "#edf9f2" : "#fff1f1"}
            >
              <Text
                fontSize="xs"
                color={isSuccess ? "#178653" : "#d34e5b"}
              >
                {feedback}
              </Text>
            </Box>
          )}

          {/* ACTION BUTTONS */}
          <Flex justify="space-between" gap={3} mt={6}>
            <Button
              type="button"
              flex="1"
              variant="outline"
              borderColor="#d0d5dd"
              color="#667085"
              onClick={resetForm}
              disabled={saving}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              flex="1"
              bg="#08735d"
              color="white"
              loading={saving}
              disabled={saving}
              _hover={{ bg: "#075b4a" }}
            >
              Create Promo Code
            </Button>
          </Flex>
        </form>
      </Card.Body>
    </Card.Root>
  );
}