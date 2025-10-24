export const getFirstName = (fullName?: string | null): string => {
  if (!fullName) {
    return '';
  }
  return fullName.split(' ')[0];
};
