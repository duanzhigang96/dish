export interface Dish {
  id: number;
  name: string;
  image: string;
  preparationMethod: string;
  ingredients: string[];
  categoryId: number;
}

export interface Category {
  id: number;
  name: string;
  dishes: Dish[];
}

export interface Order {
  dishes: Dish[];
  totalPrice: number;
}