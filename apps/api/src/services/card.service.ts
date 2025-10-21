import type { CreateCard } from '../models/card.model'
import { cardRepository } from '../repositories/card.repository'
import { columnRepository } from '../repositories/column.repository'

class CardService {
  createNew = async (body: CreateCard) => {
    const createdCard = await cardRepository.createNew(body)
    const newCard = await cardRepository.findOneById(createdCard.insertedId)

    if (newCard) {
      await columnRepository.pushCardOrderIds(newCard)
    }

    return createdCard
  }
}

export const cardService = new CardService()
