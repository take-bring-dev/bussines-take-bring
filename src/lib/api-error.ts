type Translator = {
  (key: string): string;
  has: (key: string) => boolean;
};

const ERROR_KEYS: Record<string, string> = {
  Unauthorized: "unauthorized",
  Forbidden: "forbidden",
  "Not found": "notFound",
  "Valid email is required.": "validEmail",
  "Password must be at least 10 characters.": "passwordMin",
  "Account type is required.": "accountTypeRequired",
  "An account with this email already exists.": "emailExists",
  "Invalid account type.": "invalidAccountType",
  "Registration failed. Please try again.": "registrationFailed",
  "Invalid payload": "invalidPayload",
  "User not found.": "userNotFound",
  "Cannot approve — missing required docs.": "kycMissingDocs",
  "Enter a rejection reason.": "kycRejectReason",
  "Enter the insurance start date and expiry date.": "insuranceDatesRequired",
  "Insurance expiry must be after the start date.": "insuranceDateOrder",
  "This insurance policy has already expired.": "insuranceExpired",
  "Accept the refrigerated transport notice before sending documents.":
    "refrigeratedConsentRequired",
  "This account is not rejected.": "kycNotRejected",
  "Upload all required EU KYC documents first.": "uploadKycFirst",
  "Admins do not upload KYC.": "adminsNoKyc",
  "Invalid document type.": "invalidDocType",
  "File required.": "fileRequired",
  "Only PDF, JPG, PNG, or WebP allowed.": "badFileType",
  "File too large (max 5 MB).": "fileTooLarge",
  "KYC approval required. Upload EU compliance documents and wait for admin approval.":
    "kycRequired",
  "Price is required when submitting a load.": "priceRequired",
  "Enter load length, width, and height in cm.": "needDimensions",
  "Describe the dangerous goods.": "needDangerousGoods",
  "This refrigerated load needs a refrigerated vehicle.": "needRefrigeratedVehicle",
  "Assign a refrigerated truck for this load.": "needRefrigeratedTruck",
  "Assign a refrigerated truck before pickup.": "needRefrigeratedPickup",
  "Submit the temperature report before marking delivered.": "needTempReportApi",
  "Enter the delivery temperature in °C.": "needDeliveryTemp",
  "Temperature report can be submitted during the job.": "tempReportDuringJob",
  "Could not create load.": "loadCreateFailed",
  "Valid price required.": "validPrice",
  "Load is not open for offers.": "loadNotOpenOffers",
  "You already applied to this load.": "alreadyApplied",
  "Invalid vehicle.": "invalidVehicle",
  "Invalid driver.": "invalidDriver",
  "Load not found.": "loadNotFound",
  "Load is not waiting for admin publish.": "publishNotWaiting",
  "applicationId required.": "applicationIdRequired",
  "Load already closed.": "loadClosed",
  "Invalid application.": "invalidApplication",
  "Load is not open for awarding.": "loadNotOpenAward",
  "Only the awarded carrier can update this load.": "onlyAwardedCarrier",
  "status must be IN_TRANSIT or DELIVERED.": "statusInvalid",
  "Company profile required.": "companyRequired",
  "No awarded application for this load.": "noAwardedApplication",
  "Full name and email are required.": "nameEmailRequired",
  "Vehicle not found.": "vehicleNotFound",
  "That truck is already assigned to another driver.": "truckAssigned",
  "A user with this email already exists.": "emailExistsUser",
  "Label and plate number are required.": "labelPlateRequired",
  "Valid payload kg required.": "payloadKgRequired",
  "Driver not found.": "driverNotFound",
  "Driver has no login user.": "noDriverLogin",
  "Could not update vehicle.": "vehicleUpdateFailed",
  "No fleet driver profile linked to this login.": "gpsNoDriver",
  "No driver profile.": "gpsNoProfile",
  "Could not create token.": "gpsTokenFailed",
  "Configure Traccar Client before using the dashboard.": "traccarRequired",
  "Nothing to update": "nothingToUpdate",
  "Language must be English, German, or Romanian.": "languageInvalid",
  "N/A": "notApplicable",
};

/** Map API English errors to the active UI language. Unknown errors use the fallback. */
export function translateApiError(
  t: Translator,
  error: unknown,
  fallback: string,
): string {
  if (typeof error !== "string" || !error.trim()) return fallback;
  const key = ERROR_KEYS[error];
  if (key && t.has(key)) return t(key);
  if (error.startsWith("Cannot approve")) {
    return t.has("kycMissingDocs") ? t("kycMissingDocs") : fallback;
  }
  if (error.startsWith("Cannot set ")) {
    return t.has("cannotChangeStatus") ? t("cannotChangeStatus") : fallback;
  }
  return fallback;
}
