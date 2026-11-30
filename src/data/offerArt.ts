/* Visuals shown in an offer's sheet, keyed by offer name. Files live in public/assets/offer-art. */
export interface OfferArt {
  src: string;
  alt: string;
  caption: string;
}
export const OFFER_ART: Record<string, OfferArt[]> = {
  'The January Delulu Club': [
    {
      src: '/assets/offer-art/delulu-club-member-card.jpg',
      alt: 'A member adding a star sticker to her Delulu Club card on the studio wall',
      caption: 'The member card: a sticker for every class, rewards at 16 and 20 classes.',
    },
    {
      src: '/assets/offer-art/delulu-club-studio-wall.jpg',
      alt: 'A studio corkboard covered in Delulu Club cards with coloured star stickers',
      caption: 'The Delulu Club wall: every new member’s card on display through January.',
    },
  ],
};
