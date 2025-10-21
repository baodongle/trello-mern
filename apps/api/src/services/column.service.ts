import type { CreateColumn } from '../models/column.model'
import { boardRepository } from '../repositories/board.repository'
import { columnRepository } from '../repositories/column.repository'

class ColumnService {
  createNew = async (body: CreateColumn) => {
    const createdColumn = await columnRepository.createNew(body)
    const newColumn = await columnRepository.findOneById(
      createdColumn.insertedId,
    )

    if (newColumn) {
      await boardRepository.pushColumnOrderIds(newColumn)
    }

    return createdColumn
  }
}

export const columnService = new ColumnService()
