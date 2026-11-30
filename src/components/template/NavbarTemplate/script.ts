import { defineComponent } from "vue";
import Menubar from "primevue/menubar";
import SidebarTemplate from "@/components/template/SidebarTemplate/SidebarTemplate.vue"
import { Cart, type CartProps, type SideDish, getSideDishTotalOfItem } from "@/types/cart/Cart";
import { useAuthStore } from "@/stores/authStore";
import { useTableStore } from "@/stores/useTableStore";
import { useConfirm } from "primevue/useconfirm";
import orderService from "@/services/orderService";
import { orderItemResponseFromCartPayload, type OrderResponse } from "@/types/order/Order";
import { useNotify } from "@/shared/utility/notify";
import TabView from "primevue/tabview";
import TabPanel from "primevue/tabpanel";
import Divider from "primevue/divider";
import { SIDE_DISHE_CATEGORY_ID, type MenuItemProps } from "@/types/menuItem/MenuItem";
import { useMenuitemStore } from "@/stores/menuItemStore";
import type { TableProps } from "@/types/table/Table";
import Stepper from 'primevue/stepper';
import StepperPanel from 'primevue/stepperpanel';
import InputOtp from 'primevue/inputotp';
import { handleError } from "@/shared/utility/utils";
import Menu from "primevue/menu";
import type { Restaurant } from "@/types/restaurant/restaurant.ts";
import restaurantService from "@/services/restaurantService.ts";
import userService from "@/services/userService.ts";
import reservationService from "@/services/reservationService";
import { dateEngFormat } from "@/shared/utility";
import InputText from "primevue/inputtext";
import IconField from "primevue/iconfield";
import InputIcon from "primevue/inputicon";
import menuItemService from "@/services/menuItemService";
import type { Paginate } from "@/shared/http/paginate";
import { toPrinterPayload } from "@/types/Printer/to-printer-dto";
import { usePrinterStore } from "@/stores/usePrinterStore";


