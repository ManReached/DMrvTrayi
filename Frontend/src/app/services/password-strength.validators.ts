// import { AbstractControl, ValidationErrors } from "@angular/forms"

// export const PasswordStrengthValidator = function (control: AbstractControl): ValidationErrors | null {

//   let value: string = control.value || '';
//   let msg = "";
//   if (!value) {
//     return null
//   }

//   let upperCaseCharacters = /[A-Z]+/g;
//   let lowerCaseCharacters = /[a-z]+/g;
//   let numberCharacters = /[0-9]+/g;
//   let specialCharacters = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]+/;
//   if (upperCaseCharacters.test(value) === false || lowerCaseCharacters.test(value) === false || numberCharacters.test(value) === false || specialCharacters.test(value) === false) {
//     return {
//       passwordStrength: 'Password must contain at least two of the following: numbers, lowercase letters, uppercase letters, or special characters.'
//     }
//   }
// }

import { AbstractControl, ValidationErrors } from "@angular/forms";

export const PasswordStrengthValidator = function (control: AbstractControl): ValidationErrors | null {

  let value: string = control.value || '';
  if (!value) {
    return null;
  }

  let upperCaseCharacters = /[A-Z]+/g;
  let lowerCaseCharacters = /[a-z]+/g;
  let numberCharacters = /[0-9]+/g;
  let specialCharacters = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]+/;
  
  // Checking if the password meets at least two of the criteria
  let meetsCriteriaCount = 0;
  if (upperCaseCharacters.test(value)) {
    meetsCriteriaCount++;
  }
  if (lowerCaseCharacters.test(value)) {
    meetsCriteriaCount++;
  }
  if (numberCharacters.test(value)) {
    meetsCriteriaCount++;
  }
  if (specialCharacters.test(value)) {
    meetsCriteriaCount++;
  }

  if (meetsCriteriaCount < 2) {
    return {
      passwordStrength: 'Password must contain at least two of the following: numbers, lowercase letters, uppercase letters, or special characters.'
    };
  }

  // Password meets the criteria
  return null;
};