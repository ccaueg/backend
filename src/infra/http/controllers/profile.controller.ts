import { CurrentUser } from '@/infra/auth/current-user.decorator'
import { UserPayload } from '@/infra/auth/jwt.strategy'
import { PrismaService } from '@/infra/database/prisma/prisma.service'
import { FileUploadService } from '@/infra/storage/file-upload'
import {
  Controller,
  Get,
  Put,
  Body,
  UploadedFiles,
  UseInterceptors,
  BadRequestException,
  Param,
} from '@nestjs/common'
import { FileFieldsInterceptor } from '@nestjs/platform-express'
import { z } from 'zod'

const updateProfileBodySchema = z.object({
  bio: z.string().optional(),
  phone: z.string().optional(),
})

interface RawProfileFormData {
  bio?: string
  phone?: string
}

interface ProfileFiles {
  icon?: Express.Multer.File[]
  banner?: Express.Multer.File[]
}

@Controller('/profile')
export default class ProfileController {
  constructor(
    private prisma: PrismaService,
    private fileUploadService: FileUploadService
  ) {}

  @Get()
  async fetch(@CurrentUser() userPayload: UserPayload) {
    const userId = userPayload.sub
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        event: true,
      },
    })

    if (!user) {
      throw new BadRequestException('Usuário não encontrado')
    }

    return {
      name: user.name,
      username: user.username,
      email: user.email,
      profile: user.profile
        ? {
            bio: user.profile.bio,
            phone: user.profile.phone,
            avatarUrl: user.profile.avatarUrl,
            bannerUrl: user.profile.bannerUrl,
          }
        : null,
      event: user.event,
    }
  }

  @Get('/:userId')
  async fetchById(@Param('userId') userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        event: true,
      },
    })

    if (!user) {
      throw new BadRequestException('Usuário não encontrado')
    }

    return {
      name: user.name,
      username: user.username,
      email: user.email,
      profile: user.profile
        ? {
            bio: user.profile.bio,
            phone: user.profile.phone,
            avatarUrl: user.profile.avatarUrl,
            bannerUrl: user.profile.bannerUrl,
          }
        : null,
      event: user.event,
    }
  }

  @Put()
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'icon', maxCount: 1 },
        { name: 'banner', maxCount: 1 },
      ],
      {
        limits: {
          fileSize: 5 * 1024 * 1024,
        },
        fileFilter: (_, file, callback) => {
          const allowedExtensions = ['jpg', 'jpeg', 'png', 'webp', 'svg']
          const fileExtension = file.originalname
            .split('.')
            .pop()
            ?.toLowerCase()

          if (allowedExtensions.includes(fileExtension || '')) {
            callback(null, true)
          } else {
            callback(
              new BadRequestException(
                'Formato de arquivo não suportado. Use: jpg, jpeg, png, webp, svg'
              ),
              false
            )
          }
        },
      }
    )
  )
  async updateProfile(
    @Body() rawBody: RawProfileFormData,
    @UploadedFiles() files: ProfileFiles,
    @CurrentUser() currentUser: UserPayload
  ) {
    const validatedData = updateProfileBodySchema.parse(rawBody)
    const { bio, phone } = validatedData

    let avatarUrl: string | undefined
    let bannerUrl: string | undefined

    if (files.icon?.[0]) {
      avatarUrl = await this.fileUploadService.saveFile(files.icon[0], 'icons')
    }

    if (files.banner?.[0]) {
      bannerUrl = await this.fileUploadService.saveFile(
        files.banner[0],
        'banners'
      )
    }

    const updateData = {
      ...(bio !== undefined && { bio }),
      ...(phone !== undefined && { phone }),
      ...(avatarUrl && { avatarUrl }),
      ...(bannerUrl && { bannerUrl }),
    }

    const data = await this.prisma.userProfile.upsert({
      where: { userId: currentUser.sub },
      update: updateData,
      create: {
        userId: currentUser.sub,
        ...updateData,
      },
    })

    return data
  }
}
