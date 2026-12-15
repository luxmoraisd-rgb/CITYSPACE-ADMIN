
import {
  Badge,
  Box,
  Button,
  Card,
  Flex,
  Heading,
  Input,
  SimpleGrid,
  Text,
  VStack,
} from "@chakra-ui/react";

import TextInput from "@/UIComponents/TextInput";
import DateInput from "@/UIComponents/DateInput";
import DiscountTypeSelector from "@/UIComponents/DiscountTypeSelector";
import Dropdown from "@/UIComponents/OfferDropdown";
import { offerStatusOptions } from "@/Components/Constants/discountOfferConstants";

const fieldStyle = {
  height: "40px",
  borderRadius: "8px",
  border: "1px solid #d5e2dd",
  background: "white",
  fontSize: "13px",
};

const DiscountOfferForm = ({
  form,
  formLoading,
  feedback,
  feedbackSuccess,
  updateForm,
  onSubmit,
}) => (
  <Card.Root
    bg="white"
    border="1px solid #e9eaf2"
    borderRadius="2xl"
    boxShadow="0 8px 30px rgba(31, 41, 55, 0.06)"
    overflow="hidden"
  >
    <Card.Body p={{ base: 4, md: 5 }}>
      <Flex align="center" gap={3} mb={5}>
        <Box>
          <Heading size="md" color="#202544">
            Create Discount Offer
          </Heading>
          <Text fontSize="xs" color="#9299aa" mt={1}>
            Configure a new discount campaign
          </Text>
        </Box>
      </Flex>

      <form onSubmit={onSubmit}>
        <VStack align="stretch" gap={4}>
          <TextInput
            label="Offer Name"
            placeholder="Enter offer name"
            value={form.offerName}
            onChange={(value) => updateForm("offerName", value)}
            required
          />

          <TextInput
            label="Offer Code"
            placeholder="e.g. FESTIVAL20"
            value={form.offerCode}
            onChange={(value) => updateForm("offerCode", value.toUpperCase())}
            required
          />

          <TextInput
            label="Description"
            placeholder="Describe this campaign"
            value={form.description}
            onChange={(value) => updateForm("description", value)}
          />

          <DiscountTypeSelector
            label="Discount Type"
            value={form.discountType}
            onChange={(value) => updateForm("discountType", value)}
            options={[
              {
                value: "Percentage",
                title: "Percentage",
                description: "Discount in %",
                symbol: "%",
              },
              {
                value: "Flat Rate",
                title: "Flat Rate",
                description: "Fixed price reduction",
                symbol: "₹",
              },
            ]}
          />
          <Box>
  <Text className="modern-form-label" mb={2}>
    Offer Status *
  </Text>

  <Dropdown
    value={form.offerStatus}
    options={offerStatusOptions
      .filter((item) => item.value !== "ALL")
      .map((item) => item.value)}
    onChange={(value) => updateForm("offerStatus", value)}
    aria-label="Select offer status"
  />
</Box>

          <SimpleGrid columns={{ base: 1, sm: 2 }} gap={3}>
  <Box>
    <Text className="modern-form-label" mb={2}>
      Discount Value *
    </Text>
    <Input
      type="text"
      inputMode="decimal"
      style={fieldStyle}
      borderRadius="lg"
      textAlign="left"
      px={4}
      value={form.discountValue}
      onChange={(event) =>
        updateForm("discountValue", event.target.value)
      }
      placeholder="Enter value"
      placeholderTextColor="#a0aab8"
    />
  </Box>

  <Box>
    <Text className="modern-form-label" mb={2}>
      Minimum Order Value
    </Text>
    <Input
      type="text"
      inputMode="decimal"
      style={fieldStyle}
      borderRadius="lg"
      textAlign="left"
      px={4}
      value={form.minimumOrderValue}
      onChange={(event) =>
        updateForm("minimumOrderValue", event.target.value)
      }
      placeholder="Optional"
      placeholderTextColor="#a0aab8"
    />
  </Box>
</SimpleGrid>
          <Box>
            <Text className="modern-form-label" mb={2}>
              Valid Period 
            </Text>
            <SimpleGrid columns={{ base: 1, sm: 2 }} gap={3}>
              <DateInput
                label="Start Date"
                value={form.validFrom}
                onChange={(value) => updateForm("validFrom", value)}
              />

              <DateInput
                label="End Date"
                value={form.validUntil}
                min={form.validFrom}
                onChange={(value) => updateForm("validUntil", value)}
              />
            </SimpleGrid>
          </Box>
{/* Applicability */}
{/* <Box>
  <Text className="modern-form-label" mb={2}>
    Applicable To
  </Text>

  <SimpleGrid columns={2} gap={2}>
    {[
      { value: "ALL_EVENTS", label: "All Events" },
      { value: "SPECIFIC_EVENTS", label: "Selected Events" },
    ].map((item) => {
      const selected = form.applicability === item.value;

      return (
        <Button
          key={item.value}
          type="button"
          variant="outline"
          fontSize="xs"
          h="42px"
          borderColor={selected ? "#08745b" : "#e4e7ec"}
          bg={selected ? "#edf8f3" : "white"}
          color={selected ? "#08745b" : "#667085"}
          onClick={() =>
            updateForm("applicability", item.value)
          }
        >
          {item.label}
        </Button>
      );
    })}
  </SimpleGrid>
</Box> */}

<SimpleGrid columns={{ base: 1, sm: 2 }} gap={3}>
  <Box>
    <Flex justify="space-between" align="center" mb={2}>
      <Text className="modern-form-label" mb={0}>
        Global Usage Limit
      </Text>
      <Badge colorPalette="gray" variant="subtle">
        Optional
      </Badge>
    </Flex>

    <Input
      type="text"
      inputMode="numeric"
      style={fieldStyle}
      borderRadius="lg"
      textAlign="left"
      px={4}
      value={form.globalLimit}
      onChange={(event) =>
        updateForm("globalLimit", event.target.value)
      }
      placeholder="e.g. 100"
      placeholderTextColor="#a0aab8"
    />
  </Box>

  <Box>
    <Text className="modern-form-label" mb={2}>
      Per User Limit
    </Text>
    <Input
      type="text"
      inputMode="numeric"
      style={fieldStyle}
      borderRadius="lg"
      textAlign="left"
      px={4}
      value={form.perUserLimit}
      onChange={(event) =>
        updateForm("perUserLimit", event.target.value)
      }
      placeholder="e.g. 1"
      placeholderTextColor="#a0aab8"
    />
  </Box>
</SimpleGrid>

          {feedback && (
            <Box
              p={3}
              borderRadius="lg"
              bg={feedbackSuccess ? "#edf9f2" : "#fff1f1"}
            >
              <Text
                fontSize="xs"
                fontWeight="medium"
                color={feedbackSuccess ? "#178653" : "#d34e5b"}
              >
                {feedback}
              </Text>
            </Box>
          )}

          <Button
            type="submit"
            w="100%"
            h="46px"
            bg="linear-gradient(100deg, #08735d, #159879)"
            color="white"
            borderRadius="xl"
            fontWeight="700"
            loading={formLoading}
            disabled={formLoading}
            _hover={{
              bg: "linear-gradient(100deg, #075b4a, #08735d)",
            }}
          >
            Create Discount Offer
          </Button>

          <Text fontSize="10px" color="#a0a5b3" textAlign="center">
            Check the offer details before creating your campaign.
          </Text>
        </VStack>
      </form>
    </Card.Body>
  </Card.Root>
);

export default DiscountOfferForm;
