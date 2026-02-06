import { User } from '../../enterprise/entities/user'

export abstract class UsersRepository {
  abstract findByUsername(username: string): Promise<User | null>
  abstract findByEmail(email: string): Promise<User | null>
  abstract create(user: User): Promise<void>
}
