import ProductDetailsPageClient from "@/src/components/products/product-details-page-client";
import AppQueryProvider from "@/providers/app-query-provider";

type LocalizedProductDetailsPageProps = {
  params: Promise<{
    id: string;
    locale: string;
  }>;
};

export default async function LocalizedProductDetailsPage({
  params
}: LocalizedProductDetailsPageProps) {
  const { id } = await params;
  const productId = Number(id);

  return (
    <AppQueryProvider>
      <ProductDetailsPageClient productId={productId} />
    </AppQueryProvider>
  );
}

