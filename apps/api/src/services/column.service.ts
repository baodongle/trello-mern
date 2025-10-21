import { StatusCodes } from 'http-status-codes'
import type { CreateColumn, UpdateColumn } from '../models/column.model'
import { boardRepository } from '../repositories/board.repository'
import { cardRepository } from '../repositories/card.repository'
import { columnRepository } from '../repositories/column.repository'
import ApiError from '../utils/api-error'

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

  update = async (columnId: string, data: UpdateColumn) => {
    const updatedColumn = await columnRepository.update(columnId, data)

    if (!updatedColumn) {
      throw new ApiError(StatusCodes.NOT_FOUND, 'Column not found!')
    }

    return updatedColumn
  }

  deleteItem = async (columnId: string) => {
    const targetColumn = await columnRepository.findOneById(columnId)

    if (!targetColumn) {
      throw new ApiError(StatusCodes.NOT_FOUND, 'Column not found!')
    }

    await columnRepository.deleteOneById(columnId)
    await cardRepository.deleteManyByColumnId(columnId)
    await boardRepository.pullColumnOrderIds(targetColumn)
  }
}

export const columnService = new ColumnService()
