import type { Store } from "pinia";
import type { AuthProps } from "../auth/Auth";
import { MenuCategoryTypeEnum } from "../menuCategory/MenuCategory";
import type { OrderItemResponse, OrderResponse } from "../order/Order";
import type { Restaurant } from "../restaurant/restaurant";
import type UserProps from "../User/User";
import { PrinterConnectionTypeEnum, printerIndexOfType, PrinterSectorEnum, type PrinterProps } from "./Printer";

export interface ToPrinterItemDTO {
    printer: Pick<PrinterProps, "name" | "connection_type" | "ip_address" | "port" | "os_printer_name" | "sector">
    items: (Pick<OrderItemResponse, "quantity" | "unit_price"> & {subtotal: number, name: string})[]
}

export interface ToPrinterDTO {
    restaurant: Pick<Restaurant, "corporate_name" | "address" | "corporate_registration">,
    printers_items: ToPrinterItemDTO[]
}

export function toPrinterPayload(order: OrderResponse, printers: PrinterProps[], auth: UserProps): ToPrinterDTO {
    var printerItemJson: ToPrinterItemDTO[] = []
    printers.forEach(p => {
        printerItemJson.push({
            printer: {ip_address: p.ip_address, name: p.name, os_printer_name: p.os_printer_name, connection_type: p.connection_type, port: p.port, sector: p.sector},
            items: [],
        })
    })

    const barPrinterIndex = printerIndexOfType(printerItemJson, PrinterSectorEnum.BAR)
    const kitcherPrinterIndex = printerIndexOfType(printerItemJson, PrinterSectorEnum.KITCHEN)
    order.items.forEach(item => {
        mountPrintersItemPayload(printerItemJson, item, MenuCategoryTypeEnum.BEVERAGE, barPrinterIndex)
        mountPrintersItemPayload(printerItemJson, item, MenuCategoryTypeEnum.FOOD, kitcherPrinterIndex)
    })
    return {
        restaurant : {
            corporate_name: auth.restaurant!.name, 
            address: auth.restaurant!.address,
            corporate_registration: auth.restaurant!.corporate_registration
        },
        printers_items: printerItemJson
    }
}

const mountPrintersItemPayload = (printerItemJson: ToPrinterItemDTO[], item: OrderItemResponse, itemCategoryTypeFilter: MenuCategoryTypeEnum, index: number) => {
    const itemCategory = item.menu_item.category.type
    if (itemCategory == itemCategoryTypeFilter) {
        if (index >= 0) {
             if(printerItemJson[index]) {
                 if(printerItemJson[index].items.length){
                     printerItemJson[index]?.items.push({
                         quantity: item.quantity,
                         unit_price: item.unit_price,
                         subtotal: item.subtotal,
                         name: item.menu_item.name
                     })
                 }else{
                     printerItemJson[index].items = []
                     printerItemJson[index]?.items.push({
                         quantity: item.quantity,
                         unit_price: item.unit_price,
                         subtotal: item.subtotal,
                         name: item.menu_item.name
                     })
                 }
             }
         }
     }
}
