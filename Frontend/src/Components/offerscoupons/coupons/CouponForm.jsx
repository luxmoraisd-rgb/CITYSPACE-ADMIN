
import {
  Badge,
  Box,
  Button,
  Card,
  Flex,
  Grid,
  Heading,
  HStack,
  NumberInput,
  SimpleGrid,
  Text,
} from "@chakra-ui/react";
import {
  Plus,
  RefreshCw,
} from "lucide-react";

import TextInput from "@/UIComponents/TextInput";
import DateInput from "@/UIComponents/DateInput";
import DiscountTypeSelector from "@/UIComponents/DiscountTypeSelector";
import Dropdown from "@/UIComponents/OfferDropdown";

const CouponForm = ({
  form,
  codeMode,
  codeLoading,
  formLoading,
  feedback,
  feedbackSuccess,
  updateForm,
  setCodeMode,
  generateCouponCode,
  checkCouponCode,
  createCoupon,
}) => {
  return (
      <Card.Root
              bg="white"
              border="1px solid #e9eaf2"
              borderRadius="2xl"
              boxShadow="0 8px 30px rgba(31, 41, 55, 0.06)"
              overflow="hidden"
            >
              <Card.Body p={{ base: 4, md: 5 }}>
                {/* Form Heading */}
    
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
                    <Heading
                      size="md"
                      color="#202544"
                      letterSpacing="-0.4px"
                    >
                      Create Custom Coupon
                    </Heading>
    
                    <Text fontSize="xs" color="#9299aa" mt={1}>
                      Create and configure a new discount campaign
                    </Text>
                  </Box>
                </Flex>
    
                <form onSubmit={createCoupon}>
                  {/* Coupon Code Type */}
    
                  <Box mb={5}>
                    <Text className="modern-form-label">
                      Coupon Code Type
                    </Text>
    
                    <HStack
                      bg="#f5f5fa"
                      p="5px"
                      borderRadius="xl"
                      gap={2}
                    >
                      {["Custom Code", "Auto Generate"].map((mode) => (
                        <Button
                          key={mode}
                          flex="1"
                          size="xs"
                          type="button"
                          borderRadius="lg"
                          bg={
                            codeMode === mode
                              ? "white"
                              : "transparent"
                          }
                          color={
                            codeMode === mode
                              ? "#08735d"
                              : "#075d4b"
                          }
                          boxShadow={
                            codeMode === mode
                              ? "0 2px 8px rgba(40,40,80,0.09)"
                              : "none"
                          }
                          fontWeight="600"
                          fontSize="13px"
                          loading={
                            mode === "Auto Generate" && codeLoading
                          }
                         onClick={() => {
  if (codeMode === mode || codeLoading) return;

  setCodeMode(mode);
  updateForm("couponCode", "");

  if (mode === "Auto Generate") {
    generateCouponCode();
  }
}}
                          _hover={{
                            bg: "white",
                            color: "#5145cd",
                          }}
                        >
                          {mode === "Auto Generate" && (
                            <RefreshCw size={14} />
                          )}
    
                          {mode}
                        </Button>
                      ))}
                    </HStack>
                  </Box>
    
                  {/* Coupon Code and Check */}
    
                  <Box mb={5}>
                    <HStack gap={2} align="end">
                      <Box flex="1">
                        <TextInput
                          label="Coupon Code"
                          placeholder="e.g. WELCOME20"
                          value={form.couponCode}
                          onChange={(value) =>
                            updateForm(
                              "couponCode",
                              value.toUpperCase()
                            )
                          }
                          required
                          disabled={codeMode === "Auto Generate"}
                        />
                      </Box>
    
                      <Button
                        type="button"
                        onClick={checkCouponCode}
                        size="lg"
                        borderRadius="lg"
                        px={5}
                        bg="#08735d"
                        color="white"
                        fontSize="13px"
                        loading={codeLoading}
                        disabled={
                          !form.couponCode.trim() || codeLoading
                        }
                        _hover={{ bg: "#075b4a" }}
                      >
                        Check
                      </Button>
                    </HStack>
                  </Box>
    
                  {/* Coupon Name */}
    
                  <Box mb={5}>
                    <TextInput
                      label="Coupon Name"
                      placeholder="Enter coupon name"
                      value={form.couponName}
                      onChange={(value) =>
                        updateForm("couponName", value)
                      }
                      required
                    />
                  </Box>
    
                  {/* Company Name */}
    
                  <Box mb={5}>
                    <TextInput
                      label="Company Name"
                      placeholder="Enter company name"
                      value={form.companyName}
                      onChange={(value) =>
                        updateForm("companyName", value)
                      }
                      required
                    />
                  </Box>
    
                  {/* Discount Type */}
    
                  <Box mb={5}>
                    <DiscountTypeSelector
                      label="Discount Type"
                      value={form.discountType}
                      onChange={(value) =>
                        updateForm("discountType", value)
                      }
                      options={[
                        {
                          value: "Percentage",
                          title: "Percentage",
                          description: "Discount in %",
                          symbol: "%",
                        },
                        {
                          value: "Flat Amount",
                          title: "Flat Amount",
                          description: "Fixed price reduction",
                          symbol: "₹",
                        },
                      ]}
                    />
                  </Box>
                  {/* Coupon Status */}

<Box mb={5}>
  <Text className="modern-form-label" mb={2}>
    Coupon Status *
  </Text>

  <Dropdown
    value={form.couponStatus}
    options={["ACTIVE", "INACTIVE", "SCHEDULED"]}
    onChange={(value) => updateForm("couponStatus", value)}
    aria-label="Select coupon status"
  />
</Box>
        
                  <Grid
                    templateColumns="repeat(2, minmax(0, 1fr))"
                    gap={4}
                    mb={5}
                  >
                    <Box>
                      <Text
                        className="modern-form-label"
                        mb={2}
                      >
                        Discount Value{" "}
                        <Text as="span" color="#e35d6a">
                          *
                        </Text>
                      </Text>
    
                      <NumberInput.Root
                        size="sm"
                        value={form.discountValue}
                        onValueChange={(details) =>
                          updateForm(
                            "discountValue",
                            details.value
                          )
                        }
                        step={0.01}
                        min={0}
                        width="100%"
                      >
                        <NumberInput.Control />
    
                        <NumberInput.Input
                          fontSize="13px"
                          px={3}
                          textAlign="left"
                          height="40px"
                          borderRadius="8px"
                          border="1px solid #d5e2dd"
                          bg="white"
                          color="#344054"
                        />
                      </NumberInput.Root>
                    </Box>
    
                    <Box>
                      <Flex
                        justify="space-between"
                        align="center"
                        mb={2}
                      >
                        <Text
                          className="modern-form-label"
                          mb={0}
                        >
                          Usage Limit
                        </Text>
    
                        <Badge
                          colorPalette="gray"
                          variant="subtle"
                        >
                          Optional
                        </Badge>
                      </Flex>
    
                      <NumberInput.Root
                        size="sm"
                        value={form.usageLimit}
                        onValueChange={(details) =>
                          updateForm(
                            "usageLimit",
                            details.value
                          )
                        }
                        min={1}
                        width="100%"
                      >
                        <NumberInput.Control />
    
                        <NumberInput.Input
                          fontSize="13px"
                          px={3}
                          textAlign="left"
                          height="40px"
                          borderRadius="8px"
                          border="1px solid #d5e2dd"
                          bg="white"
                          color="#344054"
                        />
                      </NumberInput.Root>
                    </Box>
                  </Grid>
    
                  {/* Apply To */}
{/*     
                  <Box mb={5}>
                    <Text
                      fontSize="12px"
                      fontWeight="700"
                      color="#344054"
                      mb={2}
                    >
                      Apply To{" "}
                      <Text as="span" color="red.500">
                        *
                      </Text>
                    </Text>
    
                    <VStack gap={2} align="stretch">
                      {[
                        {
                          value: "ALL_USERS",
                          label: "All Users",
                          description: "Available to all users",
                          icon: Users,
                        },
                        {
                          value: "SPECIFIC_EVENTS",
                          label: "Specific Events",
                          description: "Applicable to selected events",
                          icon: CalendarDays,
                        },
                        {
                          value: "SPECIFIC_VENDOR",
                          label: "Specific Vendor",
                          description: "Applicable to selected vendors",
                          icon: Store,
                        },
                      ].map((item) => {
                        const selected =
                          form.applicability === item.value;
    
                        const Icon = item.icon;
    
                        return (
                          <HStack
                            key={item.value}
                            p={2.5}
                            gap={3}
                            border="1px solid"
                            borderColor={
                              selected ? "#08745b" : "#e4e7ec"
                            }
                            bg={selected ? "#edf8f3" : "white"}
                            borderRadius="md"
                            cursor="pointer"
                            onClick={() =>
                              updateForm(
                                "applicability",
                                item.value
                              )
                            }
                            transition="all 0.2s"
                            _hover={{ borderColor: "#08745b" }}
                          >
                            <Icon
                              size={18}
                              color={
                                selected ? "#08745b" : "#667085"
                              }
                            />
    
                            <Box flex="1">
                              <Text
                                fontSize="12px"
                                fontWeight="600"
                                color={
                                  selected ? "#08745b" : "#344054"
                                }
                              >
                                {item.label}
                              </Text>
    
                              <Text
                                fontSize="10px"
                                color="#98a2b3"
                              >
                                {item.description}
                              </Text>
                            </Box>
    
                            <Box
                              w="16px"
                              h="16px"
                              borderRadius="full"
                              border="1.5px solid"
                              borderColor={
                                selected ? "#08745b" : "#cbd5e1"
                              }
                              display="flex"
                              alignItems="center"
                              justifyContent="center"
                            >
                              {selected && (
                                <Box
                                  w="8px"
                                  h="8px"
                                  bg="#08745b"
                                  borderRadius="full"
                                />
                              )}
                            </Box>
                          </HStack>
                        );
                      })}
                    </VStack>
                  </Box> */}
    
                  {/* Coupon Validity */}
    
                  <Box mb={5}>
                    <Text
                      fontSize="xs"
                      fontWeight="semibold"
                      color="#075d4b"
                      my={3}
                    >
                      Coupon Validity
                    </Text>
    
                    <SimpleGrid columns={2} gap={3}>
                      <DateInput
                        label="Valid From"
                        value={form.validFrom}
                        onChange={(value) =>
                          updateForm("validFrom", value)
                        }
                      />
    
                      <DateInput
                        label="Valid Until"
                        value={form.validUntil}
                        min={form.validFrom}
                        onChange={(value) =>
                          updateForm("validUntil", value)
                        }
                      />
                    </SimpleGrid>
                  </Box>
    
                  {/* Feedback */}
    
                  {feedback && (
                    <Box
                      p={3}
                      mb={4}
                      borderRadius="lg"
                      bg={
                        feedbackSuccess
                          ? "#edf9f2"
                          : "#fff1f1"
                      }
                    >
                      <Text
                        fontSize="xs"
                        fontWeight="medium"
                        color={
                          feedbackSuccess
                            ? "#178653"
                            : "#d34e5b"
                        }
                      >
                        {feedback}
                      </Text>
                    </Box>
                  )}
    
                  {/* Submit Button */}
    
                  <Button
                    type="submit"
                    w="100%"
                    h="48px"
                    bg="linear-gradient(100deg, #08735d, #159879)"
                    color="white"
                    borderRadius="xl"
                    fontWeight="700"
                    boxShadow="0 5px 14px rgba(8, 115, 93, 0.22)"
                    loading={formLoading}
                    disabled={formLoading}
                    transition="all 0.2s ease"
                    _hover={{
                      bg: "linear-gradient(100deg, #075b4a, #08735d)",
                      transform: "translateY(-2px)",
                      boxShadow:
                        "0 8px 18px rgba(8, 115, 93, 0.28)",
                    }}
                    _active={{ transform: "scale(0.98)" }}
                    
                  >
                    
                    Create Coupon
                  </Button>
    
                  <Text
                    fontSize="10px"
                    color="#a0a5b3"
                    textAlign="center"
                    mt={3}
                  >
                    Review the coupon details before creating your campaign.
                  </Text>
                </form>
              </Card.Body>
            </Card.Root>
  );
};

export default CouponForm;
