const FIELD_STATUS = {
   UNVERIFIED:"UNVERIFIED",
   VERIFIED:"VERIFIED",
   EDIT_REQUESTED:"EDIT_REQUESTED",
   CLARIFICATION_REQUESTED:"CLARIFICATION_REQUESTED"
};

const OVERALL_STATUS = {
   PENDING_VERIFICATION:"PENDING_VERIFICATION",
   IN_REVIEW:"IN_REVIEW",
   VERIFIED:"VERIFIED",
   EDIT_REQUESTED:"EDIT_REQUESTED",
   CLARIFICATION_REQUESTED:"CLARIFICATION_REQUESTED"
};

const MANDATORY_VERIFICATION_FIELDS =
   Object.freeze({

      Farmerdetails: [
         "farmerName",
         "farmerMobile",
         "aadhaarNumber",
         "aadhaarPhotoFront",
         "aadhaarPhotoBack",
         "bankPassbookPhoto",
         "villageName",
         "blockName",
         "districtName",
         "accountNumber"
      ],

      PlotDetails: [
         "villageName",
         "blockName",
         "districtName",
         "totalAreaUnderProjectInAcres",
         "totalLandOwnedInAcres",
      ]
});


module.exports = {
  FIELD_STATUS,
  OVERALL_STATUS,
  MANDATORY_VERIFICATION_FIELDS
};
