/**
 * Shopify GraphQL Helper Service
 * Real implementation of Shopify API calls
 */

interface ShopifyProduct {
  id: string;
  title: string;
  handle: string;
  variants: {
    nodes: Array<{
      id: string;
      price: string;
    }>;
  };
}

interface ProductInput {
  title: string;
  productType: string;
  vendor: string;
  tags: string[];
  variants: Array<{
    price: string;
    inventoryManagement?: string;
    requiresShipping: boolean;
    weight?: number;
    weightUnit?: string;
  }>;
  status: string;
  metafields: Array<{
    namespace: string;
    key: string;
    value: string;
    type?: string;
  }>;
}

export class ShopifyService {
  /**
   * Create a product in Shopify
   */
  static async createProduct(
    admin: any,
    input: ProductInput
  ): Promise<{ success: boolean; product?: ShopifyProduct; error?: string }> {
    try {
      const response = await admin.graphql(
        `#graphql
        mutation createProduct($input: ProductInput!) {
          productCreate(input: $input) {
            product {
              id
              title
              handle
              variants(first: 1) {
                nodes {
                  id
                  price
                }
              }
            }
            userErrors {
              field
              message
            }
          }
        }`,
        {
          variables: {
            input: {
              title: input.title,
              productType: input.productType,
              vendor: input.vendor,
              tags: input.tags,
              variants: input.variants.map((v) => ({
                price: v.price,
                inventoryManagement: null,
                requiresShipping: v.requiresShipping,
                weight: v.weight || 1,
                weightUnit: v.weightUnit || "KILOGRAMS",
              })),
              status: input.status,
              metafields: input.metafields.map((m) => ({
                namespace: m.namespace,
                key: m.key,
                value: m.value,
                type: m.type || "json",
              })),
            },
          },
        }
      );

      const result = await response.json();

      if (result.data?.productCreate?.userErrors?.length > 0) {
        const error = result.data.productCreate.userErrors[0];
        console.error("Shopify product creation error:", error);
        return {
          success: false,
          error: `${error.field}: ${error.message}`,
        };
      }

      return {
        success: true,
        product: result.data.productCreate.product,
      };
    } catch (error) {
      console.error("Failed to create Shopify product:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * Delete a product from Shopify
   */
  static async deleteProduct(
    admin: any,
    productId: string
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await admin.graphql(
        `#graphql
        mutation productDelete($input: ProductDeleteInput!) {
          productDelete(input: $input) {
            deletedProductId
            userErrors {
              field
              message
            }
          }
        }`,
        {
          variables: {
            input: {
              id: productId,
            },
          },
        }
      );

      const result = await response.json();

      if (result.data?.productDelete?.userErrors?.length > 0) {
        const error = result.data.productDelete.userErrors[0];
        console.error("Shopify product deletion error:", error);
        return {
          success: false,
          error: `${error.field}: ${error.message}`,
        };
      }

      return { success: true };
    } catch (error) {
      console.error("Failed to delete Shopify product:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * Check if a product is used in any orders
   */
  static async checkProductInOrders(
    admin: any,
    productId: string
  ): Promise<{ isUsed: boolean; orderCount: number }> {
    try {
      // Extract numeric ID from GID
      const numericId = productId.replace("gid://shopify/Product/", "");

      const response = await admin.graphql(
        `#graphql
        query getOrdersByProduct($query: String!) {
          orders(first: 10, query: $query) {
            edges {
              node {
                id
                name
                createdAt
              }
            }
          }
        }`,
        {
          variables: {
            query: `product_id:${numericId}`,
          },
        }
      );

      const result = await response.json();
      const orders = result.data?.orders?.edges || [];

      return {
        isUsed: orders.length > 0,
        orderCount: orders.length,
      };
    } catch (error) {
      console.error("Failed to check product in orders:", error);
      // On error, be conservative and assume it might be used
      return { isUsed: true, orderCount: 0 };
    }
  }

  /**
   * Get product details by ID
   */
  static async getProduct(
    admin: any,
    productId: string
  ): Promise<{ success: boolean; product?: any; error?: string }> {
    try {
      const response = await admin.graphql(
        `#graphql
        query getProduct($id: ID!) {
          product(id: $id) {
            id
            title
            handle
            status
            tags
            createdAt
            variants(first: 10) {
              nodes {
                id
                price
                inventoryQuantity
              }
            }
            metafields(first: 10) {
              nodes {
                namespace
                key
                value
              }
            }
          }
        }`,
        {
          variables: {
            id: productId,
          },
        }
      );

      const result = await response.json();

      if (!result.data?.product) {
        return {
          success: false,
          error: "Product not found",
        };
      }

      return {
        success: true,
        product: result.data.product,
      };
    } catch (error) {
      console.error("Failed to get product:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * Batch delete products (for cleanup operations)
   */
  static async batchDeleteProducts(
    admin: any,
    productIds: string[]
  ): Promise<{ successCount: number; errorCount: number; errors: string[] }> {
    const results = {
      successCount: 0,
      errorCount: 0,
      errors: [] as string[],
    };

    // Process in batches of 10 to avoid rate limiting
    const batchSize = 10;
    for (let i = 0; i < productIds.length; i += batchSize) {
      const batch = productIds.slice(i, i + batchSize);

      await Promise.all(
        batch.map(async (productId) => {
          const result = await this.deleteProduct(admin, productId);
          if (result.success) {
            results.successCount++;
          } else {
            results.errorCount++;
            results.errors.push(`${productId}: ${result.error}`);
          }
        })
      );

      // Wait between batches to avoid rate limiting
      if (i + batchSize < productIds.length) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }

    return results;
  }

  /**
   * Update product metafields
   */
  static async updateProductMetafield(
    admin: any,
    productId: string,
    namespace: string,
    key: string,
    value: string
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await admin.graphql(
        `#graphql
        mutation updateProductMetafield($productId: ID!, $metafields: [MetafieldsSetInput!]!) {
          metafieldsSet(metafields: $metafields) {
            metafields {
              id
              namespace
              key
              value
            }
            userErrors {
              field
              message
            }
          }
        }`,
        {
          variables: {
            productId,
            metafields: [
              {
                ownerId: productId,
                namespace,
                key,
                value,
                type: "json",
              },
            ],
          },
        }
      );

      const result = await response.json();

      if (result.data?.metafieldsSet?.userErrors?.length > 0) {
        const error = result.data.metafieldsSet.userErrors[0];
        return {
          success: false,
          error: `${error.field}: ${error.message}`,
        };
      }

      return { success: true };
    } catch (error) {
      console.error("Failed to update product metafield:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }
}
