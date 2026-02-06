<p>Projeto de Conclusão de Curso - Software para organização e gestão de eventos esportivos.</p>
<hr />

![Node.js](https://img.shields.io/badge/node.js-6DA55F?style=for-the-badge&logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white)
![NestJS](https://img.shields.io/badge/nestjs-%23E0234E.svg?style=for-the-badge&logo=nestjs&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-black?style=for-the-badge&logo=JSON%20web%20tokens)
![Prisma](https://img.shields.io/badge/Prisma-3982CE?style=for-the-badge&logo=Prisma&logoColor=white)
![Postgres](https://img.shields.io/badge/postgres-%23316192.svg?style=for-the-badge&logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/docker-%230db7ed.svg?style=for-the-badge&logo=docker&logoColor=white)

### URL Base
```md
http://localhost:3333/
```

<hr />

### Autenticação
A API utiliza autenticação JWT. Para acessar endpoints protegidos, inclua o token no header `Authorization`:

```md
Authorization: Bearer <token>
```

<hr />

### Endpoints

#### 1. Autenticação

#### Registra um novo usuário:
```md
POST /auth/register
```

**Body:**
```json
{
  "name": "John Doe",
  "username": "john_doe",
  "email": "john@example.com",
  "password": "password123"
}
```

#### Login
```md
POST /auth/login
```

**Body (com email):**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Body (com username):**
```json
{
  "username": "john_doe",
  "password": "password123"
}
```

**Resposta:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsIn..."
}
```

#### Obter informações próprias
```md
GET /auth/me
```

**Headers:**
```md
Authorization: Bearer <token>
```

**Resposta:**
```json
{
  "name": "John Doe",
  "username": "john_doe",
  "email": "john@example.com",
  "created_at": "2025-01-01T12:00:00Z",
}
```

<hr />

#### 2. Redefinição de senha

#### Criar código de redefinição de senha
```md
PUT /auth/create-reset-code
```

**Body:**
```json
{
  "email": "john@example.com"
}
```

**Resposta:**
```json
{
  "reset_code": "XXXXXX"
}
```

#### Redefinir senha com código (usuário deslogado)
```md
PUT /auth/reset-password
```

**Body:**
```json
{
  "email": "john@example.com",
  "code": "XXXXXX",
  "new_password": "new_password123"
}
```

#### Redefinir senha com usuário logado
```md
PUT /auth/reset-password-logged-in
```

**Headers:**
```md
Authorization: Bearer <token>
```

**Body:**
```json
{
  "old_password": "old_password123",
  "new_password": "new_password123"
}
```

<hr />

#### 3. Usuários

#### Atualizar um usuário
```md
PUT /users/{id}
```

**Headers:**
```md
Authorization: Bearer <token>
```

**Body:**
```json
{
  "name": "Johnathan Doe"
}
```

#### Deletar um usuário
```md
DELETE /users/{id}
```

**Headers:**
```md
Authorization: Bearer <token>
```

<hr />

### Conecte-se comigo
[![LinkedIn](https://img.shields.io/badge/linkedin-%230077B5.svg?style=for-the-badge&logo=linkedin&logoColor=white)](https://linkedin.com/in/caue-gomes)
