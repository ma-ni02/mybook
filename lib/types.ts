export interface Profile {
  id: string
  username: string
  display_name: string | null
  created_at: string
}

export interface Book {
  id: string
  user_id: string
  title: string
  author: string | null
  image_url: string | null
  created_at: string
  notes?: Note[]
}

export interface Note {
  id: string
  book_id: string
  user_id: string
  content: string | null
  rating: number | null
  created_at: string
  updated_at: string
}
