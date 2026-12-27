export type BookRating = {
  averageRating: number;
  totalRating: number;
};

export function formatBookRating(book: BookRating): string {
  if (!book.totalRating) return "No ratings yet";
  return `${book.averageRating.toFixed(1)} (${book.totalRating} ratings)`;
}
