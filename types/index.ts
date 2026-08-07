// types/index.ts
// Tipos globais do projeto

export type {
  User,
  Customer,
  Product,
  Service,
  Order,
  OrderItem,
  Quote,
  QuoteItem,
  Project,
  Document,
  Appointment,
  Transaction,
  Post,
  Category,
} from '@prisma/client'

// Tipos auxiliares
export type ApiResponse<T> = {
  data?: T
  error?: string
  message?: string
}

export type PaginatedResponse<T> = {
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}