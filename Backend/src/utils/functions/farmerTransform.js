module.exports = function transformFarmer(farmer) {
  if (!farmer) return farmer;

  const data = { ...farmer };

  data.aadhaarPhoto =
    typeof data.aadhaarPhoto === "object"
      ? data.aadhaarPhoto?.url || ""
      : data.aadhaarPhoto || "";

  data.aadhaarPhotoFront =
    typeof data.aadhaarPhotoFront === "object"
      ? data.aadhaarPhotoFront?.url || ""
      : data.aadhaarPhotoFront || "";

  data.aadhaarPhotoBack =
    typeof data.aadhaarPhotoBack === "object"
      ? data.aadhaarPhotoBack?.url || ""
      : data.aadhaarPhotoBack || "";

  data.bankPassbookPhoto =
    typeof data.bankPassbookPhoto === "object"
      ? data.bankPassbookPhoto?.url || ""
      : data.bankPassbookPhoto || "";

  data.consent_document =
    typeof data.consent_document === "object"
      ? data.consent_document?.url || ""
      : data.consent_document || "";

  return data;
};