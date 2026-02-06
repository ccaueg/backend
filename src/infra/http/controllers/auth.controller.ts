import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Get,
  Post,
  UnauthorizedException,
  UsePipes,
  Put,
} from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { compare, hash } from 'bcryptjs'
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation.pipe'
import { PrismaService } from '@/infra/database/prisma/prisma.service'
import { z } from 'zod'
import { Public } from '@/infra/auth/public'
import { CurrentUser } from '@/infra/auth/current-user.decorator'
import { UserPayload } from '@/infra/auth/jwt.strategy'
import { RegisterUserUseCase } from '@/domain/sportize/application/use-cases/register-user'
import { UserAlreadyExistsError } from '@/domain/sportize/application/use-cases/errors/user-already-exists-error'

const registerBodySchema = z.object({
  name: z.string().min(3),
  username: z.string().min(3),
  email: z.string().email(),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
})

const loginBodySchema = z.object({
  username: z.string().optional(),
  email: z.string().email().optional(),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
})

const forgotPasswordBodySchema = z.object({
  email: z.string().email(),
})

const changePasswordBodySchema = z.object({
  email: z.string().email(),
  code: z.string().min(6, 'The code must be exactly 6 digits.'),
  new_password: z.string().min(8, 'Password must be at least 8 characters.'),
})

type RegisterBodySchema = z.infer<typeof registerBodySchema>
type LoginBodySchema = z.infer<typeof loginBodySchema>
type ForgotPasswordBodySchema = z.infer<typeof forgotPasswordBodySchema>
type ChangePasswordBodySchema = z.infer<typeof changePasswordBodySchema>

@Controller('/auth')
export class AuthController {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
    private registerUser: RegisterUserUseCase
  ) {}

  @Public()
  @Post('/register')
  @UsePipes(new ZodValidationPipe(registerBodySchema))
  async register(@Body() body: RegisterBodySchema) {
    const { name, username, email, password } = registerBodySchema.parse(body)

    const result = await this.registerUser.execute({
      name,
      username,
      email,
      password,
    })

    if (result.isLeft()) {
      const error = result.value

      switch (error.constructor) {
        case UserAlreadyExistsError:
          throw new ConflictException(error.message)
        default:
          throw new BadRequestException(error.message)
      }
    }
  }

  @Public()
  @Post('/login')
  @UsePipes(new ZodValidationPipe(loginBodySchema))
  async login(@Body() body: LoginBodySchema) {
    const { username, email, password } = body

    const user = await this.prisma.user.findFirst({
      where: {
        OR: [{ username }, { email }],
      },
    })

    if (!user) {
      throw new UnauthorizedException('User not found.')
    }

    const isPasswordValid = await compare(password, user.password)

    if (!isPasswordValid) {
      throw new UnauthorizedException('User credentials do not match.')
    }

    const accessToken = this.jwt.sign({ sub: user.id })

    return {
      access_token: accessToken,
    }
  }

  @Get('/me')
  async me(@CurrentUser() currentUser: UserPayload) {
    const userId = currentUser.sub
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    })

    if (!user) {
      throw new UnauthorizedException('User not found.')
    }

    return {
      name: user.name,
      username: user.username,
      email: user.email,
      created_at: user.createdAt,
    }
  }

  @Public()
  @Put('/create-reset-code')
  async forgotPassword(@Body() body: ForgotPasswordBodySchema) {
    const { email } = forgotPasswordBodySchema.parse(body)

    const user = await this.prisma.user.findUnique({ where: { email } })
    if (!user) {
      throw new BadRequestException('User not found.')
    }

    const resetCode = Math.floor(100000 + Math.random() * 900000).toString()
    const expiresAt = new Date(Date.now() + 90 * 1000)

    await this.prisma.user.update({
      where: { email },
      data: {
        resetCode,
        resetCodeExpiresAt: expiresAt,
      },
    })

    console.log(`Email sent to ${email} with reset code: ${resetCode}`)

    return {
      reset_code: resetCode,
    }
  }

  @Public()
  @Put('/change-password')
  async changePassword(@Body() body: ChangePasswordBodySchema) {
    const {
      email,
      code,
      new_password: newPassword,
    } = changePasswordBodySchema.parse(body)

    const user = await this.prisma.user.findUnique({ where: { email } })
    if (
      !user ||
      user.resetCode !== code ||
      !user.resetCodeExpiresAt ||
      new Date() > user.resetCodeExpiresAt
    ) {
      throw new BadRequestException('Invalid or expired code.')
    }

    const hashedPassword = await hash(newPassword, 10)
    await this.prisma.user.update({
      where: {
        email,
      },
      data: {
        password: hashedPassword,
        resetCode: null,
        resetCodeExpiresAt: null,
      },
    })
  }
}
