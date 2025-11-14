class FormatFunctions {
  hideEmail(email: string) {
    const parts = email.split("@");

    const hiddenPart = parts[0].slice(0, 3) + "*".repeat(parts[0].length - 3);

    return `${hiddenPart}@${parts[1]}`;
  }

  hidePhoneNumber(phoneNumber: string) {
    const cleanedPhoneNumber = phoneNumber.replace(/\D/g, "");

    const firstFourDigits = cleanedPhoneNumber.slice(0, 5);
    const lastTwoDigits = cleanedPhoneNumber.slice(-2);

    const hiddenDigits = cleanedPhoneNumber.slice(5, -2).replace(/\d/g, "*");

    return `${firstFourDigits}${hiddenDigits}${lastTwoDigits}`;
  }
}
const formatFunctions = new FormatFunctions();
export default formatFunctions

