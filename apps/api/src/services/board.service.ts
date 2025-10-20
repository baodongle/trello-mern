import slug from 'slug'
import type { CreateBoard, CreateBoardWithSlug } from '../models/board.model'
import { boardRepository } from '../repositories/board.repository'

class BoardService {
  createNew = (body: CreateBoard) => {
    const newBoard: CreateBoardWithSlug = {
      ...body,
      slug: slug(body.title),
    }

    return boardRepository.createNew(newBoard)
  }
}

export const boardService = new BoardService()
