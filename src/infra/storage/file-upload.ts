import { Injectable } from '@nestjs/common'
import { writeFile, mkdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { v4 as uuid } from 'uuid'

@Injectable()
export class FileUploadService {
  private readonly uploadDir = join(process.cwd(), 'uploads', 'events')

  constructor() {
    this.ensureUploadDirectoryExists()
  }

  private async ensureUploadDirectoryExists() {
    if (!existsSync(this.uploadDir)) {
      await mkdir(this.uploadDir, { recursive: true })
    }
  }

  async saveFile(
    file: Express.Multer.File,
    folder: 'icons' | 'banners'
  ): Promise<string> {
    const fileExtension = file.originalname.split('.').pop()
    const fileName = `${uuid()}.${fileExtension}`
    const folderPath = join(this.uploadDir, folder)

    if (!existsSync(folderPath)) {
      await mkdir(folderPath, { recursive: true })
    }

    const filePath = join(folderPath, fileName)

    await writeFile(filePath, file.buffer)

    return `/uploads/events/${folder}/${fileName}`
  }

  getFileExtensions(): string[] {
    return ['jpg', 'jpeg', 'png', 'webp', 'svg']
  }
}