export default defineComponent({
    name: 'Navbar',
    components: {
        Menubar,
        SidebarTemplate,
        TabPanel,
        TabView,
        Divider,
        Stepper,
        StepperPanel,
        InputOtp,
        Menu,
        InputText,
        IconField,
        InputIcon
    },
    props: {
        cardQuantityItems: {
            type: Number,
            default: 0
        },
        cartTotal: {
            type: Number,
            default: 0
        },
        sideDishes: {
            type: Array,
            default: () => []
        }
    },

    setup(props, {emit}){
       const authStore = useAuthStore()
       const auth = authStore.getAuth()
       const restaurant = auth.restaurant
       const tableStore = useTableStore()
       const menuItemStore = useMenuitemStore()
       const confirm = useConfirm()
       const notify = useNotify()
       const chain = restaurant?.chain || null
       const printerStore = usePrinterStore()

       return {
        auth,
        tableStore,
        confirm,
        notify,
        menuItemStore,
        restaurant,
        chain,
        authStore,
        getItemSideDish: Cart.getItemSideDishByItem,
        getSideDishTotalOfItem: getSideDishTotalOfItem,
        printerStore
       }
    },
    watch: {
        '$route.params'(newParams){
            if (newParams?.orderId){
                this.visibleCartSidebar = true
                this.order.id = Number(newParams.orderId)
                orderService.getOne<OrderResponse>(this.order.id)
                .then(response => {
                    this.activeOrder = response.data
                    this.order.observation = this.activeOrder.observation
                    this.order.customer_name = this.activeOrder.customer_name
                    this.carts = []
                    response.data.items.map((item: any) => {
                        const cartItem: CartProps = {
                            order_item_id: item.id,
                            item: {...item.menu_item, price: item.unit_price, side_dishes: item.side_dishes},
                            quantity: item.quantity,
                            subtotal: item.unit_price * item.quantity
                        }
                        this.carts.push(cartItem)
                        this.order.table_id = this.activeOrder.table.id
                    })
                })
            }
        },
        visibleCartSidebar(newValue){
            if (!newValue && this.order.id){
                this.$router.push('/orders/tables')
                this.activeOrder = {} as OrderResponse
                this.carts = []
                this.order.customer_name = null
                this.order.table_id = null
                this.order.id = 0
                this.transfertSuccessMessage = ''
                this.order.customers_quantity = null
                this.order.reservation_id = null
            }
        },
        transfertStepIndex(newValue){
        },
        transfertPayload: {
            handler(newValue) {
                this.transfertNextStepBtns.disableNextOnItem = newValue.items.length ? false : true
                this.transfertNextStepBtns.disableOnTable = newValue.table?.id ? false : true
            },
            deep: true
        }
    },
    computed: {
       getCartTotal(){
            if (this.cartTotal && !this.activeOrder?.id){
                return this.cartTotal.toFixed(2)
            }
            const sideDishesTotal = this.carts.reduce((acc, curr) => {
                if (curr.side_dishes?.length){
                    const sideDishesSum = curr.side_dishes.reduce((acc, curr) => acc + curr.subtotal, 0)
                    return acc + sideDishesSum
                }
                return acc
            }, 0)
            return (this.carts.reduce((acc, curr) => acc + curr.subtotal, 0) + sideDishesTotal)?.toFixed(2) || '0.00'
       },
       getWaiterName(){
            return this.order.waiterName || this.auth.name
       },
       getCartTiltle(){
            if (this.activeOrder?.id){
                return `Mesa #${this.activeOrder.table.number}`
            }
            return "Novo Pedido"
       },
       getActiveOrderCustomerName(){
            return this.activeOrder?.customer_name || ''
       },
       orderTabIsTransfertIndex(){
        return this.orderPanelIndex == 2
       },
       transfertItemOptions(){
            const transfert: any = []
            this.carts.map(cart => transfert.push({
                id: cart.item.id,
                name: cart.item.name,
                price: cart.item.price.label,
                quantity: cart.quantity,
                subtotal: cart.subtotal,
                description: `${cart.quantity}x. R$ ${cart.item.price}`
            }))
            return transfert
       },
       transfertItems() {
            type TransfertItem = MenuItemProps & {quantity: string}
            const items: TransfertItem[] = []
            this.carts.map(cart => {
                if (this.transfertPayload.items.includes(cart.item.id)){
                    const itemsQuantities = Object.values(this.transfertPayload.itemsQuantities)
                    const itemQuantity = itemsQuantities.find(item => item.menu_item_id == cart.item.id)
                    items.push({quantity: itemQuantity!.quantity, ...cart.item})
                }
            })
            return items
       },
       transfertStepSelectItemDoneClass(){
            return  !this.isActiveTransfertStepperPanelClass(0) && this.transfertPayload.items.length ? 'done' : ''
       },
       transfertStepSelectTableDoneClass(){
            return  !this.isActiveTransfertStepperPanelClass(1) && this.transfertPayload.table.id ? 'done' : ''
       },
       transfertItemsTotalAmount(){
        let sum = 0
        this.transfertItems.forEach(el => {
            sum += el.price * Number(el.quantity)
        })
        return sum.toFixed(2)
       },
       getIndexedSideDishes(){
            this.carts.forEach((cart, index) => {
                if(cart.item.use_side_dish){
                    this.indexedSideDishes[index] = this.sideDishes
                }
            })
            return this.indexedSideDishes
        }
    },
    data(){
        return {
            items: [],
            visibleCartSidebar: false,
            carts: [] as CartProps[],
            tables: [] as TableProps[],
            orderId: 0,
            order: {
                id: 0,
                table_id: null as any,
                customer_name: '' as any,
                observation: '',
                waiterName: null,
                items: [] as any,
                customers_quantity: null,
                reservation_id: null,
            },
            activeOrder: {} as OrderResponse,
            menuItems: [] as MenuItemProps[],
            orderPanelIndex: 0,
            transfertStepIndex: 0,
            transfertPayload: {
                items: [] as number[],
                quantities: [] as number[],
                table: {} as TableProps,
                itemsQuantities: {} as Record<string, {menu_item_id: number, quantity: string}>,
                table_id: 0,
                customer_name: null,
                transfert_reason: null
            },
            transfertNextStepBtns: {
                disableNextOnItem: true,
                disableOnTable: true,
                disableConfirm: true
            },
            selectedTransfertItems: [],
            transfertSuccessMessage: '',
            time: null as any,
            swicthedRestaurant: [] as Restaurant[],
            disbaleCartCustomerInput: false,
            sideDishesQ: [] as any as Record<string, Number>,
            indexedSideDishes: [] as any as Record<string, unknown>,
            searchSideDishQuery: [] as any as Record<string, string>,
            cartItemSidedishes: [] as any as Record<number, unknown[]>,
            visibleItemSideDishModal: false,
            currentCartElement: {
                index: 0 as number,
                item: {} as CartProps
            }
        }
    },
    methods: {
        async serachSideDish(event: any, index: number) {
            const paginate: Paginate = {limit: 40, offset: 0, search: event.target.value, query: {category_id: SIDE_DISHE_CATEGORY_ID}} 
            const response = await menuItemService.getAll(paginate)
            this.getIndexedSideDishes[index] = response.data
        },
        deleteCartItem(index: number){
            const cart = Cart.create()
            if (this.carts[index]){
                cart.delete(this.carts[index].item.id)
                this.carts.splice(index, 1)
                this.$emit('load-cart')
            }
        },
        onLimitransfertQuantity(key: number){
            const item = this.transfertItemOptions.find((item: any) => item.id == key)
            const transfert = this.transfertPayload.itemsQuantities[key]
            if(Number(item.quantity) < Number(transfert?.quantity)){
                transfert!.quantity = item.quantity
                return
            }
            if(!Number(transfert?.quantity)){
                transfert!.quantity = item.quantity
            }
        },
        isCurrentRestaurant(restaurant: Restaurant){
            return this.restaurant?.id  == restaurant.id
        },
        isShortcutActive(prefix: string){
            if (prefix === '/'){
                return this.$route.path === '/'
            }
            return this.$route.path.startsWith(prefix)
        },
        isActiveTransfertStepperPanelClass(index: number){
            return this.transfertStepIndex === index ? 'active' : ''
        },
        setTransfertTable(table: TableProps){
            this.transfertPayload.table = table
        },
        itemIndexInCart(item: MenuItemProps){
            return this.carts.findIndex(it => it.item.id == item.id)
        },
        addToOrder(item: MenuItemProps){
            const index = this.itemIndexInCart(item)
            if (index >= 0 && this.carts[index]) {
                this.carts[index].quantity += 1
                const element = this.carts[index]
                const price = element.item.price.value || element.item.price
                this.carts[index].subtotal = Number(price) * element.quantity
                return
            }
            const cartItem: CartProps = {
                item: item,
                quantity: 1,
                subtotal: item.price.value
            }
            this.carts.push(cartItem)
            this.notify.success(item.name + " adicionado com successo!")
        },
        openConfirmOrder() {
            this.confirm.require({
                message: "Confirmar para o envio do pedido.",
                group: 'confirm_order'
            })
        },
        onChangeTransertItem(itemId: number){
            const key = itemId.toString()
            if (!this.transfertPayload.items.includes(itemId)){
                //const toRemoveIndex = this.transfertPayload.itemsQuantities[key]
                delete this.transfertPayload.itemsQuantities[key]
                return
            }
            const index = this.transfertPayload.items.indexOf(itemId)
            if (index < 0) return
            this.transfertPayload.itemsQuantities[key] = {menu_item_id: itemId, quantity: '1'}
        },
        async transfertOrder(){
            try{
                const paylod = {
                    id: this.activeOrder.id,
                    items: Object.values(this.transfertPayload.itemsQuantities),
                    table_id: this.transfertPayload.table.id,
                    customer_name: this.transfertPayload.customer_name,
                    transfert_reason: this.transfertPayload.transfert_reason
                }
                const response = await orderService.transferOrder(paylod)
                this.transfertSuccessMessage = response.message
            }catch(err){
                handleError(err, this.notify)
            }
        },
        async sendOrder(){
           try{
            const cart = Cart.create()
            this.order.items = cart.toPayload()
            if (!this.order.id){
                const response = await orderService.create(this.order)
                this.notify.success(response.message)
                if (response.code == 201){
                    const table = this.tableStore.getById(this.order.table_id)
                    const printerPayloadFromCart = orderItemResponseFromCartPayload(cart.store)
                    const printerPayload = toPrinterPayload({
                        id: this.order.id,
                        table: {
                            id: table?.id || 0,
                            number:  table?.number || 0,
                            capacity: table?.capacity || 0,
                        },
                        customer_name: this.order.customer_name,
                        waiter: {
                            name: this.order.waiterName || ''
                        },
                        items: printerPayloadFromCart
                    }, this.printerStore.printers, this.auth)
                }
                this.confirm.close()
                this.visibleCartSidebar = false
                this.clearCart()
            }else{
                const updatePayload = this.order
                const items = cart.toPayload(this.carts)
                updatePayload.items = cart.toPayload(this.carts)
                const payloadItems = [] as any[]
                const activeOrdemItems = this.activeOrder.items
                items.map((item: any, index: number) => {
                   const activeItem = activeOrdemItems.find((i: any) => i.menu_item.id == item.menu_item_id)
                   if (activeItem){
                    item.id = activeItem.id
                    item.quantity = item.quantity - activeItem.quantity
                    if (item.quantity > 0){
                        payloadItems.push(item)
                    }
                   }else{
                    item.quantity = item.quantity
                    payloadItems.push(item)
                   }
                })
                if (!payloadItems.length){
                    return this.notify.error("Adicione ao menos um item para atualizar o pedido.")
                }
                updatePayload.items = payloadItems
                const response = await orderService.update(updatePayload)
                this.notify.success(response.message)
                this.confirm.close()
                this.clearCart()
                this.visibleCartSidebar = false
            }
           }catch(error){
            handleError(error, this.notify)
           }
        },
        openSideBar() {
            const menuSidebar = this.$refs.menuSidebar as {visibleMenuSidebar: boolean}
            menuSidebar.visibleMenuSidebar = true
        },
        decrementCartItemQuantity(index: number) {
            if (this.carts[index]){
                const item = this.carts[index]
                if (this.order.id && item.order_item_id){
                    if (this.carts[index].quantity > 1){
                        this.carts[index].quantity -= 1
                        this.carts[index].subtotal = Number(this.carts[index].item.price) * this.carts[index].quantity
                    }
                    return
                }
                const cart = Cart.create(this.carts)
                if(cart.canDecrement(index)){
                    cart.decrement(index)
                    this.carts = cart.getCart()
                    this.$emit('load-cart')
                }
            }
        },
        incrementCartItemQuantity(index: number){
            if (this.carts[index]){
                const item = this.carts[index]
                if (this.order.id && item.order_item_id){
                    this.carts[index].quantity += 1
                    this.carts[index].subtotal = Number(this.carts[index].item.price) * this.carts[index].quantity
                    return
                }
                const cart = Cart.create(this.carts)
                cart.increment(index)
                this.carts = cart.getCart()
                this.$emit('load-cart')

            }
        },
        openCartSidebar(){
            const carts = Cart.load()
            if (carts){
                this.carts = carts
                carts.map((cart, index) => {
                    if(cart.item.use_side_dish){
                        this.cartItemSidedishes[index] = cart.side_dishes ?? []
                    }
                })
            }
            this.visibleCartSidebar = true
            this.$emit('load-cart')
        },
        clearCart() {
            Cart.clear()
            this.carts = []
            this.$emit('cart-cleared')

        },
        async openSwicthRestaurantMenu(event: any) {
            (this.$refs.swicthRestaurant as any).toggle(event)
            if(!this.swicthedRestaurant.length){
                const { data } = await restaurantService.getAll<Restaurant>({})
                this.swicthedRestaurant = data
            }
        },
        async switchRestaurant(restaurantId: number){
            (this.$refs.swicthRestaurant as any).hide()
            if(this.restaurant?.id == restaurantId) return
            const { data } = await userService.switchRestaurant(restaurantId)
            this.authStore.storeSwicthedRestaurant(data)
            window.location.href = "/"
        },
        addOrIncrementDish(index: number, item: MenuItemProps, sideDish: any) {
            sideDish.menu_item_id = item.id
            Cart.createOrIncrementSideDish(index, sideDish as SideDish)
            this.sideDishesQ[`${index}_${sideDish.id}`] = this.getItemSideDish(item.id, sideDish.id)?.quantity ?? 0
            const carts = Cart.load() ?? []
            if(carts[index]?.item.use_side_dish){
                this.cartItemSidedishes[index] = carts[index]?.side_dishes ?? []
            }
            this.currentCartElement.item = carts[index] ?? {} as CartProps
            this.currentCartElement.index = index
            this.carts = carts
            this.$emit('load-cart')
        },
        reduceSideDishQuantity(index: number, item: MenuItemProps, sideDish: any){
            sideDish.menu_item_id = item.id
            Cart.reduceSideDishQuantity(index, sideDish as SideDish)
            this.sideDishesQ[`${index}_${sideDish.id}`] = this.getItemSideDish(item.id, sideDish.id)?.quantity ?? 0
            const carts = Cart.load() ?? []
            if(carts[index]?.item.use_side_dish){
                this.cartItemSidedishes[index] = carts[index]?.side_dishes ?? []
            }
            this.currentCartElement.item = carts[index] ?? {} as CartProps
            this.currentCartElement.index = index
            this.carts = carts
            this.$emit('load-cart')
        },
        showItemSideDish(index: number){
            const carts = Cart.load() ?? []
            this.visibleItemSideDishModal = true
            this.currentCartElement.item = carts[index] ?? {} as CartProps
            this.currentCartElement.index = index
        },
        reloadCart(){
            const carts = Cart.load() ?? []
            this.carts = carts
            this.$emit('load-cart')
        },
        deleteSideDishElement(index: number, sideDish: any){
            const cart = Cart.create()
            cart.deleteSideDish(index, sideDish.id)
            this.reloadCart()
            this.currentCartElement.item = this.carts[index] ?? {} as CartProps
            this.currentCartElement.index = index
            this.cartItemSidedishes[index] = this.carts[index]?.side_dishes ?? []
        }
    },
    async mounted() {
        const carts = Cart.load()
        await this.tableStore.loadAvailables()
        await this.menuItemStore.loadItems()
        if (carts){
            this.carts = carts
        }
        this.menuItems = this.menuItemStore.items
        this.tables = this.tableStore.availabes
        const { tableId } = this.$route.params
        const { reservation } = this.$route.query
        if (tableId){
            this.order.table_id = Number(tableId)
            this.visibleCartSidebar = true
        }
      if (reservation) {
        const today = dateEngFormat(new Date) || ''
        const reservationData = await reservationService.listByTableAndDate(Number(tableId), today) as any
        this.order.reservation_id = reservationData?.data?.id
        this.order.customer_name = reservationData?.data?.customer
        this.order.customers_quantity = reservationData?.data?.quantity_of_person
        this.order.table_id = reservationData?.data?.table?.id
        this.tables.push({id: Number(tableId), label: `Mesa ${reservationData?.data?.table?.number}`} as TableProps)
      }
        setInterval(() => {
            this.time = new Date().toLocaleTimeString()
        }, 1000)

        if(!this.printerStore.printers.length){
            this.printerStore.reload()
        }
    },
})
