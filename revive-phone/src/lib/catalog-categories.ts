export interface CatalogCategory {
    id: string;
    name: string;
    slug: string;
  }
  
  // Slugs are stable URL keys; IDs are the product foreign keys.
  export function categoryFromParam(
    value: string | null,
    categories: CatalogCategory[],
  ): string | null {
    return categories.find((category) => category.slug === value)?.slug ?? null;
  }
  
  export function categoryIdsForSlugs(
    slugs: string[],
    categories: CatalogCategory[],
  ): Set<string> {
    const selected = new Set(slugs);
    return new Set(
      categories.filter((category) => selected.has(category.slug)).map((category) => category.id),
    );
  }
  