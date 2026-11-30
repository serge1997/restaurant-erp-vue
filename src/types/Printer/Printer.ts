import type { ToPrinterItemDTO } from "./to-printer-dto"

export enum PrinterSectorEnum {
    KITCHEN = 'kitchen',
    BAR = 'bar',
    CASHIER = 'cashier'
}

export enum PrinterConnectionTypeEnum {
    NETWORK = 'network',
    USB = 'usb'
}

export const printerSectorOptions = [
    { id: PrinterSectorEnum.KITCHEN, name: 'Cozinha' },
    { id: PrinterSectorEnum.BAR, name: 'Bar' },
    { id: PrinterSectorEnum.CASHIER, name: 'Caixa' }
]

export const printerConnectionTypeOptions = [
    { id: PrinterConnectionTypeEnum.NETWORK, name: 'Rede (IP)' },
    { id: PrinterConnectionTypeEnum.USB, name: 'USB' }
]

export interface PrinterProps {
    id?: number
    name: string
    sector: PrinterSectorEnum | null
    connection_type: PrinterConnectionTypeEnum | null
    ip_address?: string | null
    port?: number | null
    os_printer_name?: string | null
    is_active: boolean
}

export const printerIndexOfType = (printers: ToPrinterItemDTO[], sector: PrinterSectorEnum): number => {
    const index =  printers.findIndex(p => p.printer.sector == sector)
    return index === 0 || index >= 0 ? index : -1
}
