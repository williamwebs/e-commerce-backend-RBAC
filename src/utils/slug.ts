export const generateSlug = (name: string): string => {
  return name
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[\s\W_]+(?!\s*$)/g, "-")
    .replace(/^-+|-+$/g, "");
};
