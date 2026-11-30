import type { CardProps } from "primevue/card";
import { MenuItem, type MenuItemProps } from "../menuItem/MenuItem";

export type SideDish = MenuItemProps & {
    quantity: number
    menu_item_id: number
    subtotal: number
}
export interface CartProps {
    item: MenuItemProps;
    order_item_id?: number;
    quantity: number;
    subtotal: number;
    side_dishes?: SideDish[];
    sideDisheItems?: MenuItemProps[] 
}

interface CartPayload {
    order_item_id?: number;
    menu_item_id: number;
    quantity: number;
    unit_price?: number;
    side_dishes?: Array<{
        menu_item_id: number;
        quantity: number;
        unit_price?: number;
    }>
}

export const getSideDishTotalOfItem = (cart: CartProps): number => {
    let total = 0
    if(cart.side_dishes?.length){
        cart.side_dishes.map(s => {
            total += s.quantity * s.price.value
        })
    }
    return total || 0
}

export class Cart {
    private items: CartProps[] = []
    private sideDishe?: SideDish
    private storage: CartProps[] = []
    constructor(
        private props: CartProps[]
    ){
        //this.cart.subtotal = cart.item.price.value
        this.props.map(c => {
            c.subtotal = c.item.price.value
        })
        this.storage = Cart.load()
    }

    getCart(): CartProps[] {
        return this.storage
    }

    static create(props?: CartProps[] | null): Cart{
        return new Cart(props || [])
    }
    add() {
        this.props.map(ca => {
            const has = this.get(ca.item.id)
            if (has) {
                const index = this.storage!.findIndex(a => a.item.id == ca.item.id)
                const price = this.getItemPriceToUse(ca.item)
                has.quantity += 1
                has.subtotal = has.quantity * price
                this.storage![index] = has
            }else{
                const price = this.getItemPriceToUse(ca.item)
                ca.subtotal = price
                ca.sideDisheItems = []
                this.storage!.push(ca)
            }
        })

        this.items = this.storage
        this.save()
    }

    all(): CartProps[] | null | undefined{
        return Cart.load()
    }

    static getItem(id: number) {
        const carts = Cart.load()
        const result = carts?.find(c => c.item.id == id) || null
        return result
    }

    get(id: number): CartProps | null {
       // const carts = Cart.load()
        const result = this.storage!?.find(c => c.item.id == id) || null
        return result

    }
    delete(id: number): void {
        const item = this.get(id)
        if (item){
            const index = this.storage!.findIndex(c => c.item.id == id)
            if (index >= 0){
                this.storage!.splice(index, 1)
                localStorage.setItem("cart", JSON.stringify(this.storage!))
            }
        }
    }
    has(id: number): boolean {
        //const carts = Cart.load()
        const result = this.storage!?.find(c => c.item.id == id) || null
        return result ? true : false

    }

    quantity(): number {
        return this.all()?.length || 0
    }
    decrement(index: number){
        //const carts = Cart.load()
        if (this.storage![index] && this.storage![index]){
            if (this.storage![index].quantity >= 2) {
                this.storage![index]!.quantity -= 1
                const price = this.getItemPriceToUse(this.storage![index].item)
                const subtotal = this.storage![index]!.quantity * price
                this.storage![index].subtotal = subtotal
                //this.storage![index] = carts[index]
                this.items = this.storage!
                this.save()
            }
        }
    }
    getItemPriceToUse(item: MenuItemProps): number {
        const menuItem = MenuItem.create(item)
        let price = item.price.value
        if (menuItem.usePromotionalPrice() && menuItem.promotionalPrice) {
            price = menuItem.promotionalPrice.value
        }
        return price
    }
    canDecrement(index: number){
        if(this.storage![index]){
            return this.storage![index].quantity >= 2
        }
        return false
    }
    increment(index: number){
        //const carts = Cart.load()
        if (this.storage! && this.storage![index]){
            this.storage![index]!.quantity += 1
            const price = this.getItemPriceToUse(this.storage![index].item)
            const subtotal = this.storage![index]!.quantity * price
            this.storage![index].subtotal = subtotal
            this.items = this.storage!
            this.save()
        }
    }

    static load(): CartProps[] {
        const storage = localStorage.getItem("cart")
        if (!storage) return []
        const carts = JSON.parse(storage) as Array<CartProps>
        return carts
    }
    static clear() {
        localStorage.removeItem("cart")
    }
    total(): number {
        let total = 0
        this.storage!?.map(c => {
            total += c.item.price.value * c.quantity
            if(c.side_dishes?.length){
                c.side_dishes.map(s => {
                    total += s.quantity * s.price
                })
            }
        })
        return total || 0
    }
    private save() {
        localStorage.setItem("cart", JSON.stringify(this.items))
    }

