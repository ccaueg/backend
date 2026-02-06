import { Module } from '@nestjs/common'
import { AuthController } from './controllers/auth.controller'
import { DatabaseModule } from '../database/database.module'
import { AccountController } from './controllers/account.controller'
import { RegisterUserUseCase } from '@/domain/sportize/application/use-cases/register-user'
import { CryptographyModule } from '../cryptography/cryptography.module'
import ProfileController from './controllers/profile.controller'
import { EventController } from './controllers/event.controller'
import { StorageModule } from '../storage/storage.module'

@Module({
  imports: [DatabaseModule, CryptographyModule, StorageModule],
  controllers: [
    AuthController,
    AccountController,
    ProfileController,
    EventController,
  ],
  providers: [RegisterUserUseCase],
})
export class HttpModule {}
