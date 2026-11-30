import printerService from "@/services/printerService";
import type { PrinterProps } from "@/types/Printer/Printer";
import { defineStore } from "pinia";


export const usePrinterStore = defineStore('printer', ({
    state: () => ({
        printers: [] as PrinterProps[],
        loading: false,
        loaded: false
    }),

    actions: {
        async load(): Promise<void> {
            if (this.loaded || this.loading) {
                return
            }
            this.loading = true
            const { data } = await printerService.getAll<PrinterProps>({})
            this.printers = data
            this.loaded = true
        },
        async reload(): Promise<void> {
            this.loaded = false;
            this.loading = false
            await this.load()
        },
        async upsert(prop: PrinterProps): Promise<void> {
            const index = this.printers.findIndex(p => p.id == prop.id)
            if (index === 0 || index >= 1) {
                this.printers[index] = prop
                return
            }
            this.printers.push(prop)
        },
        set(printers: PrinterProps[]) {
            this.printers = printers
        }
    }
}))