import { apiClient } from '@/lib/api-client'
import { paymentResultSchema } from './schema'

export const paymentApi = {
  confirm: (reference: string, status: 'success' | 'failure') =>
    apiClient
      .get(`payments/${reference}/${status}`)
      .json()
      .then(paymentResultSchema.parse),
}
