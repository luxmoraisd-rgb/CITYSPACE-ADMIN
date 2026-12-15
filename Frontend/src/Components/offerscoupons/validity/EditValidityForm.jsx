import React, { useState } from "react";
import {
  Badge,
  Box,
  Button,
  CloseButton,
  Dialog,
  Flex,
  Heading,
  Input,
  Portal,
  SimpleGrid,
  Text,
  Textarea,
} from "@chakra-ui/react";
import { CalendarDays, Pencil, Tag } from "lucide-react";

import {
  STATUS_API_VALUES,
  TYPE_API_VALUES,
} from "@/Components/Constants/validityConstants";
import {
  rowToForm,
  statusColor,
  validateEditForm,
} from "@/Components/Helpers/OffersHelpers/validityHelpers";

const BRAND = "#08735d";

const inputProps = {
  size: "sm",
  bg: "#f8fafb",
  borderColor: "#e3e8ee",
  borderRadius: "lg",
  _hover: { borderColor: "#c5d0da" },
  _focusVisible: {
    bg: "white",
    borderColor: BRAND,
    boxShadow: `0 0 0 1px ${BRAND}`,
    outline: "none",
  },
};

function FieldLabel({ children }) {
  return (
    <Text
      as="label"
      display="block"
      mb={1.5}
      fontSize="11px"
      fontWeight="700"
      letterSpacing="0.6px"
      textTransform="uppercase"
      color="#667085"
    >
      {children}
    </Text>
  );
}

function SectionTitle({ icon: Icon, children }) {
  return (
    <Flex align="center" gap={2} mb={3} color="#173f35">
      <Icon size={15} />
      <Text fontSize="13px" fontWeight="700">
        {children}
      </Text>
    </Flex>
  );
}

