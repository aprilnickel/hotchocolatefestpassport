"use client";

import { ToggleWishlistButton } from "./toggle-wishlist-button";
import { ToggleJournalButton } from "./toggle-journal-button";

export function DrinkActions({
  drinkId,
  inWishlist,
  inJournal,
}: {
  drinkId: string;
  inWishlist: boolean;
  inJournal: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-3">
      <ToggleWishlistButton drinkId={drinkId} inWishlist={inWishlist} verbose />
      <ToggleJournalButton drinkId={drinkId} inJournal={inJournal} verbose />
    </div>
  );
}
