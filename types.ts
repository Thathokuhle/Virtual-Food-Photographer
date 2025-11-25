export interface Dish {
  id: string;
  name: string;
  description: string;
  imageStatus: 'pending' | 'generating' | 'completed' | 'failed' | 'editing';
  imageUrl?: string;
  error?: string;
}

export type PhotoStyle = 'rustic' | 'modern' | 'social';

export type ImageResolution = '1K' | '2K' | '4K';

export interface AppState {
  dishes: Dish[];
  selectedStyle: PhotoStyle;
  selectedResolution: ImageResolution;
}

export interface GeneratedImageResponse {
  imageUrl: string;
}