// row: the table row being edited ({ kind, id, title, code, ... })
// onSubmit(form): async, should throw an Error on failure
export default function EditValidityForm({ row, saving, onSubmit, onClose }) {
  const [form, setForm] = useState(() => rowToForm(row));
  const [error, setError] = useState("");

  const singular = row.kind.slice(0, -1); // "Offers" -> "Offer"
  const isPercentage = form.discountType === "Percentage";

  function setField(name, value) {
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const message = validateEditForm(form);
    if (message) {
      setError(message);
      return;
    }

    setError("");

    try {
      await onSubmit(form);
      onClose();
    } catch (submitError) {
      // keep the form open so no edits are lost
      setError(submitError.message || "Update failed.");
    }
  }

  return (
    <Dialog.Root
      open
      onOpenChange={(details) => {
        if (!details.open && !saving) onClose();
      }}
      placement="center"
      motionPreset="scale"
      scrollBehavior="inside"
      closeOnInteractOutside={false}
    >
      <Portal>
        <Dialog.Backdrop
          bg="rgba(15, 23, 42, 0.35)"
          backdropFilter="blur(6px)"
        />

        <Dialog.Positioner>
          <Dialog.Content
            as="form"
            onSubmit={handleSubmit}
            maxW="540px"
            mx={4}
            borderRadius="2xl"
            overflow="hidden"
            bg="white"
            boxShadow="0 20px 50px rgba(23, 63, 53, 0.18)"
          >
            {/* Header */}
            <Dialog.Header
              px={6}
              py={5}
              bg="linear-gradient(135deg, #e8f5ef 0%, #f6fbf8 100%)"
              borderBottom="1px solid #e3efe9"
            >
              <Flex align="center" gap={3} w="100%">
                <Flex
                  w="42px"
                  h="42px"
                  align="center"
                  justify="center"
                  borderRadius="xl"
                  bg={BRAND}
                  color="white"
                  flexShrink={0}
                >
                  <Pencil size={18} />
                </Flex>

                <Box flex="1" minW={0}>
                  <Heading size="md" color="#173f35">
                    Edit {singular}
                  </Heading>
                  <Flex align="center" gap={2} mt={0.5}>
                    <Text fontSize="12px" color="#758195" truncate>
                      {row.title}
                    </Text>
                    <Badge
                      variant="subtle"
                      colorPalette="gray"
                      borderRadius="full"
                      px={2}
                      fontSize="10px"
                      letterSpacing="0.4px"
                    >
                      {row.code}
                    </Badge>
                  </Flex>
                </Box>

                <Dialog.CloseTrigger asChild>
                  <CloseButton size="sm" disabled={saving} />
                </Dialog.CloseTrigger>
              </Flex>
            </Dialog.Header>

            {/* Body */}
            <Dialog.Body px={6} py={5}>
              {/* Details */}
              <SectionTitle icon={Tag}>Details</SectionTitle>

              <Box mb={4}>
                <FieldLabel>Title</FieldLabel>
                <Input
                  {...inputProps}
                  value={form.title}
                  placeholder="e.g. Weekend Special"
                  onChange={(e) => setField("title", e.target.value)}
                />
              </Box>

              <Box mb={4}>
                <FieldLabel>Code</FieldLabel>
                <Input
                  {...inputProps}
                  value={form.code}
                  disabled
                  title="Codes can't be changed"
                  fontFamily="mono"
                  letterSpacing="0.5px"
                  bg="#f2f4f7"
                  color="#667085"
                />
              </Box>

              <Box mb={4}>
                <FieldLabel>Discount type</FieldLabel>
                <SimpleGrid columns={2} gap={2}>
                  {Object.keys(TYPE_API_VALUES).map((label) => {
                    const selected = form.discountType === label;
                    return (
                      <Button
                        key={label}
                        type="button"
                        size="sm"
                        borderRadius="lg"
                        aria-pressed={selected}
                        colorPalette={label === "Flat Amount" ? "purple" : "teal"}
                        variant={selected ? "solid" : "outline"}
                        onClick={() => setField("discountType", label)}
                      >
                        {label}
                      </Button>
                    );
                  })}
                </SimpleGrid>
              </Box>

              <Box mb={5}>
                <FieldLabel>
                  {isPercentage ? "Discount percentage" : "Discount amount"}
                </FieldLabel>
                <Box position="relative">
                  <Input
                    {...inputProps}
                    type="number"
                    min="0"
                    step="0.01"
                    pr="64px"
                    value={form.value}
                    onChange={(e) => setField("value", e.target.value)}
                  />
                  <Text
                    position="absolute"
                    right="12px"
                    top="50%"
                    transform="translateY(-50%)"
                    fontSize="11px"
                    fontWeight="700"
                    color={BRAND}
                    pointerEvents="none"
                  >
                    {isPercentage ? "% OFF" : "₹ OFF"}
                  </Text>
                </Box>
              </Box>

              {/* Validity */}
              <SectionTitle icon={CalendarDays}>Validity</SectionTitle>

              <SimpleGrid columns={{ base: 1, sm: 2 }} gap={3} mb={4}>
                <Box>
                  <FieldLabel>Start date</FieldLabel>
                  <Input
                    {...inputProps}
                    type="date"
                    value={form.start}
                    onChange={(e) => setField("start", e.target.value)}
                  />
                </Box>
                <Box>
                  <FieldLabel>End date</FieldLabel>
                  <Input
                    {...inputProps}
                    type="date"
                    value={form.end}
                    min={form.start || undefined}
                    onChange={(e) => setField("end", e.target.value)}
                  />
                </Box>
              </SimpleGrid>

              <Box mb={4}>
                <FieldLabel>Status</FieldLabel>
                <Flex wrap="wrap" gap={2}>
                  {Object.keys(STATUS_API_VALUES).map((label) => {
                    const selected = form.status === label;
                    return (
                      <Button
                        key={label}
                        type="button"
                        size="xs"
                        borderRadius="full"
                        px={3}
                        aria-pressed={selected}
                        colorPalette={statusColor(label)}
                        variant={selected ? "solid" : "outline"}
                        onClick={() => setField("status", label)}
                      >
                        {label}
                      </Button>
                    );
                  })}
                </Flex>
              </Box>

              <Box>
                <FieldLabel>Description</FieldLabel>
                <Textarea
                  {...inputProps}
                  rows={3}
                  resize="vertical"
                  value={form.description}
                  placeholder="Add a short description (optional)"
                  onChange={(e) => setField("description", e.target.value)}
                />
              </Box>

              {error && (
                <Box
                  role="alert"
                  mt={4}
                  px={3}
                  py={2}
                  borderRadius="lg"
                  bg="#FEF2F2"
                  border="1px solid #FECACA"
                >
                  <Text fontSize="12px" color="#B91C1C">
                    {error}
                  </Text>
                </Box>
              )}
            </Dialog.Body>

            {/* Footer */}
            <Dialog.Footer
              px={6}
              py={4}
              gap={2}
              bg="#fafbfc"
              borderTop="1px solid #eef1f4"
            >
              <Button
                type="button"
                variant="outline"
                size="sm"
                borderRadius="lg"
                onClick={onClose}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                borderRadius="lg"
                bg={BRAND}
                color="white"
                _hover={{ bg: "#065b4a" }}
                loading={saving}
                loadingText="Saving..."
              >
                Save changes
              </Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}