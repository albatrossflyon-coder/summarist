export function isBookLocked(book: { subscriptionRequired: boolean } | null, user: { isSubscribed: boolean }) {
  return !!book && book.subscriptionRequired && !user.isSubscribed;
}
