import { useState } from "react";

import {
  Box,
  Button,
  Card,
  Flex,
  Grid,
  Heading,
  HStack,
  SimpleGrid,
  Switch,
  Text,
  VStack,
  Badge,
  Separator,
} from "@chakra-ui/react";

import {
  TicketPercent,
  CalendarDays,
  Tag,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";

import TextInput from "@/UIComponents/TextInput";
import DateInput from "@/UIComponents/DateInput";
import DiscountTypeSelector from "@/UIComponents/DiscountTypeSelector";
import useUsageLimit from "@/Components/hooks/useUsageLimit";
import { discountOptions, fields, initialForm } from "@/Components/Constants/usageLimitConstants";
import SuccessPopup from "@/UIComponents/SuccessPopup";



const CreateCoupon = ({ onSave, onCancel }) => {
  const [form, setForm] = useState(initialForm);
  const [isActive, setIsActive] = useState(true);
  const [errors, setErrors] = useState({});
  const [showSuccess, setShowSuccess] = useState(false);

  // API integration: POST /api/admin/promo-codes
  const { saving, feedback, clearFeedback, createUsageCoupon } =
    useUsageLimit();

  const handleChange = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [field]: "",
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    const requiredFields = [
      "couponName",
      "couponCode",
      "discountType",
      "discountValue",
      "validFrom",
      "expiryDate",
      "perUserLimit",
      "globalLimit",
      "minimumOrderValue",
    ];

    requiredFields.forEach((field) => {
      if (!String(form[field] ?? "").trim()) {
        newErrors[field] = "This field is required.";
      }
    });

    if (
      form.discountValue &&
      (!Number.isFinite(Number(form.discountValue)) ||
        Number(form.discountValue) <= 0)
    ) {
      newErrors.discountValue = "Enter a value greater than zero.";
    }

    if (
      form.discountType === "Percentage Discount" &&
      Number(form.discountValue) > 100
    ) {
      newErrors.discountValue = "Percentage cannot exceed 100.";
    }

    ["perUserLimit", "globalLimit", "minimumOrderValue"].forEach(
      (field) => {
        if (
          form[field] &&
          (!Number.isFinite(Number(form[field])) ||
            Number(form[field]) <= 0)
        ) {
          newErrors[field] = "Enter a value greater than zero.";
        }
      }
    );

    ["perUserLimit", "globalLimit"].forEach((field) => {
      if (
        form[field] &&
        !Number.isInteger(Number(form[field]))
      ) {
        newErrors[field] = "Enter a whole number.";
      }
    });

    if (
      form.validFrom &&
      form.expiryDate &&
      form.expiryDate < form.validFrom
    ) {
      newErrors.expiryDate = "Expiry date must be after the start date.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (saving) return;
    if (!validateForm()) return;

    const payload = {
      ...form,
      discountValue: Number(form.discountValue),
      perUserLimit: Number(form.perUserLimit),
      globalLimit: Number(form.globalLimit),
      minimumOrderValue: Number(form.minimumOrderValue),
      status: isActive ? "ACTIVE" : "INACTIVE",
    };

    const created = await createUsageCoupon(payload);

    if (created) {
      // Clear the form and show the success popup.
      setForm(initialForm);
      setIsActive(true);
      setErrors({});
      setShowSuccess(true);
      onSave?.(payload);
    }
  };

  const handleCancel = () => {
    setForm(initialForm);
    setIsActive(true);
    setErrors({});
    clearFeedback();
    onCancel?.();
  };

  const renderError = (field) =>
    errors[field] ? (
      <Text color="red.500" fontSize="xs" mt={2}>
        {errors[field]}
      </Text>
    ) : null;

  const discountDisplay =
    form.discountType === "Percentage Discount"
      ? `${form.discountValue || "0"}%`
      : `₹${form.discountValue || "0"}`;

  return (
    <Box bg="#f5f8f6" minH="100vh" p={{ base: 3, md: 6 }}>

      {/* API ERROR (success is shown in the popup) */}
      {feedback.type === "error" && feedback.message && (
        <Box
          position="sticky"
          top="12px"
          zIndex={10}
          mb={4}
          p={3}
          borderRadius="lg"
          border="1px solid #f5caca"
          bg="#fff1f1"
          boxShadow="sm"
        >
          <Text fontSize="sm" color="#d34e5b">
            {feedback.message}
          </Text>
        </Box>
      )}

      {/* PAGE HEADER */}
      <Flex
        justify="space-between"
        align={{ base: "start", md: "center" }}
        direction={{ base: "column", md: "row" }}
        gap={4}
        mb={7}
      >
        <HStack gap={3}>
          <Flex
            w="48px"
            h="48px"
            align="center"
            justify="center"
            bg="#08735d"
            color="white"
            borderRadius="xl"
            boxShadow="0 5px 14px rgba(8,115,93,0.2)"
          >
            <TicketPercent size={24} />
          </Flex>

          <Box>
            <Heading size="xl" color="#173f35" letterSpacing="-0.5px">
              Create Coupon
            </Heading>
            <Text color="#87958e" fontSize="sm" mt={1}>
              Create a new discount campaign and manage its redemption rules.
            </Text>
          </Box>
        </HStack>

        <HStack
          bg="white"
          border="1px solid #e5ece8"
          borderRadius="full"
          px={4}
          py={2}
          gap={2}
        >
          <Box
            w="8px"
            h="8px"
            borderRadius="full"
            bg={isActive ? "#16a36b" : "#98a2b3"}
          />
          <Text fontSize="xs" fontWeight="600" color="#52645a">
            {isActive ? "Currently Active" : "Currently Inactive"}
          </Text>
        </HStack>
      </Flex>

      <Grid
        templateColumns={{
          base: "1fr",
          xl: "minmax(0, 1fr) 310px",
        }}
        gap={6}
        align="start"
      >

        {/* MAIN FORM */}
        <VStack align="stretch" gap={5}>

          {/* BASIC DETAILS */}
          <Card.Root
            bg="white"
            border="1px solid #e7eeea"
            borderRadius="2xl"
            boxShadow="0 3px 14px rgba(23,63,53,0.035)"
          >
            <Card.Body p={{ base: 4, md: 6 }}>
              <HStack justify="space-between" mb={6}>
                <HStack gap={3}>
                  <Flex
                    w="38px"
                    h="38px"
                    align="center"
                    justify="center"
                    bg="#e8f4ef"
                    color="#08735d"
                    borderRadius="lg"
                  >
                    <Tag size={19} />
                  </Flex>
                  <Box>
                    <Heading size="md" color="#173f35">
                      Basic Information
                    </Heading>
                    <Text fontSize="xs" color="#929e97" mt={1}>
                      Enter the basic details of your coupon.
                    </Text>
                  </Box>
                </HStack>

                <Badge
                  bg="#edf6f1"
                  color="#08735d"
                  borderRadius="full"
                  px={3}
                  py={1}
                >
                  Step 01
                </Badge>
              </HStack>

              <Grid
                templateColumns={{ base: "1fr", md: "repeat(2, 1fr)" }}
                gap={5}
              >
                <Box>
                  <TextInput
                    label="Coupon Name"
                    placeholder="Enter coupon name"
                    value={form.couponName}
                    onChange={(value) =>
                      handleChange("couponName", value)
                    }
                    required
                  />
                  {renderError("couponName")}
                </Box>

                <Box>
                  <TextInput
                    label="Coupon Code"
                    placeholder="e.g. WELCOME10"
                    value={form.couponCode}
                    onChange={(value) =>
                      handleChange(
                        "couponCode",
                        value.replace(/\s+/g, "").toUpperCase()
                      )
                    }
                    required
                  />
                  {renderError("couponCode")}
                </Box>
                 <Box>
                  <TextInput
                    label="Discount Value"
                    placeholder="Enter discount value"
                    type="number"
                    value={form.discountValue}
                    onChange={(value) =>
                      handleChange("discountValue", value)
                    }
                    required
                  />
                  {renderError("discountValue")}
                </Box>
                <Box>
                  <DiscountTypeSelector
                    label="Discount Type"
                    value={form.discountType}
                    onChange={(value) =>
                      handleChange("discountType", value)
                    }
                    options={discountOptions}
                    mb={0}
                  />
                  {renderError("discountType")}
                </Box>

              
              </Grid>
            </Card.Body>
          </Card.Root>

          {/* VALIDITY */}
          <Card.Root
            bg="white"
            border="1px solid #e7eeea"
            borderRadius="2xl"
            boxShadow="0 3px 14px rgba(23,63,53,0.035)"
          >
            <Card.Body p={{ base: 4, md: 6 }}>
              <HStack gap={3} mb={6}>
                <Flex
                  w="38px"
                  h="38px"
                  align="center"
                  justify="center"
                  bg="#e8f4ef"
                  color="#08735d"
                  borderRadius="lg"
                >
                  <CalendarDays size={19} />
                </Flex>
                <Box>
                  <Heading size="md" color="#173f35">
                    Coupon Validity
                  </Heading>
                  <Text fontSize="xs" color="#929e97" mt={1}>
                    Define when customers can use this coupon.
                  </Text>
                </Box>
              </HStack>

              <Grid
                templateColumns={{ base: "1fr", md: "repeat(2, 1fr)" }}
                gap={5}
              >
                <Box>
                  <DateInput
                    label="Validity Start Date"
                    value={form.validFrom}
                    onChange={(value) =>
                      handleChange("validFrom", value)
                    }
                  />
                  {renderError("validFrom")}
                </Box>

                <Box>
                  <DateInput
                    label="Expiry Date"
                    value={form.expiryDate}
                    min={form.validFrom || undefined}
                    onChange={(value) =>
                      handleChange("expiryDate", value)
                    }
                  />
                  {renderError("expiryDate")}
                </Box>
              </Grid>
            </Card.Body>
          </Card.Root>

          {/* USAGE LIMITS */}
          <Card.Root
            bg="white"
            border="1px solid #e7eeea"
            borderRadius="2xl"
            boxShadow="0 3px 14px rgba(23,63,53,0.035)"
          >
            <Card.Body p={{ base: 4, md: 6 }}>
              <Flex
                justify="space-between"
                align={{ base: "start", sm: "center" }}
                direction={{ base: "column", sm: "row" }}
                gap={3}
                mb={6}
              >
                <HStack gap={3}>
                  <Flex
                    w="38px"
                    h="38px"
                    align="center"
                    justify="center"
                    bg="#e8f4ef"
                    color="#08735d"
                    borderRadius="lg"
                  >
                    <ShieldCheck size={19} />
                  </Flex>
                  <Box>
                    <Heading size="md" color="#173f35">
                      Usage & Redemption Limits
                    </Heading>
                    <Text fontSize="xs" color="#929e97" mt={1}>
                      Set restrictions for coupon usage.
                    </Text>
                  </Box>
                </HStack>

                <Badge
                  bg="#f0f5f2"
                  color="#60766a"
                  px={3}
                  py={1}
                  borderRadius="full"
                >
                  Step 03
                </Badge>
              </Flex>

              <SimpleGrid
                columns={{ base: 1, md: 2, xl: 3 }}
                gap={4}
              >
                {fields.map((item, index) => {
                  const Icon = item.icon;

                  return (
                    <Box
                      key={item.id}
                      p={4}
                      border="1px solid #e7eeea"
                      borderRadius="xl"
                      bg="#fbfdfc"
                      transition="all 0.2s ease"
                      _hover={{
                        borderColor: "#91b9a8",
                        bg: "#f7fbf8",
                        transform: "translateY(-2px)",
                        boxShadow: "0 6px 16px rgba(23,63,53,0.06)",
                      }}
                    >
                      <Flex justify="space-between" mb={4}>
                        <Flex
                          w="42px"
                          h="42px"
                          align="center"
                          justify="center"
                          bg="#e8f4ef"
                          color="#08735d"
                          borderRadius="lg"
                        >
                          <Icon size={21} />
                        </Flex>

                        <Text
                          fontSize="xs"
                          fontWeight="700"
                          color="#b1c3ba"
                        >
                          0{index + 1}
                        </Text>
                      </Flex>

                      <Text
                        fontSize="sm"
                        fontWeight="700"
                        color="#243b32"
                      >
                        {item.title}
                      </Text>

                      <Text
                        fontSize="xs"
                        color="#929e97"
                        mt={1}
                        mb={4}
                        minH="36px"
                        lineHeight="1.5"
                      >
                        {item.description}
                      </Text>

                      <TextInput
                        label={item.label}
                        placeholder={item.placeholder}
                        type="number"
                        value={form[item.id]}
                        onChange={(value) =>
                          handleChange(item.id, value)
                        }
                        required
                      />

                      {renderError(item.id)}

                      {!errors[item.id] && (
                        <Text
                          fontSize="10px"
                          color="#9aa69f"
                          mt={2}
                        >
                          {item.helper}
                        </Text>
                      )}
                    </Box>
                  );
                })}
              </SimpleGrid>
            </Card.Body>
          </Card.Root>

          {/* STATUS */}
          <Card.Root
            bg="white"
            border="1px solid #e7eeea"
            borderRadius="2xl"
            boxShadow="0 3px 14px rgba(23,63,53,0.035)"
          >
            <Card.Body p={5}>
              <Flex
                justify="space-between"
                align="center"
                gap={4}
              >
                <HStack gap={3}>
                  <Flex
                    w="40px"
                    h="40px"
                    align="center"
                    justify="center"
                    bg="#e8f4ef"
                    color="#08735d"
                    borderRadius="lg"
                  >
                    <CheckCircle2 size={20} />
                  </Flex>
                  <Box>
                    <Text fontWeight="700" color="#243b32" fontSize="sm">
                      Coupon Availability
                    </Text>
                    <Text color="#929e97" fontSize="xs" mt={1}>
                      Enable or disable this coupon.
                    </Text>
                  </Box>
                </HStack>

                <HStack gap={3}>
                  <Text
                    fontSize="sm"
                    fontWeight="600"
                    color={isActive ? "#08735d" : "#929e97"}
                  >
                    {isActive ? "Active" : "Inactive"}
                  </Text>

                  <Switch.Root
                    checked={isActive}
                    onCheckedChange={(details) =>
                      setIsActive(details.checked)
                    }
                    colorPalette="green"
                    size="lg"
                  >
                    <Switch.HiddenInput />
                    <Switch.Control>
                      <Switch.Thumb />
                    </Switch.Control>
                  </Switch.Root>
                </HStack>
              </Flex>
            </Card.Body>
          </Card.Root>

        </VStack>

        {/* RIGHT SIDE PREVIEW */}
        <Box
          position={{ base: "static", xl: "sticky" }}
          top="20px"
        >
          <Card.Root
            bg="white"
            border="1px solid #e7eeea"
            borderRadius="2xl"
            overflow="hidden"
            boxShadow="0 4px 18px rgba(23,63,53,0.05)"
          >
            <Box
              bg="#173f35"
              color="white"
              p={5}
              position="relative"
              overflow="hidden"
            >
              <Box
                position="absolute"
                w="150px"
                h="150px"
                borderRadius="full"
                bg="rgba(255,255,255,0.05)"
                right="-40px"
                top="-60px"
              />

              <HStack gap={2} mb={3}>
                <Sparkles size={16} />
                <Text fontSize="xs" fontWeight="600">
                  LIVE PREVIEW
                </Text>
              </HStack>

              <Heading size="lg" mb={1}>
                Your Coupon
              </Heading>
              <Text fontSize="xs" color="#b8d1c5">
                Preview how your coupon details look.
              </Text>
            </Box>

            <Card.Body p={5}>
              <Box
                border="1px dashed #a9c8b8"
                borderRadius="xl"
                p={4}
                bg="#f6faf7"
                textAlign="center"
              >
                <Flex
                  w="52px"
                  h="52px"
                  mx="auto"
                  align="center"
                  justify="center"
                  bg="#e0f1e8"
                  color="#08735d"
                  borderRadius="full"
                  mb={3}
                >
                  <TicketPercent size={25} />
                </Flex>

                <Text
                  fontSize="xs"
                  color="#84918b"
                  fontWeight="600"
                  mb={1}
                >
                  {form.couponName || "Coupon Name"}
                </Text>

                <Heading
                  size="2xl"
                  color="#08735d"
                  letterSpacing="-1px"
                >
                  {discountDisplay}
                </Heading>

                <Text fontSize="xs" color="#84918b" mt={1}>
                  {form.discountType === "Percentage Discount"
                    ? "Discount on eligible orders"
                    : "Flat discount on eligible orders"}
                </Text>

                <Separator my={4} borderColor="#dce9e2" />

                <Text
                  fontSize="xs"
                  fontWeight="600"
                  color="#84918b"
                  mb={2}
                >
                  COUPON CODE
                </Text>

                <HStack
                  justify="center"
                  bg="white"
                  border="1px dashed #9ab9aa"
                  borderRadius="lg"
                  p={3}
                >
                  <Text
                    fontSize="md"
                    fontWeight="800"
                    letterSpacing="1px"
                    color="#173f35"
                  >
                    {form.couponCode || "COUPON CODE"}
                  </Text>
                </HStack>
              </Box>

              <VStack align="stretch" gap={3} mt={5}>
                <HStack justify="space-between">
                  <Text fontSize="xs" color="#84918b">
                    Per User Limit
                  </Text>
                  <Text fontSize="xs" fontWeight="700" color="#34483f">
                    {form.perUserLimit || "—"}
                  </Text>
                </HStack>

                <HStack justify="space-between">
                  <Text fontSize="xs" color="#84918b">
                    Global Limit
                  </Text>
                  <Text fontSize="xs" fontWeight="700" color="#34483f">
                    {form.globalLimit || "—"}
                  </Text>
                </HStack>

                <HStack justify="space-between">
                  <Text fontSize="xs" color="#84918b">
                    Minimum Order
                  </Text>
                  <Text fontSize="xs" fontWeight="700" color="#34483f">
                    ₹{form.minimumOrderValue || "—"}
                  </Text>
                </HStack>

                <Separator borderColor="#edf1ee" />

                <HStack justify="space-between">
                  <Text fontSize="xs" color="#84918b">
                    Valid From
                  </Text>
                  <Text fontSize="xs" fontWeight="600" color="#34483f">
                    {form.validFrom || "Not selected"}
                  </Text>
                </HStack>

                <HStack justify="space-between">
                  <Text fontSize="xs" color="#84918b">
                    Expires On
                  </Text>
                  <Text fontSize="xs" fontWeight="600" color="#34483f">
                    {form.expiryDate || "Not selected"}
                  </Text>
                </HStack>
              </VStack>

              <Box
                mt={5}
                p={3}
                borderRadius="lg"
                bg={isActive ? "#eaf6ef" : "#f2f3f4"}
              >
                <HStack gap={2}>
                  <Box
                    w="7px"
                    h="7px"
                    borderRadius="full"
                    bg={isActive ? "#16a36b" : "#98a2b3"}
                  />
                  <Text
                    fontSize="xs"
                    fontWeight="600"
                    color={isActive ? "#08735d" : "#7b8580"}
                  >
                    {isActive
                      ? "This coupon is active"
                      : "This coupon is inactive"}
                  </Text>
                </HStack>
              </Box>
            </Card.Body>
          </Card.Root>

          <Box
            mt={4}
            bg="#eaf4ef"
            borderRadius="xl"
            p={4}
          >
            <HStack align="start" gap={2}>
              <ShieldCheck size={17} color="#08735d" />
              <Box>
                <Text fontSize="xs" fontWeight="700" color="#075b4a">
                  Redemption Protection
                </Text>
                <Text fontSize="xs" color="#668277" mt={1} lineHeight="1.6">
                  Usage restrictions help control coupon distribution and prevent excessive redemptions.
                </Text>
              </Box>
            </HStack>
          </Box>
        </Box>
      </Grid>

      {/* BOTTOM ACTION BAR */}
      <Flex
        justify="flex-end"
        gap={3}
        mt={6}
        p={4}
        bg="white"
        border="1px solid #e7eeea"
        borderRadius="xl"
        boxShadow="0 -3px 15px rgba(23,63,53,0.025)"
      >
        <Button
          variant="outline"
          borderColor="#d5e0da"
          color="#52645a"
          bg="white"
          px={6}
          onClick={handleCancel}
          disabled={saving}
          _hover={{ bg: "#f4f8f5" }}
        >
          Cancel
        </Button>

        <Button
          bg="#08735d"
          color="white"
          px={7}
          onClick={handleSave}
          loading={saving}
          disabled={saving}
          _hover={{
            bg: "#065b4a",
            transform: "translateY(-1px)",
            boxShadow: "0 4px 12px rgba(8,115,93,0.2)",
          }}
          transition="all 0.2s"
        >
          <CheckCircle2 size={16} />
          Save Coupon
        </Button>
      </Flex>

      {/* SUCCESS POPUP */}
      <SuccessPopup
        open={showSuccess}
        onClose={() => setShowSuccess(false)}
        title="Coupon Created Successfully"
        message={
          feedback.message || "Your coupon has been created successfully."
        }
      />
    </Box>
  );
};

export default CreateCoupon;