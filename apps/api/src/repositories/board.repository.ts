import { getDb } from '../config/mongodb'
import {
  BOARD_COLLECTION_NAME,
  BOARD_COLLECTION_SCHEMA,
  type BoardSchema,
  type CreateBoardWithSlug,
} from '../models/board.model'

class BoardRepository {
  createNew = async (data: CreateBoardWithSlug) => {
    const validData = this.validateBeforeCreate(data)

    return await getDb()
      .collection<BoardSchema>(BOARD_COLLECTION_NAME)
      .insertOne(validData)
  }

  private validateBeforeCreate = (data: CreateBoardWithSlug) => {
    return BOARD_COLLECTION_SCHEMA.parse(data)
  }
}

export const boardRepository = new BoardRepository()
