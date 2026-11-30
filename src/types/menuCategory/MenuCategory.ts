
export enum MenuCategoryTypeEnum {
    FOOD = 1,
    BEVERAGE = 2
}
export interface MenuCategoryProps {
    id: number,
    name: string,
    description: string | null,
    image: string | null
    type: MenuCategoryTypeEnum
}