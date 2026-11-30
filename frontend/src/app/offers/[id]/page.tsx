import { OfferPage } from "@/components/offers/offer-page/OfferPage";

export default async function OfferRoute({ params }: PageProps<"/offers/[id]">) {
  const { id } = await params;
  return <OfferPage offerId={id} />;
}
