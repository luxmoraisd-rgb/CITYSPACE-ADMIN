import axiosClient from "./axios.js";

const SESSION_KEY = "cityspace-admin-session";

function getStoredAccessToken() {
  try {
    const session = JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
    return session?.accessToken || "";
  } catch {
    return "";
  }
}

function withAuthToken(accessToken) {
  return accessToken
    ? { headers: { Authorization: `Bearer ${accessToken}` } }
    : {};
}

export async function loginAdmin(credentials) {
  const response = await axiosClient.post("login/", credentials);
  return response.data;
}

export async function requestPasswordReset(email) {
  const response = await axiosClient.post("forgot-password/", { email });
  return response.data;
}

export async function verifyAdminOtp(email, otp) {
  const response = await axiosClient.post("verify-otp/", { email, otp });
  return response.data;
}

export async function resendAdminOtp(email) {
  const response = await axiosClient.post("resend-otp/", { email });
  return response.data;
}

export async function logoutAdmin(accessToken = getStoredAccessToken()) {
  const response = await axiosClient.post(
    "logout/",
    {},
    withAuthToken(accessToken)
  );
  return response.data;
}

// offers and coupons management APIs

export async function getAllCoupons(params = {}) {
  const response = await axiosClient.get("coupons", {
    params: params,
  });

  return response.data;
}

export async function getCouponSummary() {
  const response = await axiosClient.get("coupons/summary");
  return response.data;
}


export const generateCouponCodeApi = async () => {
  const response = await axiosClient.get("coupons/generate-code");
  return response.data;
};

export const checkCouponCodeApi = async (couponCode) => {
  const response = await axiosClient.get("coupons/check-code", {
    params: { couponCode },
  });
  return response.data;
};

export const createCouponApi = async (payload) => {
  const response = await axiosClient.post("coupons", payload, {
    headers: {
      adminId: "ADM001",
    },
  });

  return response.data;
};

export const getAllOffers = async (params = {}) => {
  const response = await axiosClient.get("offers", { params });
  return response.data;
};

export const getOfferSummary = async () => {
  const response = await axiosClient.get("offers/summary");

  return response.data;
};

// export const createOfferApi = async (payload, adminId) => {
//   const response = await axiosClient.post("offers", payload, {
//     headers: adminId ? { adminId } : {},
//   });
export const createOfferApi = async (payload, adminId = "ADM001") => {
  const response = await axiosClient.post("offers", payload, {
    headers: {
      "Content-Type": "application/json",
      adminId,
    },
  });

  return response.data;
};

const PROMO_CODE_ADMIN_ID = "ADM001";

const promoCodeHeaders = {
  "Content-Type": "application/json",
  adminId: PROMO_CODE_ADMIN_ID,
};

export const getAllPromoCodesApi = async (params = {}) => {
  const response = await axiosClient.get("promo-codes", {
    params,
  });

  return response.data;
};

export const getPromoCodeByIdApi = async (promoCodeId) => {
  const response = await axiosClient.get(
    `promo-codes/${promoCodeId}`
  );

  return response.data;
};


export const createPromoCodeApi = async (payload) => {
  const response = await axiosClient.post(
    "promo-codes",
    payload,
    {
      headers: promoCodeHeaders,
    }
  );

  return response.data;
};

export const updatePromoCodeApi = async (
  promoCodeId,
  payload
) => {
  const response = await axiosClient.put(
    `promo-codes/${promoCodeId}`,
    payload,
    {
      headers: promoCodeHeaders,
    }
  );

  return response.data;
};

export const updatePromoCodeStatusApi = async (
  promoCodeId,
  payload
) => {
  const response = await axiosClient.patch(
    `promo-codes/${promoCodeId}/status`,
    payload,
    {
      headers: promoCodeHeaders,
    }
  );

  return response.data;
};

export const deletePromoCodeApi = async (promoCodeId) => {
  const response = await axiosClient.delete(
    `promo-codes/${promoCodeId}`,
    {
      headers: promoCodeHeaders,
    }
  );

  return response.data;
};

export const getPromoCodeSummaryApi = async () => {
  const response = await axiosClient.get(
    "promo-codes/summary"
  );

  return response.data;
};

export const getPromoCodeReferralsApi = async (promoCodeId) => {
  const response = await axiosClient.get(
    `promo-codes/${promoCodeId}/referrals`
  );

  return response.data;
};

export const getOfferAnalyticsSummaryApi = async (params = {}, config = {}) => {
  const response = await axiosClient.get("offers/analytics/summary", {
    params,
    ...config,
  });
  return response.data;
};


export const getCampaignPerformanceApi = async (params = {}, config = {}) => {
  const response = await axiosClient.get(
    "offers/analytics/campaign-performance",
    { params, ...config }
  );
  return response.data; 
};

export const updateOfferApi = async (offerId, payload, adminId = "ADM001") => {
  const response = await axiosClient.put(`offers/${offerId}`, payload, {
    headers: { "Content-Type": "application/json", adminId },
  });
  return response.data;
};

export const deleteOfferApi = async (offerId, adminId = "ADM001") => {
  const response = await axiosClient.delete(`offers/${offerId}`, {
    headers: { adminId },
  });
  return response.data;
};

export const updateCouponApi = async (couponId, payload, adminId = "ADM001") => {
  const response = await axiosClient.put(`coupons/${couponId}`, payload, {
    headers: { "Content-Type": "application/json", adminId },
  });
  return response.data;
};

export const deleteCouponApi = async (couponId, adminId = "ADM001") => {
  const response = await axiosClient.delete(`coupons/${couponId}`, {
    headers: { adminId },
  });
  return response.data;
};
