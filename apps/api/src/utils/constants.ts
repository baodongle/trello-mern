export const WHITELIST_DOMAINS: string[] = []

export const BOARD_TYPES = ['public', 'private'] as const

export const DEFAULT_PAGE = 1
export const DEFAULT_PAGE_SIZE = 12

export const CARD_MEMBER_ACTIONS = ['add', 'remove'] as const

export const USER_ROLES = ['client', 'admin'] as const

export const BOARD_INVITATION_STATUS = [
  'pending',
  'accepted',
  'rejected',
] as const