    toPayload(crts: CartProps[] | undefined = undefined): CartPayload[] {
        if (crts){
            const payload = crts.map(c => {
                return {
                    order_item_id: c.order_item_id,
                    menu_item_id: c.item.id,
                    quantity: c.quantity,
                    unit_price: c.item.price.value,
                    side_dishes: c.side_dishes?.map(s => {
                        return {
                            id: s.id,
                            menu_item_id: s.menu_item_id,
                            quantity: s.quantity,
                            unit_price: s.price
                        }
                    })
                }
            })
            return payload
        }
        const carts = Cart.create()
        const payload = carts.storage?.map(c => {
            return {
                menu_item_id: c.item.id,
                quantity: c.quantity,
                side_dishes: c.side_dishes?.map(s => {
                    return {
                        id: s.id,
                        menu_item_id: s.menu_item_id,
                        quantity: s.quantity
                    }
                })
            }
        }) || []
        return payload
    }
    getItemSideDish(index: number): SideDish | null {
        const element = this.storage![index]
        const cartItem = this.get(element?.item.id || 0)
        if(!cartItem?.side_dishes){
            return null
        }
        const sideElement = cartItem.side_dishes.find(s => s.id == this.sideDishe?.id)
        if(!sideElement){
            return null
        }
        return sideElement
    }

    static createOrIncrementSideDish(index: number, sideDish: SideDish) {
        const item = Cart.getItem(sideDish.menu_item_id)
        const cartItems = Cart.create()
        if(item && cartItems.storage?.length){
            const cart = new Cart([item])
            cart.sideDishe = sideDish
            const sideDishExists = cart.getItemSideDish(index)
            if(sideDishExists && item.side_dishes?.length){
                const price = cart.getItemPriceToUse(sideDishExists)
                const sideDishIndex = item.side_dishes!.findIndex(s => s.id == sideDish.id)
                sideDishExists.quantity += 1
                sideDishExists.subtotal = sideDishExists.quantity * price
                item.side_dishes[sideDishIndex] = sideDishExists
            }else{
                item.side_dishes = item.side_dishes ?? []
                const price = cart.getItemPriceToUse(sideDish)
                sideDish.quantity = 1
                sideDish.subtotal = sideDish.quantity * price
                item.side_dishes.push(sideDish)
            }
            cartItems.storage[index] = item
            cart.items = cartItems.storage
            cart.save()
        }
    }
    static reduceSideDishQuantity(index: number, sideDish: SideDish){
        const item = Cart.getItem(sideDish.menu_item_id)
        const cartItems = Cart.load()
        if(item && cartItems?.length){
            const cart = new Cart([item])
            const price = cart.getItemPriceToUse(item.item)
            cart.sideDishe = sideDish
            const sideDishExists = cart.getItemSideDish(index)
            if(sideDishExists && item.side_dishes?.length){
                const sideDishIndex = item.side_dishes!.findIndex(s => s.id == sideDish.id)
                if (sideDishExists.quantity == 0) {
                    item.side_dishes?.splice(sideDishIndex, 1)
                    return
                }
                sideDishExists.quantity -= 1
                sideDishExists.subtotal = sideDishExists.quantity * price
                item.side_dishes[sideDishIndex] = sideDishExists
                if (sideDishExists.quantity == 0) {
                    item.side_dishes?.splice(sideDishIndex, 1)
                }
            }
            cartItems[index] = item
            cart.items = cartItems
            cart.save()
        }
    }

    static getItemSideDishByItem(itemId: number, sideDishId: number): SideDish | null {
        const cartItem = Cart.getItem(itemId)
        if(!cartItem?.side_dishes){
            return null
        }
        const sideElement = cartItem.side_dishes.find(s => s.id == sideDishId)
        if(!sideElement){
            return null
        }
        return sideElement
    }

    deleteSideDish(index: number, id: number): void {
        //const carts = Cart.load()
        if (this.storage![index]){
            const item = this.storage![index]
            if(!item?.side_dishes){
                return
            }
            const sideDishIndex = item.side_dishes.findIndex(s => s.id == id)
            if (index >= 0){
                item.side_dishes.splice(sideDishIndex, 1)
                this.storage![index] = item
                localStorage.setItem("cart", JSON.stringify(this.storage!))
            }
        }
    }

    get store(): CartProps[] {
        return this.storage || []
    }
}