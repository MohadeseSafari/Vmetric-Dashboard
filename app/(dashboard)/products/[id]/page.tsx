import AppQueryProvider from "@/providers/app-query-provider";
import ProductDetailsPageClient from "@/src/components/products/product-details-page-client";

type ProductDetailsPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function ProductDetailsPage({ params }: ProductDetailsPageProps) {
  const { id } = await params;
  const productId = Number(id);

  return (
    <AppQueryProvider>
      <ProductDetailsPageClient productId={productId} />
    </AppQueryProvider>
  );
}

