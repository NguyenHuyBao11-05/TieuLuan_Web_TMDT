export function getDiscount(book) {
  if (!book.originalPrice || book.originalPrice <= book.price) {
    return 0
  }
  return Math.round((1 - book.price / book.originalPrice) * 100)
}
