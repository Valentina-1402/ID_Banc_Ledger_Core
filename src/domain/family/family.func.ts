export const GenerateFamilyUniqueId = (family_name: string) => {
  return (
    'SCHOOLABLE_FAMILY_' +
    Date.now().toString() +
    '_' +
    family_name.replace(/[^A-Z0-9]/gi, '').toUpperCase()
  );
};
