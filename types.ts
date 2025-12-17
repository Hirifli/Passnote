
export enum ThemeMode {
  LIGHT = 'light',
  DARK = 'dark',
  SYSTEM = 'system',
}

export enum SortOption {
  CREATED_DESC = 'created_desc',
  CREATED_ASC = 'created_asc',
  NAME_AZ = 'name_az',
  NAME_ZA = 'name_za',
  UPDATED_DESC = 'updated_desc',
  UPDATED_ASC = 'updated_asc',
}

export enum ViewMode {
  GRID = 'grid',
  LIST = 'list',
}

export interface Account {
  id: string;
  name: string;      // The title/name of the service (e.g., Google)
  username: string;  // The actual account username/email (e.g., user@gmail.com)
  password: string;  // Encrypted password
  categoryId: string;
  tags: string[];
  note?: string;     // Optional notes/remarks
  favorite?: boolean; // New field for v2.0.1
  createdAt: number; // timestamp
  updatedAt: number; // timestamp
  deletedAt?: number; // timestamp if soft deleted
}

export interface Category {
  id: string;
  name: string;
  icon: string;
}

export interface WebDAVConfig {
  enabled: boolean;
  url: string;
  username?: string;
  password?: string;
}

export interface AppSettings {
  theme: ThemeMode;
  webdav: WebDAVConfig; // Reverted to webdav
}

export interface AppState {
  accounts: Account[];
  categories: Category[];
  tags: string[];
  searchHistory: string[];
  settings: AppSettings;
}
