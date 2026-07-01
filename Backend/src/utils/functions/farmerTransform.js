module.exports = function transformFarmer(farmer) {
  if (!farmer) return farmer;
    const data = {...farmer,
    aadhaarPhotoFront: farmer.aadhaarPhotoFront?.url || "",
    aadhaarPhotoBack: farmer.aadhaarPhotoBack?.url || "",
    bankPassbookPhoto: farmer.bankPassbookPhoto?.url || "",
    consent_document: farmer.consent_document?.url || "",
  };
  if(farmer.aadhaarPhoto){
    data.aadhaarPhoto = farmer.aadhaarPhoto?.url || "";
  }
  return data;
};