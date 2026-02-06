import { Body, Controller, Put, UnauthorizedException } from '@nestjs/common'
import { PrismaService } from '@/infra/database/prisma/prisma.service'
import { CurrentUser } from '@/infra/auth/current-user.decorator'
import { UserPayload } from '@/infra/auth/jwt.strategy'
import { compare, hash } from 'bcryptjs'
import { z } from 'zod'

const changeUsernameBodySchema = z.object({})

const changeEmailBodySchema = z.object({
  new_email: z.string().email(),
})

const changePasswordBodySchema = z.object({
  old_password: z.string(),
  new_password: z.string().min(8, 'Password must be at least 8 characters.'),
})

type ChangePasswordBodySchema = z.infer<typeof changePasswordBodySchema>
type ChangeEmailBodySchema = z.infer<typeof changeEmailBodySchema>

@Controller('/account')
export class AccountController {
  constructor(private prisma: PrismaService) {}

  @Put('/change-username')
  async changeUsername() {}

  @Put('/change-email')
  async changeEmail(
    @Body() body: ChangeEmailBodySchema,
    @CurrentUser() currentUser: UserPayload
  ) {
    const { new_email: newEmail } = changeEmailBodySchema.parse(body)
    const userId = currentUser.sub

    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
    })
    if (!user) {
      throw new UnauthorizedException('User not found.')
    }

    await this.prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        email: newEmail,
      },
    })
  }

  @Put('/change-password')
  async changePassword(
    @Body() body: ChangePasswordBodySchema,
    @CurrentUser() currentUser: UserPayload
  ) {
    const { old_password: oldPassword, new_password: newPassword } =
      changePasswordBodySchema.parse(body)
    const userId = currentUser.sub

    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
    })
    if (!user) {
      throw new UnauthorizedException('User not found.')
    }

    const isPasswordValid = await compare(oldPassword, user.password)
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid old password.')
    }

    const hashedPassword = await hash(newPassword, 10)
    await this.prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        password: hashedPassword,
      },
    })
  }
}
