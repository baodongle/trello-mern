import { StatusCodes } from 'http-status-codes'
import type { CreateCard, UpdateCard } from '../models/card.model'
import { cardRepository } from '../repositories/card.repository'
import { columnRepository } from '../repositories/column.repository'
import ApiError from '../utils/api-error'

class CardService {
  createNew = async (body: CreateCard) => {
    const createdCard = await cardRepository.createNew(body)
    const newCard = await cardRepository.findOneById(createdCard.insertedId)

    if (newCard) {
      await columnRepository.pushCardOrderIds(newCard)
    }

    return createdCard
  }

  update = async (cardId: string, data: UpdateCard) => {
    const updatedCard = await cardRepository.update(cardId, data)

    if (!updatedCard) {
      throw new ApiError(StatusCodes.NOT_FOUND, 'Card not found!')
    }

    return updatedCard
  }
}

export const cardService = new CardService()
