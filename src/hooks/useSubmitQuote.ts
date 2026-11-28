import { useMutation, useQueryClient } from '@tanstack/react-query'
import { submitQuote } from '@/services/quote-service'
import type { QuoteInput } from '@/types/quote'

export function useSubmitQuote() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: QuoteInput) => submitQuote(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'quotes'] }),
  })
}
