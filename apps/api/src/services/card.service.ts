import type { WithId } from 'mongodb'
import type {
  CardSchema,
  Comment,
  CreateCard,
  UpdateCard,
} from '../models/card.model'
import type { UserInfo } from '../models/user.model'
import { cloudinaryProvider } from '../providers/cloudinary.provider'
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

  update = async (
    cardId: string,
    data: UpdateCard,
    userInfo: UserInfo,
    cardCoverFile?: Express.Multer.File,
  ) => {
    let updatedCard: WithId<CardSchema> | null

    if (cardCoverFile) {
      const uploadResult = await cloudinaryProvider.streamUpload(
        cardCoverFile.buffer,
        'card-covers',
      )

      updatedCard = await cardRepository.update(cardId, {
        cover: uploadResult.secure_url,
      })
    } else if (data.comment) {
      const commentData: Comment = {
        ...data.comment,
        commentedAt: new Date(),
        userId: userInfo._id,
        userEmail: userInfo.email,
      }

      updatedCard = await cardRepository.unshiftNewComment(cardId, commentData)
    } else if (data.incomingMember) {
      updatedCard = await cardRepository.updateMembers(
        cardId,
        data.incomingMember,
      )
    } else {
      const updateData = { ...data, updatedAt: new Date() }

      updatedCard = await cardRepository.update(cardId, updateData)
    }

    return updatedCard
  }
}

export const cardService = new CardService()
