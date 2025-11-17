export interface User {
  id: number
  name: string
  email: string
  role: string
  status: string
  registrationDate: string
  lastActivity: string
  avatar: null
  loginCount: number
  postsCount: number
  commentsCount: number
}

export interface EditForm {
  name: string
  email: string
  role: string
}

export interface NewUser {
  name: string
  email: string
  role: string
  sendWelcomeEmail: boolean
}

export interface NewUserErrors {
  name: string
  email: string
}
