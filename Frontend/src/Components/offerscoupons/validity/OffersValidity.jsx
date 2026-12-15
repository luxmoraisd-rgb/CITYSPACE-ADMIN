import React, { useRef, useState } from "react";
import { Badge, Box, Button, HStack, Text } from "@chakra-ui/react";
import { Pencil, Trash2 } from "lucide-react";

import "../../style/OfferTable.css";
import "../../style/Tabs.css";
import "../../style/Filters.css";
import "../../style/OffersCoupons.css";

import Dropdown from "@/UIComponents/OfferDropdown.jsx";
import Tables from "@/UIComponents/Table";
import Pagination from "@/UIComponents/Pagination.jsx";
import EditValidityForm from "./EditValidityForm";
import SuccessPopup from "@/UIComponents/SuccessPopup.jsx";
import ErrorPopup from "@/UIComponents/ErrorPopup.jsx";

import { useValidity } from "@/Components/hooks/useValidity";
import {
  STATUS_OPTIONS,
  TABS,
  TYPE_OPTIONS,
} from "@/Components/Constants/validityConstants";
import {
  formatDate,
  statusColor,
} from "@/Components/Helpers/OffersHelpers/validityHelpers";

export default function OfferValidity() {
  const {
    tab,
    selectTab,
    search,
    setSearch,
    status,
    setStatus,
    discountType,
    setDiscountType,
    rows,
    loading,
    currentPage,
    totalItems,
    pageSize,
    handlePageChange,
    saving,
    deletingId,
    notice,
    clearNotice,
    updateItem,
    deleteItem,
  } = useValidity();

  const [editingRow, setEditingRow] = useState(null);

  // Keep the last message so popup text doesn't flip to defaults while it fades out
  const lastNotice = useRef(null);
  if (notice) lastNotice.current = notice;
  const popup = notice ?? lastNotice.current;

  function handleDelete(row) {
    const label = row.kind.slice(0, -1).toLowerCase();
    if (window.confirm(`Delete ${label} "${row.title}"? This can't be undone.`)) {
      deleteItem(row);
    }
  }

  // Table columns
  const headers = [
    {
      label: "Title / Code",
      key: "title",
      render: (value, row) => (
        <Box>
          <Text fontWeight="600" color="#172b4d">
            {value}
          </Text>
          <Text color="#98a2b3" fontSize="11px" letterSpacing="0.3px">
            {row.code}
          </Text>
        </Box>
      ),
    },
    {
      label: "Type",
      key: "discountType",
      render: (value) => (
        <Badge
          colorPalette={value === "Flat Amount" ? "purple" : "teal"}
          variant="subtle"
          borderRadius="full"
          px={3}
          py={1}
        >
          {value}
        </Badge>
      ),
    },
    {
      label: "Discount",
      key: "value",
      render: (value) => `${value}`,
    },
    {
      label: "Validity",
      key: "start",
      render: (_value, row) =>
        `${formatDate(row.start, false)} ${
          formatDate(row.end) !== "—" ? formatDate(row.end) : ""
        }`.trim(),
    },
    {
      label: "Status",
      key: "status",
      render: (value) => (
        <Badge
          colorPalette={statusColor(value)}
          variant="subtle"
          borderRadius="full"
          px={3}
          py={1}
        >
          {value}
        </Badge>
      ),
    },
    {
      label: "Actions",
      key: "id",
      align: "center",
      render: (_value, row) => (
        <HStack gap={2} justify="center">
          <Button
            size="xs"
            variant="ghost"
            color="#08735d"
            aria-label={`Edit ${row.title}`}
            title="Edit"
            onClick={() => {
              clearNotice();
              setEditingRow(row);
            }}
          >
            <Pencil size={16} />
          </Button>

          <Button
            size="xs"
            variant="ghost"
            color="red.500"
            aria-label={`Delete ${row.title}`}
            title="Delete"
            disabled={deletingId === row.id}
            onClick={() => handleDelete(row)}
          >
            <Trash2 size={16} />
          </Button>
        </HStack>
      ),
    },
  ];

  return (
    <main>
      <Box width="100%" mx="auto" px={4}>
        <section className="listing" id="validity">
          <header>
            <h3>Offers &amp; Coupons</h3>
            <p>
              Create and manage discount offers and coupon codes for your
              customers
            </p>
          </header>

          <div className="listing-toolbar">
            <nav className="tabs" aria-label="Listing type">
              {TABS.map((value) => (
                <button
                  type="button"
                  key={value}
                  aria-pressed={tab === value}
                  className={tab === value ? "active" : ""}
                  onClick={() => selectTab(value)}
                >
                  {value}
                </button>
              ))}
            </nav>

            <div
              className="filters"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                width: "fit-content",
                flex: "0 0 auto",
                marginLeft: "auto",
              }}
            >
              <input
                type="search"
                aria-label="Search by code or title"
                placeholder="Search by code or title..."
                value={search}
                style={{
                  width: "300px",
                  height: "34px",
                  fontSize: "12px",
                  padding: "6px 10px",
                  flex: "none",
                }}
                onChange={(event) => setSearch(event.target.value)}
              />

              <details
                className="filter-disclosure"
                style={{ width: "110px", flex: "none" }}
              >
                <summary>Filters</summary>

                <div className="filter-disclosure__content">
                  <Dropdown
                    aria-label="Filter by status"
                    value={status}
                    options={STATUS_OPTIONS}
                    onChange={setStatus}
                  />

                  <Dropdown
                    aria-label="Filter by type"
                    value={discountType}
                    options={TYPE_OPTIONS}
                    onChange={setDiscountType}
                  />
                </div>
              </details>
            </div>
          </div>

          {loading ? (
            <Text py={6} textAlign="center" color="#98a2b3">
              Loading {tab.toLowerCase()}...
            </Text>
          ) : (
            <Tables headers={headers} data={rows} />
          )}

          <Pagination
            currentPage={currentPage}
            totalItems={totalItems}
            rowsPerPage={pageSize}
            onPageChange={handlePageChange}
          />
        </section>
      </Box>

      {editingRow && (
        <EditValidityForm
          key={`${editingRow.kind}-${editingRow.id}`}
          row={editingRow}
          saving={saving}
          onSubmit={(form) => updateItem(editingRow, form)}
          onClose={() => setEditingRow(null)}
        />
      )}
      <SuccessPopup
        open={notice?.type === "success"}
        onClose={clearNotice}
        title={popup?.title}
        message={popup?.text}
        autoCloseMs={3000}
      />

      <ErrorPopup
        open={notice?.type === "error"}
        onClose={clearNotice}
        title={popup?.title}
        message={popup?.text}
        buttonLabel="Close"
      />
    </main>
  );
}