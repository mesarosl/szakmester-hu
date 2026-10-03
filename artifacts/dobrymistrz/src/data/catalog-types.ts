export type CatalogGroup = {
  id: string;
  name: string;
};

export type CatalogParent = {
  id: string;
  groupId: string;
  name: string;
  shortDescription: string;
  description: string;
};

export type CatalogChild = {
  id: string;
  parentId: string;
  name: string;
  shortDescription: string;
  description: string;
};

export type CategoryCatalog = {
  groups: CatalogGroup[];
  parents: CatalogParent[];
  children: CatalogChild[];
  meta: {
    sourceUrl: string;
    capturedAt: string;
  };
};