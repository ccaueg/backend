import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { envSchema } from './env/env'
import { AuthModule } from './auth/auth.module'
import { HttpModule } from './http/http.module'
import { EnvModule } from './env/env.module'
import { EnvService } from './env/env.service'
import { StorageModule } from './storage/storage.module'
import { MulterModule } from '@nestjs/platform-express'
import { diskStorage } from 'multer'
import { v4 as uuid } from 'uuid'
import { extname, join } from 'node:path'

@Module({
  imports: [
    ConfigModule.forRoot({
      validate: env => envSchema.parse(env),
      isGlobal: true,
    }),
    MulterModule.register({
      storage: diskStorage({
        destination: (req, file, callback) => {
          const uploadPath = join(process.cwd(), 'uploads', 'temp')
          callback(null, uploadPath)
        },
        filename: (req, file, callback) => {
          const uniqueName = `${uuid()}${extname(file.originalname)}`
          callback(null, uniqueName)
        },
      }),
      limits: {
        fileSize: 5 * 1024 * 1024, // 5MB
      },
    }),
    AuthModule,
    HttpModule,
    EnvModule,
    StorageModule,
  ],
  providers: [EnvService],
})
export class AppModule {}
