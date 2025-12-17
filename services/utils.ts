import { Account, SortOption } from '../types';

export const formatDate = (timestamp: number): string => {
  const date = new Date(timestamp);
  return `${date.getFullYear()}.${date.getMonth() + 1}.${date.getDate()}`;
};

export const generatePassword = (
  length: number,
  useUpper: boolean,
  useLower: boolean,
  useNumbers: boolean,
  useSymbols: boolean
): string => {
  if (!useUpper && !useLower && !useNumbers && !useSymbols) {
    return '啊！别都关掉啊！Ծ‸Ծ';
  }

  const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lower = 'abcdefghijklmnopqrstuvwxyz';
  const numbers = '0123456789';
  const symbols = '!@#$%^&*()_+~`|}{[]:;?><,./-=';

  let chars = '';
  if (useUpper) chars += upper;
  if (useLower) chars += lower;
  if (useNumbers) chars += numbers;
  if (useSymbols) chars += symbols;

  let password = '';
  for (let i = 0; i < length; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  return password;
};

export const sortAccounts = (accounts: Account[], sortOption: SortOption): Account[] => {
  const sorted = [...accounts];
  switch (sortOption) {
    case SortOption.CREATED_DESC:
      return sorted.sort((a, b) => b.createdAt - a.createdAt);
    case SortOption.CREATED_ASC:
      return sorted.sort((a, b) => a.createdAt - b.createdAt);
    case SortOption.UPDATED_DESC:
      return sorted.sort((a, b) => b.updatedAt - a.updatedAt);
    case SortOption.UPDATED_ASC:
      return sorted.sort((a, b) => a.updatedAt - b.updatedAt);
    case SortOption.NAME_AZ:
      return sorted.sort((a, b) => a.name.localeCompare(b.name));
    case SortOption.NAME_ZA:
      return sorted.sort((a, b) => b.name.localeCompare(a.name));
    default:
      return sorted;
  }
};