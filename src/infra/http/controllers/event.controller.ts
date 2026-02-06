import { PrismaService } from '@/infra/database/prisma/prisma.service'
import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Post,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common'
import { z } from 'zod'
import { CurrentUser } from '@/infra/auth/current-user.decorator'
import { UserPayload } from '@/infra/auth/jwt.strategy'
import { FileUploadService } from '@/infra/storage/file-upload'
import { FileFieldsInterceptor } from '@nestjs/platform-express'

const createEventBodySchema = z.object({
  title: z.string(),
  name: z.string(),
  subtitle: z.string(),
  description: z.string(),
  rules: z.string(),
  organizerContact: z.array(z.string()),
  awards: z.array(z.string()),
  startDate: z.string(),
  endDate: z.string(),
  location: z.string().optional(),
  modalities: z.array(z.string()),
  phaseType: z.enum(['ELIMINATORY', 'ROUND_ROBIN', 'BOTH']),
  eventType: z.enum(['SINGLE', 'MULTIPLE']),
  isPrivate: z.boolean(),
})

type CreateEventBodySchema = z.infer<typeof createEventBodySchema>

interface RawEventFormData {
  title: string
  name: string
  subtitle: string
  description: string
  rules: string
  organizerContact: string
  awards: string
  startDate: string
  endDate: string
  location?: string
  modalities: string
  phaseType: 'ELIMINATORY' | 'ROUND_ROBIN' | 'BOTH'
  eventType: 'SINGLE' | 'MULTIPLE'
  isPrivate: string
}

interface EventFiles {
  icon?: Express.Multer.File[]
  banner?: Express.Multer.File[]
}

@Controller('/event')
export class EventController {
  constructor(
    private prisma: PrismaService,
    private fileUploadService: FileUploadService
  ) {}

  private parseFormData(rawData: RawEventFormData): CreateEventBodySchema {
    try {
      return {
        title: rawData.title,
        name: rawData.name,
        subtitle: rawData.subtitle,
        description: rawData.description,
        rules: rawData.rules,
        organizerContact: JSON.parse(rawData.organizerContact),
        awards: JSON.parse(rawData.awards),
        startDate: rawData.startDate,
        endDate: rawData.endDate,
        location: rawData.location,
        modalities: JSON.parse(rawData.modalities),
        phaseType: rawData.phaseType,
        eventType: rawData.eventType,
        isPrivate: rawData.isPrivate === 'true',
      }
    } catch (error) {
      throw new BadRequestException(
        'Formato de dados inválido - verifique se os arrays estão em formato JSON válido'
      )
    }
  }

  @Post()
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'icon', maxCount: 1 },
        { name: 'banner', maxCount: 1 },
      ],
      {
        limits: {
          fileSize: 5 * 1024 * 1024, // 5MB limit
        },
        fileFilter: (req, file, callback) => {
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
  async create(
    @Body() rawBody: RawEventFormData, // Tipagem específica para dados brutos
    @UploadedFiles() files: EventFiles,
    @CurrentUser() currentUser: UserPayload
  ) {
    // Parse e validação dos dados
    const parsedData = this.parseFormData(rawBody)
    const validatedData = createEventBodySchema.parse(parsedData)

    const {
      title,
      name,
      subtitle,
      description,
      rules,
      organizerContact,
      awards,
      startDate,
      endDate,
      location,
      modalities,
      phaseType,
      eventType,
      isPrivate,
    } = validatedData

    let iconUrl: string | undefined
    let bannerUrl: string | undefined

    if (files.icon?.[0]) {
      iconUrl = await this.fileUploadService.saveFile(files.icon[0], 'icons')
    }

    if (files.banner?.[0]) {
      bannerUrl = await this.fileUploadService.saveFile(
        files.banner[0],
        'banners'
      )
    }

    const result = await this.prisma.event.create({
      data: {
        creatorId: currentUser.sub,
        title,
        name,
        subtitle,
        description,
        rules,
        organizerContact,
        awards,
        startDate,
        endDate,
        location,
        modalities,
        phaseType,
        eventType,
        isPrivate,
        iconUrl,
        bannerUrl,
      },
    })

    return result
  }

  @Get()
  async fetch() {
    const events = await this.prisma.event.findMany({
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            username: true,
          },
        },
        _count: {
          select: {
            participants: true,
          },
        },
      },
    })
    return events
  }

  @Get('/:eventId')
  async fetchById(@Param('eventId') eventId: string) {
    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            username: true,
            profile: {
              select: {
                avatarUrl: true,
                bio: true,
              },
            },
          },
        },
        participants: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                username: true,
                profile: {
                  select: {
                    avatarUrl: true,
                  },
                },
              },
            },
          },
        },
      },
    })

    if (!event) {
      throw new BadRequestException('Evento não encontrado')
    }

    return event
  }
}
