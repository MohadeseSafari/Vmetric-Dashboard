import AppQueryProvider from "@/providers/app-query-provider";
import ProductsPageClient from "@/src/components/products/products-page-client";
import { Suspense } from "react";

export default function ProductsPage() {
  return (
    <AppQueryProvider>
      <Suspense fallback={null}>
        <ProductsPageClient />
      </Suspense>
    </AppQueryProvider>
  );
}



